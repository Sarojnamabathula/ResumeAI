from typing import Dict, Any, List
import re

class ATSEngineService:
    def calculate_score(self, parsed_resume: Dict[str, Any]) -> Dict[str, Any]:
        """Calculate a comprehensive ATS score (0-100) and generate improvement feedback."""
        score = 0.0
        breakdown = {
            "contact_details": 0.0,
            "resume_structure": 0.0,
            "skills_profile": 0.0,
            "experience_depth": 0.0,
            "grammar_readability": 20.0  # default base score
        }
        critical_issues = []
        recommendations = []

        # 1. Contact Details Validation (Max: 20 points)
        personal = parsed_resume.get("personal_info", {})
        contact_pts = 0.0
        if personal.get("name") and personal.get("name") != "Candidate Name":
            contact_pts += 5.0
        else:
            critical_issues.append("Candidate name is missing or generic.")
            recommendations.append("Ensure your full name is prominently displayed at the top of your resume.")

        if personal.get("email"):
            contact_pts += 5.0
        else:
            critical_issues.append("Email address is missing.")
            recommendations.append("Provide a professional email address (e.g., name@gmail.com).")

        if personal.get("phone"):
            contact_pts += 5.0
        else:
            critical_issues.append("Contact phone number is missing.")
            recommendations.append("Add a valid phone number with your country code.")

        if personal.get("linkedin"):
            contact_pts += 5.0
        else:
            recommendations.append("Add a link to your professional LinkedIn profile to improve web presence.")
        
        breakdown["contact_details"] = contact_pts
        score += contact_pts

        # 2. Resume Structure Check (Max: 20 points)
        structure_pts = 0.0
        if parsed_resume.get("education"):
            structure_pts += 10.0
        else:
            critical_issues.append("Education history is missing.")
            recommendations.append("Add an 'Education' section detailing your degree, university, and year of graduation.")

        if parsed_resume.get("experience"):
            structure_pts += 10.0
        else:
            critical_issues.append("Professional experience section is missing.")
            recommendations.append("Add a 'Professional Experience' section with company name, title, and work dates.")

        breakdown["resume_structure"] = structure_pts
        score += structure_pts

        # 3. Skills Profile Check (Max: 20 points)
        skills = parsed_resume.get("skills", {})
        total_skills_count = sum(len(lst) for lst in skills.values() if isinstance(lst, list))
        
        skills_pts = 0.0
        if total_skills_count >= 15:
            skills_pts = 20.0
        elif total_skills_count >= 8:
            skills_pts = 15.0
        elif total_skills_count >= 3:
            skills_pts = 10.0
            recommendations.append("Expand your skills section with more technical and domain-specific keywords.")
        else:
            critical_issues.append("Critically low number of skills detected.")
            recommendations.append("List at least 10 relevant professional skills categorized by programming, tools, or frameworks.")
        
        breakdown["skills_profile"] = skills_pts
        score += skills_pts

        # 4. Experience & Projects Depth (Max: 20 points)
        exp_pts = 0.0
        experiences = parsed_resume.get("experience", [])
        projects = parsed_resume.get("projects", [])
        
        if len(experiences) >= 2:
            exp_pts += 10.0
        elif len(experiences) == 1:
            exp_pts += 5.0
            recommendations.append("Consider listing previous job roles or internships to demonstrate experience history.")
        
        # Check descriptions for Action Verbs & STAR structure
        has_star = False
        has_action_verbs = False
        action_verbs_keywords = {"led", "designed", "implemented", "optimized", "managed", "built", "spearheaded", "accelerated", "engineered", "created"}
        
        full_descriptions = ""
        for exp in experiences:
            full_descriptions += " ".join(exp.get("responsibilities", [])) + " "
        for proj in projects:
            full_descriptions += proj.get("description", "") + " "
            
        full_desc_lower = full_descriptions.lower()
        
        # Action Verbs check
        found_verbs = [verb for verb in action_verbs_keywords if verb in full_desc_lower]
        if len(found_verbs) >= 3:
            has_action_verbs = True
            exp_pts += 5.0
        else:
            recommendations.append("Use strong action verbs (e.g., 'Spearheaded', 'Optimized', 'Engineered') at the start of your bullet points instead of passive phrasing like 'Responsible for'.")

        # STAR format check: metrics, percentages, dollar values or results keywords like "resulting in", "improving by"
        if re.search(r'(\d+%\s*(improvement|increase|decrease|reduction|growth))|(\$\d+)|(reduced\s+by\s+\d+)|(improved\s+by\s+\b)', full_desc_lower):
            has_star = True
            exp_pts += 5.0
        else:
            recommendations.append("Quantify your achievements using the STAR methodology (e.g., 'Optimized database queries, reducing query response times by 35%').")

        breakdown["experience_depth"] = exp_pts
        score += exp_pts

        # 5. Readability & Grammar (Max: 20 points)
        # Deduct if there are huge paragraphs or text blocks
        readability_pts = 20.0
        paragraphs_over_length = False
        for exp in experiences:
            for resp in exp.get("responsibilities", []):
                if len(resp) > 300:
                    paragraphs_over_length = True
                    break
        
        if paragraphs_over_length:
            readability_pts -= 5.0
            recommendations.append("Break long sentences or paragraphs in your work experience into bullet points of 1-2 lines each.")
            
        # check total length
        if len(parsed_resume.get("experience", [])) == 0 and len(projects) == 0:
            readability_pts -= 5.0
        
        breakdown["grammar_readability"] = readability_pts
        score += readability_pts

        # Round score to two decimal places
        final_score = round(min(100.0, max(0.0, score)), 1)
        
        # If no issues and score is high, add nice positive feedback
        if not recommendations:
            recommendations.append("Your resume has excellent structure and formatting! Tailor it further for specific roles.")

        return {
            "score": final_score,
            "breakdown": breakdown,
            "critical_issues": critical_issues,
            "recommendations": recommendations
        }

ats_engine = ATSEngineService()
