import json
import logging
from typing import Dict, Any, List
from app.core.config import settings

logger = logging.getLogger(__name__)

class InterviewGeneratorService:
    def generate_questions(self, parsed_resume: Dict[str, Any], role: str, company: str, difficulty: str) -> List[Dict[str, Any]]:
        """Generate tailored coding, behavioral, system design, and HR questions with answers."""
        if settings.WATSONX_APIKEY and settings.WATSONX_PROJECT_ID:
            try:
                logger.info("Generating interview questions using watsonx...")
                return self._generate_with_watsonx(parsed_resume, role, company, difficulty)
            except Exception as e:
                logger.error(f"Watsonx interview generation failed: {e}. Using rule-based generator.")
                
        return self._generate_with_local_bank(parsed_resume, role, company, difficulty)

    def _generate_with_watsonx(self, parsed_resume: Dict[str, Any], role: str, company: str, difficulty: str) -> List[Dict[str, Any]]:
        """Query IBM watsonx.ai Granite model to construct customized interview questions."""
        from ibm_watsonx_ai.foundation_models import Model
        
        credentials = {
            "url": settings.WATSONX_URL,
            "apikey": settings.WATSONX_APIKEY
        }
        
        params = {
            "decoding_method": "greedy",
            "max_new_tokens": 1200,
            "temperature": 0.2
        }
        
        model = Model(
            model_id=settings.WATSONX_MODEL_ID,
            credentials=credentials,
            project_id=settings.WATSONX_PROJECT_ID,
            params=params
        )
        
        skills_flat = []
        for cat, lst in parsed_resume.get("skills", {}).items():
            skills_flat.extend(lst)
            
        prompt = f"""[INST] You are an expert technical interviewer at {company} hiring a {role}.
Generate exactly 4 interview questions matching difficulty level '{difficulty}' based on the candidate's skills: {', '.join(skills_flat[:10])}.

Return ONLY a valid JSON array of objects. Do not include markdown blocks or explanation.
Each object must have:
- "type": "Coding" | "Behavioral" | "System Design" | "HR"
- "question": "Question text"
- "difficulty": "{difficulty}"
- "expected_answer": "Brief summary of what the ideal candidate response should include"
- "code_template": "Optional code snippet or null"

[/INST]"""
        
        response = model.generate_text(prompt=prompt)
        cleaned = response.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.replace("```json", "").replace("```", "").strip()
            
        try:
            return json.loads(cleaned)
        except Exception as e:
            logger.error(f"Failed parsing interview response: {e}")
            raise e

    def _generate_with_local_bank(self, parsed_resume: Dict[str, Any], role: str, company: str, difficulty: str) -> List[Dict[str, Any]]:
        """Return a dynamic custom question set from a structured template database tailored to candidate data."""
        # Detect candidate's primary skills
        skills_flat = []
        for cat, lst in parsed_resume.get("skills", {}).items():
            skills_flat.extend([s.lower() for s in lst])

        questions = []
        
        # 1. Coding / Tech Question
        if "python" in skills_flat:
            coding_q = {
                "type": "Coding",
                "question": "Write a function that accepts an array of strings representing resume texts and returns the top 3 most common tech keywords, ignoring common stop words.",
                "difficulty": difficulty,
                "expected_answer": "Candidates should write an efficient hashing solution (using collections.Counter in Python). They should clarify complexity: O(N * M) where N is number of resumes and M is text length. Bonus for using regex to clean characters.",
                "code_template": "def top_keywords(resumes: list[str]) -> list[str]:\n    # Implement here\n    pass"
            }
        elif "javascript" in skills_flat or "typescript" in skills_flat:
            coding_q = {
                "type": "Coding",
                "question": "Implement an auto-retry wrapper for network fetch operations. It should attempt retrieval up to N times with exponential backoff.",
                "difficulty": difficulty,
                "expected_answer": "A clean Promise wrapper that uses setTimeout recursively, multiplying the delay duration by a backoff factor on each failure.",
                "code_template": "async function fetchWithRetry(url, options, retries = 3, delay = 1000) {\n    // Implement here\n}"
            }
        else:
            coding_q = {
                "type": "Coding",
                "question": "Describe how you optimize query retrieval speed when dealing with database tables consisting of millions of candidate rows.",
                "difficulty": difficulty,
                "expected_answer": "Explain database indexing (B-Trees), partition filters, query execution plans, caching hot tables via Redis, and database replication.",
                "code_template": "SELECT * FROM resumes WHERE status = 'completed' AND user_id = 42;"
            }
        questions.append(coding_q)

        # 2. Behavioral Question
        comp_name = company if company else "our team"
        behavioral_q = {
            "type": "Behavioral",
            "question": f"Describe a challenging project you engineered. How did you coordinate with stakeholders to define requirements and resolve obstacles?",
            "difficulty": difficulty,
            "expected_answer": "The candidate should structure their answer using the STAR format (Situation, Task, Action, Result). They should show leadership, technical trade-off decisions, and quantitative project results (e.g., 'reduced API speed by 30%').",
            "code_template": None
        }
        questions.append(behavioral_q)

        # 3. System Design Question
        if difficulty.lower() in ["medium", "hard"]:
            sys_q = {
                "type": "System Design",
                "question": f"Design a high-volume batch Resume Upload and Parsing microservice pipeline for {comp_name} that can process 10,000 resumes concurrently without overloading backend services.",
                "difficulty": difficulty,
                "expected_answer": "Candidates must mention using message queues (Celery/RabbitMQ/SQS), horizontal autoscaling of OCR workers, file storage upload endpoints returning job IDs, database locks, and polling/WebSocket progress events.",
                "code_template": None
            }
        else:
            sys_q = {
                "type": "System Design",
                "question": "Design a basic backend architecture schema for user resume management, authentication, and matching against job description tables.",
                "difficulty": difficulty,
                "expected_answer": "Outline a standard 3-tier web service architecture: Next.js Client, FastAPI service instance, Postgres for user tables, and local file storage folders.",
                "code_template": None
            }
        questions.append(sys_q)

        # 4. HR Question
        hr_q = {
            "type": "HR",
            "question": f"Why are you interested in joining {comp_name} as a {role}, and how do your skills in {', '.join([s.title() for s in skills_flat[:3]])} support this role?",
            "difficulty": difficulty,
            "expected_answer": "The response should align their personal career ambitions with company domain objectives. They should highlight core technical skill sets matching the job description details.",
            "code_template": None
        }
        questions.append(hr_q)

        return questions

interview_service = InterviewGeneratorService()
