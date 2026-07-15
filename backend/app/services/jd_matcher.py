import re
import numpy as np
from typing import Dict, Any, List
import logging

logger = logging.getLogger(__name__)

class JobDescriptionMatcher:
    def __init__(self):
        self.embedding_model = None
        self._init_transformer()

    def _init_transformer(self):
        try:
            from sentence_transformers import SentenceTransformer
            # Initialize with a small fast model
            self.embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
        except ImportError:
            logger.warning("sentence-transformers not installed. Cosine similarities will be estimated.")
            self.embedding_model = None
        except Exception as e:
            logger.error(f"Error initializing SentenceTransformer: {e}")
            self.embedding_model = None

    def match_resume_to_jd(self, parsed_resume: Dict[str, Any], jd_title: str, jd_text: str, jd_skills: List[str] = None) -> Dict[str, Any]:
        """Compares resume details to a Job Description, producing match breakdowns and learning suggestions."""
        # 1. Skill Match Calculations
        resume_skills_set = set()
        for cat, list_skills in parsed_resume.get("skills", {}).items():
            for sk in list_skills:
                resume_skills_set.add(sk.lower())
        
        # If JD skills are not explicitly provided, extract keywords from JD text
        if not jd_skills:
            jd_skills = self._extract_skills_from_jd_text(jd_text)

        jd_skills_lower = [sk.lower() for sk in jd_skills]
        matched_skills = [sk for sk in jd_skills if sk.lower() in resume_skills_set]
        missing_skills = [sk for sk in jd_skills if sk.lower() not in resume_skills_set]

        skill_match_score = (len(matched_skills) / len(jd_skills)) * 100 if jd_skills else 100.0

        # 2. Experience Match Calculations
        req_exp_match = re.search(r'(\d+)\s*\+?\s*years?', jd_text.lower())
        required_experience = float(req_exp_match.group(1)) if req_exp_match else 3.0
        
        candidate_experience = float(parsed_resume.get("experience_analysis", {}).get("total_years_experience", 0.0))
        
        if candidate_experience >= required_experience:
            experience_match_score = 100.0
        else:
            experience_match_score = (candidate_experience / required_experience) * 100.0

        # 3. Semantic Similarity Match
        resume_text_summary = self._create_resume_summary_string(parsed_resume)
        semantic_score = self._calculate_similarity(resume_text_summary, jd_text)

        # 4. Keyword Match
        jd_words = set(re.findall(r'\b\w{4,15}\b', jd_text.lower()))
        resume_words = set(re.findall(r'\b\w{4,15}\b', resume_text_summary.lower()))
        common_words = jd_words.intersection(resume_words)
        keyword_match_score = (len(common_words) / len(jd_words)) * 100 if jd_words else 100.0

        # Overall Compatibility score (Weighted Average)
        overall_score = (skill_match_score * 0.40) + (semantic_score * 0.30) + (experience_match_score * 0.20) + (keyword_match_score * 0.10)
        overall_score = round(min(100.0, max(0.0, overall_score)), 1)

        # 5. Missing Certifications, Technologies & Projects
        missing_certs = self._detect_missing_certifications(jd_text, parsed_resume)
        missing_technologies = missing_skills[:5] # top 5 missing skills act as missing technologies

        # Generate a personalized Learning Roadmap
        learning_roadmap = self._generate_learning_roadmap(missing_skills, missing_certs)

        return {
            "compatibility_score": overall_score,
            "match_breakdown": {
                "skills_match": round(skill_match_score, 1),
                "experience_match": round(experience_match_score, 1),
                "semantic_similarity": round(semantic_score, 1),
                "keyword_match": round(keyword_match_score, 1)
            },
            "skills_analysis": {
                "matched_skills": matched_skills,
                "missing_skills": missing_skills,
            },
            "experience_analysis": {
                "required_years": required_experience,
                "candidate_years": candidate_experience,
                "status": "Meets requirements" if candidate_experience >= required_experience else f"Short of {required_experience - candidate_experience} years"
            },
            "recommendations": {
                "missing_skills": missing_skills,
                "missing_certifications": missing_certs,
                "missing_technologies": missing_technologies,
                "learning_roadmap": learning_roadmap
            }
        }

    def _extract_skills_from_jd_text(self, jd_text: str) -> List[str]:
        """Perform simple skill keyword matching from a dictionary of known tech skills."""
        tech_keywords = [
            "Python", "Java", "C++", "JavaScript", "TypeScript", "React", "Angular", "Vue", "Node.js", 
            "FastAPI", "Django", "Flask", "PostgreSQL", "MongoDB", "Redis", "Docker", "Kubernetes", "AWS", 
            "Azure", "GCP", "CI/CD", "Git", "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", 
            "LangChain", "LLMs", "RAG", "SQL", "HTML", "CSS", "Tailwind", "REST APIs", "Terraform", "Next.js"
        ]
        extracted = []
        lower_jd = jd_text.lower()
        for tech in tech_keywords:
            pattern = rf'\b{re.escape(tech.lower())}\b'
            if re.search(pattern, lower_jd):
                extracted.append(tech)
        
        # default skills fallback if nothing extracted
        if not extracted:
            extracted = ["Software Engineering", "Problem Solving", "Systems Design"]
        return extracted

    def _create_resume_summary_string(self, parsed: Dict[str, Any]) -> str:
        """Flatten parsed resume structure into a string context for embedding calculation."""
        personal = parsed.get("personal_info", {})
        skills_flat = []
        for cat, list_sk in parsed.get("skills", {}).items():
            skills_flat.extend(list_sk)
            
        experiences_flat = []
        for exp in parsed.get("experience", []):
            experiences_flat.append(f"{exp.get('designation')} at {exp.get('company')}: " + " ".join(exp.get("responsibilities", [])))
            
        education_flat = []
        for edu in parsed.get("education", []):
            education_flat.append(f"{edu.get('degree')} in {edu.get('specialization')} from {edu.get('university')}")

        return f"""
        Name: {personal.get('name')}
        Skills: {', '.join(skills_flat)}
        Work History: {' | '.join(experiences_flat)}
        Education: {' | '.join(education_flat)}
        """

    def _calculate_similarity(self, text_a: str, text_b: str) -> float:
        """Calculate cosine similarity using sentence-transformers, or keyword jaccard fallback."""
        if self.embedding_model:
            try:
                embeddings = self.embedding_model.encode([text_a, text_b])
                vec_a, vec_b = embeddings[0], embeddings[1]
                dot_product = np.dot(vec_a, vec_b)
                norm_a = np.linalg.norm(vec_a)
                norm_b = np.linalg.norm(vec_b)
                similarity = (dot_product / (norm_a * norm_b)) * 100
                return float(similarity)
            except Exception as e:
                logger.error(f"Error calculating embeddings similarity: {e}")
                
        # Jaccard similarity fallback
        words_a = set(re.findall(r'\w+', text_a.lower()))
        words_b = set(re.findall(r'\w+', text_b.lower()))
        intersection = words_a.intersection(words_b)
        union = words_a.union(words_b)
        return (len(intersection) / len(union)) * 100 if union else 0.0

    def _detect_missing_certifications(self, jd_text: str, parsed_resume: Dict[str, Any]) -> List[str]:
        """Check for certs requested in JD but not present in candidate profile."""
        common_certs = ["AWS Certified", "PMP", "Certified Scrum Master", "CISSP", "Google Cloud Professional", "CCNA"]
        missing = []
        lower_jd = jd_text.lower()
        lower_certs = [c.lower() for c in parsed_resume.get("certifications", [])]
        
        for cert in common_certs:
            if cert.lower() in lower_jd:
                # check if present
                found = False
                for c_res in lower_certs:
                    if cert.lower() in c_res:
                        found = True
                        break
                if not found:
                    missing.append(cert)
        return missing

    def _generate_learning_roadmap(self, missing_skills: List[str], missing_certs: List[str]) -> List[Dict[str, Any]]:
        """Create structured educational milestones and projects to gain missing expertise."""
        roadmap = []
        
        # Skill gaps roadmap
        for i, skill in enumerate(missing_skills[:3]):
            roadmap.append({
                "milestone": f"Master {skill}",
                "actions": [
                    f"Take online specialization course (Coursera, Udemy) in {skill}.",
                    f"Create a hands-on project incorporating {skill} to verify competency."
                ],
                "resources": [f"Official documentation for {skill}", f"GitHub open source templates for {skill}"]
            })
            
        # Cert gaps roadmap
        for cert in missing_certs:
            roadmap.append({
                "milestone": f"Obtain {cert} Certification",
                "actions": [
                    f"Purchase certification review prep course and mock exams.",
                    f"Schedule exam within 60 days to create learning urgency."
                ],
                "resources": [f"Official certification path guide for {cert}"]
            })
            
        if not roadmap:
            roadmap.append({
                "milestone": "Continuous Professional Development",
                "actions": [
                    "Contribute to open source projects in your language domain.",
                    "Attend tech meetups and share knowledge on LinkedIn."
                ],
                "resources": ["GitHub Explorer", "Medium tech publications"]
            })
            
        return roadmap

jd_matcher = JobDescriptionMatcher()
