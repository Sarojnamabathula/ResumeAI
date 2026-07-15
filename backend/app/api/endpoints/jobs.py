from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from app.core.database import get_db
from app.db.schemas import JobDescription, Resume
from app.api.auth import get_current_user, get_current_recruiter
from app.services.jd_matcher import jd_matcher
from app.services.ranking_service import ranking_service
from app.services.interview_service import interview_service
from app.api.endpoints.resumes import _get_parsed_details

router = APIRouter()

class JDCreationSchema(BaseModel):
    title: str
    company: str = ""
    description: str
    skills_required: Optional[List[str]] = None
    experience_years: Optional[float] = None

class JobResponse(BaseModel):
    id: int
    title: str
    company: str
    description: str
    skills_required: Optional[List[str]]
    experience_years: Optional[float]

    class Config:
        from_attributes = True

class InterviewRequestSchema(BaseModel):
    resume_id: int
    role: str
    company: str = "Company"
    difficulty: str = "medium"  # easy, medium, hard

@router.post("/", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(job_in: JDCreationSchema, current_user = Depends(get_current_recruiter), db: Session = Depends(get_db)):
    """Create a new Job Description database entry (recruiter only)."""
    job = JobDescription(
        title=job_in.title,
        company=job_in.company,
        description=job_in.description,
        skills_required=job_in.skills_required,
        experience_years=job_in.experience_years
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return job

@router.get("/", response_model=List[JobResponse])
def list_jobs(db: Session = Depends(get_db)):
    """Retrieve list of all active Job Descriptions."""
    return db.query(JobDescription).all()

@router.get("/{id}", response_model=JobResponse)
def get_job(id: int, db: Session = Depends(get_db)):
    """Get single Job Description details."""
    job = db.query(JobDescription).filter(JobDescription.id == id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job description not found")
    return job

@router.post("/{id}/match/{resume_id}")
def match_resume(id: int, resume_id: int, db: Session = Depends(get_db)):
    """Compare a parsed resume against a Job Description and return match statistics."""
    job = db.query(JobDescription).filter(JobDescription.id == id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job description not found")

    resume = db.query(Resume).filter(Resume.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume metadata not found")

    if not resume.parsed_id_mongo:
        raise HTTPException(status_code=400, detail="Resume has not been processed successfully.")

    parsed_resume = _get_parsed_details(resume.parsed_id_mongo)
    if not parsed_resume:
        raise HTTPException(status_code=404, detail="Rich parsed resume details not found.")

    results = jd_matcher.match_resume_to_jd(
        parsed_resume=parsed_resume,
        jd_title=job.title,
        jd_text=job.description,
        jd_skills=job.skills_required
    )
    return results

@router.post("/{id}/rank")
def rank_multiple_candidates(id: int, resume_ids: List[int], db: Session = Depends(get_db)):
    """Compare and rank multiple resumes against a job description with comparison insights."""
    job = db.query(JobDescription).filter(JobDescription.id == id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job description not found")

    candidate_list = []
    for r_id in resume_ids:
        resume = db.query(Resume).filter(Resume.id == r_id).first()
        if resume and resume.parsed_id_mongo:
            parsed_resume = _get_parsed_details(resume.parsed_id_mongo)
            if parsed_resume:
                candidate_list.append({
                    "id": resume.id,
                    "name": parsed_resume.get("personal_info", {}).get("name", f"Candidate {resume.id}"),
                    "parsed_resume": parsed_resume
                })

    if not candidate_list:
        raise HTTPException(status_code=400, detail="No valid processed candidates provided.")

    ranked_results = ranking_service.rank_candidates(
        candidates=candidate_list,
        jd_title=job.title,
        jd_text=job.description
    )
    return ranked_results

@router.post("/interview-questions")
def generate_questions(req: InterviewRequestSchema, db: Session = Depends(get_db)):
    """Generate mock interview questions for a candidate targeted at a specific role."""
    resume = db.query(Resume).filter(Resume.id == req.resume_id).first()
    if not resume or not resume.parsed_id_mongo:
        raise HTTPException(status_code=404, detail="Processed candidate resume not found.")

    parsed_resume = _get_parsed_details(resume.parsed_id_mongo)
    if not parsed_resume:
        raise HTTPException(status_code=404, detail="Parsed resume details missing.")

    questions = interview_service.generate_questions(
        parsed_resume=parsed_resume,
        role=req.role,
        company=req.company,
        difficulty=req.difficulty
    )
    return {
        "candidate_name": parsed_resume.get("personal_info", {}).get("name", "Candidate"),
        "role": req.role,
        "company": req.company,
        "difficulty": req.difficulty,
        "questions": questions
    }
