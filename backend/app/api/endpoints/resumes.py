import os
import uuid
import json
import logging
import shutil
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks, status
from fastapi.responses import HTMLResponse, PlainTextResponse
from sqlalchemy.orm import Session
from app.core.database import get_db, get_mongo_db
from app.db.schemas import Resume, User
from app.api.auth import get_current_user
from app.services.ocr_service import ocr_service
from app.services.parser_service import parser_service
from app.services.ats_service import ats_service
from app.services.generator_service import generator_service
from app.core.config import settings

router = APIRouter()
logger = logging.getLogger(__name__)

# Fallback local parsed directory
LOCAL_PARSED_DIR = os.path.join(settings.UPLOAD_DIR, "parsed_json")
os.makedirs(LOCAL_PARSED_DIR, exist_ok=True)

def _save_parsed_details(mongo_id: str, details: dict) -> bool:
    """Save rich parsed resume JSON to MongoDB or fallback local directory."""
    mongo_db = get_mongo_db()
    if mongo_db is not None:
        try:
            # We run it synchronously or async by calling from standard event loop
            import asyncio
            async def save():
                await mongo_db.resumes.insert_one({"_id": mongo_id, "data": details})
            
            # If there's an active loop, we run it as task, else run new loop
            try:
                loop = asyncio.get_event_loop()
                if loop.is_running():
                    loop.create_task(save())
                else:
                    loop.run_until_complete(save())
            except RuntimeError:
                asyncio.run(save())
            return True
        except Exception as e:
            logger.error(f"Error saving parsed CV in MongoDB: {e}. Writing locally...")
    
    # Local fallback
    filepath = os.path.join(LOCAL_PARSED_DIR, f"{mongo_id}.json")
    with open(filepath, "w") as f:
        json.dump(details, f)
    return True

def _get_parsed_details(mongo_id: str) -> Optional[dict]:
    """Retrieve parsed JSON details from MongoDB or local file fallback."""
    mongo_db = get_mongo_db()
    if mongo_db is not None:
        try:
            import asyncio
            async def retrieve():
                return await mongo_db.resumes.find_one({"_id": mongo_id})
            
            try:
                loop = asyncio.get_event_loop()
                if loop.is_running():
                    # Return wait task or block
                    # For simplicity, if loop is running we can wait, or fall back to file
                    pass
                else:
                    res = loop.run_until_complete(retrieve())
                    if res:
                        return res["data"]
            except RuntimeError:
                res = asyncio.run(retrieve())
                if res:
                    return res["data"]
        except Exception as e:
            logger.error(f"Failed fetching parsed CV from MongoDB: {e}")

    # Local fallback search
    filepath = os.path.join(LOCAL_PARSED_DIR, f"{mongo_id}.json")
    if os.path.exists(filepath):
        with open(filepath, "r") as f:
            return json.load(f)
    return None

def _delete_parsed_details(mongo_id: str):
    """Clean up parsed details on deletion."""
    mongo_db = get_mongo_db()
    if mongo_db is not None:
        try:
            import asyncio
            async def delete():
                await mongo_db.resumes.delete_one({"_id": mongo_id})
            asyncio.run(delete())
        except Exception as e:
            logger.error(f"Failed deleting parsed CV in MongoDB: {e}")
            
    filepath = os.path.join(LOCAL_PARSED_DIR, f"{mongo_id}.json")
    if os.path.exists(filepath):
        try:
            os.remove(filepath)
        except OSError:
            pass

def process_resume_task(resume_id: int, file_path: str, db_session_factory):
    """Background task to run OCR, parsing, and scoring."""
    db = db_session_factory()
    try:
        resume = db.query(Resume).filter(Resume.id == resume_id).first()
        if not resume:
            return
        
        resume.status = "processing"
        db.commit()

        # Step 1: Extract Text via OCR / Document Parsing
        logger.info(f"Task: Extracting text from {file_path}")
        text = ocr_service.extract_text(file_path)

        # Step 2: NLP / Granite parsing
        logger.info(f"Task: Parsing text with NLP engine")
        parsed_info = parser_service.parse_resume(text)

        # Step 3: Run ATS score analyzer
        logger.info(f"Task: Analyzing ATS suitability score")
        ats_results = ats_service.calculate_score(parsed_info)
        ats_score = ats_results["score"]

        # Step 4: Save detailed JSON structure
        mongo_id = str(uuid.uuid4())
        # Attach ATS breakdown details to JSON payload
        parsed_info["ats_breakdown"] = ats_results
        
        _save_parsed_details(mongo_id, parsed_info)

        # Step 5: Update database metadata
        resume.parsed_id_mongo = mongo_id
        resume.ats_score = ats_score
        resume.status = "completed"
        db.commit()
        logger.info(f"Task: Resume processing completed for ID {resume_id}")

    except Exception as e:
        logger.error(f"Async processing failed for resume {resume_id}: {e}", exc_info=True)
        try:
            resume = db.query(Resume).filter(Resume.id == resume_id).first()
            if resume:
                resume.status = "failed"
                db.commit()
        except Exception:
            pass
    finally:
        db.close()

@router.post("/upload", status_code=status.HTTP_202_ACCEPTED)
def upload_resumes(
    background_tasks: BackgroundTasks,
    files: List[UploadFile] = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Batch upload resumes and trigger parsing background tasks."""
    resumes_uploaded = []
    
    for file in files:
        # Generate unique local filename
        file_ext = os.path.splitext(file.filename)[1]
        unique_filename = f"{uuid.uuid4()}{file_ext}"
        save_path = os.path.join(settings.UPLOAD_DIR, unique_filename)
        
        # Save to disk
        with open(save_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Create SQL entry
        resume = Resume(
            user_id=current_user.id,
            filename=file.filename,
            file_path=save_path,
            status="pending"
        )
        db.add(resume)
        db.commit()
        db.refresh(resume)

        # Run background parser task
        background_tasks.add_task(
            process_resume_task,
            resume.id,
            save_path,
            SessionLocal  # pass session factory to avoid multi-thread conflicts
        )

        resumes_uploaded.append({
            "id": resume.id,
            "filename": resume.filename,
            "status": resume.status
        })

    return {
        "message": f"Successfully queued {len(files)} resumes for background parsing.",
        "resumes": resumes_uploaded
    }

@router.get("/")
def list_resumes(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Fetch metadata list of resumes. Recruiters see all, candidates see their own."""
    if current_user.role == "recruiter":
        resumes = db.query(Resume).all()
    else:
        resumes = db.query(Resume).filter(Resume.user_id == current_user.id).all()
        
    return resumes

@router.get("/{id}")
def get_resume_detail(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Fetch detailed metadata and rich parsed details for a resume."""
    resume = db.query(Resume).filter(Resume.id == id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
        
    if current_user.role != "recruiter" and resume.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to access this resume")

    parsed_data = None
    if resume.parsed_id_mongo:
        parsed_data = _get_parsed_details(resume.parsed_id_mongo)

    return {
        "metadata": {
            "id": resume.id,
            "filename": resume.filename,
            "status": resume.status,
            "ats_score": resume.ats_score,
            "created_at": resume.created_at
        },
        "parsed_data": parsed_data
    }

@router.delete("/{id}")
def delete_resume(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Delete resume records from Postgres database, MongoDB/local cache and local upload files."""
    resume = db.query(Resume).filter(Resume.id == id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    if current_user.role != "recruiter" and resume.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this resume")

    # Remove files and parsed records
    if resume.parsed_id_mongo:
        _delete_parsed_details(resume.parsed_id_mongo)

    if os.path.exists(resume.file_path):
        try:
            os.remove(resume.file_path)
        except OSError:
            pass

    db.delete(resume)
    db.commit()
    return {"message": "Resume successfully deleted"}

@router.post("/{id}/export")
def export_resume(
    id: int,
    template: str = "modern",
    format_type: str = "html",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Exports parsed resume to HTML or LaTeX templates."""
    resume = db.query(Resume).filter(Resume.id == id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
        
    if not resume.parsed_id_mongo:
        raise HTTPException(status_code=400, detail="Resume has not been successfully parsed yet.")

    data = _get_parsed_details(resume.parsed_id_mongo)
    if not data:
        raise HTTPException(status_code=404, detail="Parsed resume details could not be found.")

    if format_type.lower() == "html":
        html_code = generator_service.generate_html_resume(data, template=template)
        return HTMLResponse(content=html_code)
    elif format_type.lower() == "latex":
        latex_code = generator_service.generate_latex_resume(data)
        return PlainTextResponse(content=latex_code)
    else:
        raise HTTPException(status_code=400, detail="Invalid format type. Must be 'html' or 'latex'.")

# SessionLocal instantiation wrapper helper
from app.core.database import SessionLocal
