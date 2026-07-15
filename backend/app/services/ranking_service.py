from typing import List, Dict, Any
from app.services.jd_matcher import jd_matcher
from app.core.config import settings

class CandidateRankingService:
    def rank_candidates(self, candidates: List[Dict[str, Any]], jd_title: str, jd_text: str) -> List[Dict[str, Any]]:
        """Match and rank multiple candidates against a Job Description, producing comparative AI insights."""
        scored_candidates = []

        for candidate in candidates:
            # candidate dict contains: 'id', 'name', 'parsed_resume'
            parsed_resume = candidate["parsed_resume"]
            match_res = jd_matcher.match_resume_to_jd(parsed_resume, jd_title, jd_text)
            
            scored_candidates.append({
                "id": candidate["id"],
                "name": candidate["name"],
                "email": parsed_resume.get("personal_info", {}).get("email"),
                "total_experience": parsed_resume.get("experience_analysis", {}).get("total_years_experience", 0.0),
                "compatibility_score": match_res["compatibility_score"],
                "match_breakdown": match_res["match_breakdown"],
                "skills_analysis": match_res["skills_analysis"],
                "recommendations": match_res["recommendations"]
            })

        # Sort candidates by compatibility score descending
        scored_candidates.sort(key=lambda x: x["compatibility_score"], reverse=True)

        # Generate comparative explanations
        for idx, cand in enumerate(scored_candidates):
            cand["rank"] = idx + 1
            if idx == 0:
                cand["comparison_insight"] = f"Top-ranked candidate with {cand['compatibility_score']}% match. Meets most technical requirements and experience limits."
            else:
                prev_cand = scored_candidates[idx - 1]
                cand["comparison_insight"] = self._generate_comparison_insight(cand, prev_cand)

        return scored_candidates

    def _generate_comparison_insight(self, current: Dict[str, Any], higher: Dict[str, Any]) -> str:
        """Construct logic-driven NLP explanation comparing current candidate to a higher-ranked candidate."""
        score_diff = round(higher["compatibility_score"] - current["compatibility_score"], 1)
        
        # Compare experience
        curr_exp = current["total_experience"]
        high_exp = higher["total_experience"]
        exp_comparison = ""
        if high_exp > curr_exp:
            exp_comparison = f" {higher['name']} has more total experience ({high_exp} years vs {curr_exp} years)."
        elif curr_exp > high_exp:
            exp_comparison = f" Although {current['name']} has more years of experience ({curr_exp} years vs {high_exp} years), they lack key skill alignment."
            
        # Compare missing skills
        curr_missing = set(current["recommendations"]["missing_skills"])
        high_missing = set(higher["recommendations"]["missing_skills"])
        
        unique_skills_high_has = curr_missing.difference(high_missing)
        skills_comparison = ""
        if unique_skills_high_has:
            skills_list = ", ".join(list(unique_skills_high_has)[:3])
            skills_comparison = f" {higher['name']} possesses matching expertise in critical skills: [{skills_list}] which are missing on {current['name']}'s profile."

        return f"Ranks {score_diff}% lower than {higher['name']}.{exp_comparison}{skills_comparison} Tailor resume matching to boost rating."

ranking_service = CandidateRankingService()
