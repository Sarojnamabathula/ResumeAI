import json
import asyncio
import logging
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
from sqlalchemy.orm import Session
from app.core.database import SessionLocal
from app.db.schemas import Resume
from app.api.endpoints.resumes import _get_parsed_details
from app.core.config import settings

router = APIRouter()
logger = logging.getLogger(__name__)

class ChatFallbackEngine:
    """Intelligent rule-based chat engine answering questions using candidate resume context."""
    @staticmethod
    def answer_question(question: str, cv: dict) -> str:
        q = question.lower()
        personal = cv.get("personal_info", {})
        name = personal.get("name", "Candidate")
        skills_dict = cv.get("skills", {})
        skills_flat = []
        for cat, lst in skills_dict.items():
            skills_flat.extend([s.lower() for s in lst])

        exp_analysis = cv.get("experience_analysis", {})
        years = exp_analysis.get("total_years_experience", 0.0)

        # Q1: Ready for big-tech (Google, IBM, Microsoft)
        if "google" in q:
            if years < 3.0:
                return (
                    f"Hi {name}, Google looks for strong foundational algorithms knowledge and software principles. "
                    f"With {years} years of experience, you should focus heavily on LeetCode (Data Structures & Algorithms) "
                    f"and open-source contributions. Your skills in {', '.join(skills_flat[:3])} are good, but you would benefit "
                    f"from mastering System Design concepts before applying."
                )
            else:
                return (
                    f"Hi {name}! With {years} years of experience, you have a solid track record. "
                    f"Google roles at your level expect deep expertise in distributed systems and systems design. "
                    f"Since your profile highlights skills like {', '.join(skills_flat[:4])}, you should emphasize projects where "
                    f"you solved scale or latency challenges. You are ready to start preparing for Google interview rounds!"
                )
        
        elif "ibm" in q:
            return (
                f"IBM has a huge focus on Enterprise Cloud Solutions, AI, and Granite foundational models. "
                f"Your skills in {', '.join(skills_flat[:3])} are a great fit. If you want to stand out, "
                f"consider getting an IBM Cloud Associate certification and adding LangChain or watsonx projects to your resume."
            )

        elif "microsoft" in q:
            return (
                f"For Microsoft, strong systems engineering and cloud proficiency (Azure) are highly valued. "
                f"I see you have skills in {', '.join(skills_flat[:4])}. To boost your chances, "
                f"make sure your resume explicitly highlights concurrency, performance optimization, and cloud deployment pipelines."
            )

        # Q2: Weak skills / Skill Gaps
        elif "weak" in q or "gap" in q or "missing" in q:
            ats = cv.get("ats_breakdown", {})
            issues = ats.get("critical_issues", [])
            recs = ats.get("recommendations", [])
            
            issues_str = "\n- ".join(issues) if issues else "None detected"
            recs_str = "\n- ".join(recs[:3]) if recs else "Keep building projects!"
            
            return (
                f"Based on my analysis, here are areas you can strengthen:\n\n"
                f"**Identified Gaps/Issues:**\n- {issues_str}\n\n"
                f"**Top Recommendations:**\n- {recs_str}"
            )

        # Q3: Will this resume pass ATS?
        elif "pass" in q or "ats" in q or "score" in q:
            score = cv.get("ats_breakdown", {}).get("score", 70.0)
            if score >= 80.0:
                return (
                    f"Yes! Your resume ATS score is {score}/100, which is excellent. "
                    f"It has proper contact headers, structure, and keyword densities. "
                    f"To make it even better, make sure you tailor the keyword section for each specific job description you apply to."
                )
            else:
                return (
                    f"Your current ATS score is {score}/100. It might struggle with strict applicant systems. "
                    f"To make it pass, you need to address the recommendations: check that your name/contact headers "
                    f"are standard text, use action verbs for experiences, and format bullet points in the STAR format."
                )

        # Q4: What projects should I add?
        elif "project" in q:
            if "fastapi" in skills_flat or "python" in skills_flat:
                return (
                    f"Since you are proficient in Python/FastAPI, you should add a project showing backend scale: "
                    f"1. A real-time chat application using WebSockets, Redis pub/sub, and PostgreSQL.\n"
                    f"2. A containerized microservices database pipeline using Celery task queues and Docker Compose.\n"
                    f"Quantify the results: 'reducing database read response times by 30% using caching mechanisms'."
                )
            else:
                return (
                    "Consider building a full-stack project with Next.js, Tailwind, and a RESTful API. "
                    "Focus on creating a clean, responsive interface with robust state management and deploy it to a public cloud provider."
                )

        # Q5: Certification suggestions
        elif "certif" in q or "course" in q:
            if "aws" in skills_flat or "cloud" in skills_flat:
                return "I highly recommend pursuing the AWS Certified Developer - Associate or AWS Solutions Architect exam to solidify your cloud expertise."
            else:
                return "Consider starting with a foundational cloud certification like AWS Cloud Practitioner or Microsoft Azure Fundamentals."

        # Default Response
        return (
            f"Thanks for asking! I've analyzed your resume metadata. You have {years} years of experience and "
            f"key skills: {', '.join(skills_flat[:5])}. Let me know if you'd like advice on Google, Microsoft, "
            f"skills, or project optimization."
        )

@router.websocket("/ws")
async def websocket_chat_endpoint(websocket: WebSocket):
    await websocket.accept()
    logger.info("WebSocket chat connection established.")
    
    db = SessionLocal()
    try:
        while True:
            # Receive client message
            data_str = await websocket.receive_text()
            data = json.loads(data_str)
            
            resume_id = data.get("resume_id")
            message = data.get("message", "")
            
            if not resume_id or not message:
                await websocket.send_json({"error": "Missing resume_id or message payload"})
                continue
                
            # Retrieve resume details
            resume = db.query(Resume).filter(Resume.id == resume_id).first()
            if not resume:
                await websocket.send_json({"error": "Resume not found"})
                continue
                
            if not resume.parsed_id_mongo:
                await websocket.send_json({"error": "Resume not parsed yet. Please wait."})
                continue
                
            cv_details = _get_parsed_details(resume.parsed_id_mongo)
            if not cv_details:
                await websocket.send_json({"error": "Rich resume parsed details not found."})
                continue

            # Process prompt
            answer = ""
            if settings.WATSONX_APIKEY and settings.WATSONX_PROJECT_ID:
                try:
                    # Watsonx call
                    from ibm_watsonx_ai.foundation_models import Model
                    credentials = {"url": settings.WATSONX_URL, "apikey": settings.WATSONX_APIKEY}
                    model = Model(model_id=settings.WATSONX_MODEL_ID, credentials=credentials, project_id=settings.WATSONX_PROJECT_ID)
                    
                    skills = []
                    for cat, lst in cv_details.get("skills", {}).items():
                        skills.extend(lst)
                        
                    prompt = f"""[INST] You are ResumeAI's Career Advisor chatbot. Answer the candidate's career question based on their resume summary.
Candidate Name: {cv_details.get('personal_info', {}).get('name')}
Years Experience: {cv_details.get('experience_analysis', {}).get('total_years_experience')}
Skills: {', '.join(skills)}
ATS Score: {cv_details.get('ats_breakdown', {}).get('score')}

Question: {message}
[/INST]"""
                    answer = model.generate_text(prompt=prompt)
                except Exception as e:
                    logger.error(f"Watsonx chat failed: {e}. Falling back to rule engine...")
                    answer = ChatFallbackEngine.answer_question(message, cv_details)
            else:
                answer = ChatFallbackEngine.answer_question(message, cv_details)

            # Stream response back word-by-word
            words = answer.split()
            for idx, word in enumerate(words):
                # Send word token
                await websocket.send_json({
                    "token": word + " ",
                    "is_end": idx == len(words) - 1
                })
                # brief delay to simulate real streaming speed
                await asyncio.sleep(0.06)

    except WebSocketDisconnect:
        logger.info("WebSocket chat connection closed by client.")
    except Exception as e:
        logger.error(f"WebSocket execution error: {e}")
    finally:
        db.close()
