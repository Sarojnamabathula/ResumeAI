from typing import Dict, Any

class ResumeGeneratorService:
    def generate_html_resume(self, data: Dict[str, Any], template: str = "modern") -> str:
        """Generate high-quality HTML markup for the resume, styled with Tailwind/CSS, ready for printing."""
        personal = data.get("personal_info", {})
        skills = data.get("skills", {})
        experiences = data.get("experience", [])
        education = data.get("education", [])
        projects = data.get("projects", [])
        certifications = data.get("certifications", [])

        # Build structural components
        name = personal.get("name", "Candidate Name")
        email = personal.get("email", "")
        phone = personal.get("phone", "")
        address = personal.get("address", "")
        linkedin = personal.get("linkedin", "")
        github = personal.get("github", "")

        # Template-specific color schemes
        colors = {
            "modern": {"primary": "#3b82f6", "text_dark": "#1f2937", "bg": "#f9fafb"},
            "minimal": {"primary": "#111827", "text_dark": "#374151", "bg": "#ffffff"},
            "classic": {"primary": "#1e3a8a", "text_dark": "#1e293b", "bg": "#f8fafc"}
        }
        theme = colors.get(template.lower(), colors["modern"])

        # Format experience list
        exp_html = ""
        for exp in experiences:
            resp_items = "".join(f"<li>{r}</li>" for r in exp.get("responsibilities", []))
            exp_html += f"""
            <div style="margin-bottom: 16px;">
                <div style="display: flex; justify-content: space-between; font-weight: bold; color: {theme['text_dark']};">
                    <span>{exp.get('designation')} — {exp.get('company')}</span>
                    <span style="font-weight: normal; font-size: 0.9em; color: #6b7280;">{exp.get('start_date')} - {exp.get('end_date')}</span>
                </div>
                <ul style="margin: 6px 0 0 0; padding-left: 20px; color: #4b5563; font-size: 0.95em; line-height: 1.5;">
                    {resp_items}
                </ul>
            </div>
            """

        # Format education list
        edu_html = ""
        for edu in education:
            cgpa_str = f" | GPA: {edu.get('cgpa')}" if edu.get("cgpa") else ""
            edu_html += f"""
            <div style="margin-bottom: 10px; display: flex; justify-content: space-between; color: #4b5563;">
                <div>
                    <strong style="color: {theme['text_dark']};">{edu.get('degree')} in {edu.get('specialization')}</strong><br/>
                    <span style="font-size: 0.95em;">{edu.get('university')}{cgpa_str}</span>
                </div>
                <div style="font-size: 0.95em; color: #6b7280;">{edu.get('passing_year')}</div>
            </div>
            """

        # Format skills categorized
        skills_html = ""
        for category, list_s in skills.items():
            if list_s:
                cat_name = category.replace("_", " ").title()
                skills_html += f"""
                <div style="margin-bottom: 8px;">
                    <strong style="color: {theme['text_dark']}; font-size: 0.9em;">{cat_name}:</strong>
                    <span style="color: #4b5563; font-size: 0.9em;">{", ".join(list_s)}</span>
                </div>
                """

        # Format projects
        proj_html = ""
        for proj in projects:
            tech_str = f" ({', '.join(proj.get('technologies', []))})" if proj.get('technologies') else ""
            proj_html += f"""
            <div style="margin-bottom: 12px;">
                <div style="font-weight: bold; color: {theme['text_dark']};">{proj.get('title')}<span style="font-weight: normal; font-size: 0.85em; color: #6b7280;">{tech_str}</span></div>
                <div style="color: #4b5563; font-size: 0.9em; margin-top: 4px;">{proj.get('description')}</div>
            </div>
            """

        # Format certifications
        cert_html = ""
        if certifications:
            cert_html = f"""
            <div style="margin-top: 20px;">
                <h3 style="border-bottom: 2px solid {theme['primary']}; color: {theme['primary']}; text-transform: uppercase; font-size: 1.1em; margin-bottom: 8px; padding-bottom: 4px;">Certifications</h3>
                <ul style="margin: 0; padding-left: 20px; color: #4b5563; font-size: 0.9em;">
                    {"".join(f"<li>{c}</li>" for c in certifications)}
                </ul>
            </div>
            """

        html_template = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>{name} - Resume</title>
            <style>
                body {{
                    font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
                    background-color: {theme['bg']};
                    margin: 0;
                    padding: 40px;
                    color: #374151;
                    line-height: 1.4;
                }}
                .container {{
                    max-width: 800px;
                    margin: 0 auto;
                    background-color: #ffffff;
                    padding: 40px;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
                    border-radius: 8px;
                }}
                a {{
                    color: {theme['primary']};
                    text-decoration: none;
                }}
            </style>
        </head>
        <body>
            <div class="container">
                <!-- Header -->
                <div style="text-align: center; margin-bottom: 24px;">
                    <h1 style="margin: 0 0 8px 0; color: {theme['text_dark']}; font-size: 2.2em; font-weight: 800; letter-spacing: -0.025em;">{name}</h1>
                    <div style="font-size: 0.9em; color: #4b5563; display: flex; justify-content: center; gap: 15px; flex-wrap: wrap;">
                        {f'<span>Email: {email}</span>' if email else ''}
                        {f'<span>Phone: {phone}</span>' if phone else ''}
                        {f'<span>Location: {address}</span>' if address else ''}
                    </div>
                    <div style="font-size: 0.9em; margin-top: 8px;">
                        {f'<a href="{linkedin}" target="_blank" style="margin-right: 15px;">LinkedIn</a>' if linkedin else ''}
                        {f'<a href="{github}" target="_blank">GitHub</a>' if github else ''}
                    </div>
                </div>

                <!-- Professional Summary -->
                <div style="margin-bottom: 24px;">
                    <p style="color: #4b5563; font-size: 0.95em; text-align: justify; margin: 0;">
                        Highly competent professional offering core qualifications in computer science engineering. Demonstrated expertise in building robust, performant application modules and optimizing software platforms.
                    </p>
                </div>

                <!-- Skills -->
                <div style="margin-bottom: 24px;">
                    <h3 style="border-bottom: 2px solid {theme['primary']}; color: {theme['primary']}; text-transform: uppercase; font-size: 1.1em; margin-bottom: 10px; padding-bottom: 4px;">Skills</h3>
                    {skills_html}
                </div>

                <!-- Experience -->
                <div style="margin-bottom: 24px;">
                    <h3 style="border-bottom: 2px solid {theme['primary']}; color: {theme['primary']}; text-transform: uppercase; font-size: 1.1em; margin-bottom: 12px; padding-bottom: 4px;">Experience</h3>
                    {exp_html}
                </div>

                <!-- Projects -->
                {f'''
                <div style="margin-bottom: 24px;">
                    <h3 style="border-bottom: 2px solid {theme['primary']}; color: {theme['primary']}; text-transform: uppercase; font-size: 1.1em; margin-bottom: 12px; padding-bottom: 4px;">Projects</h3>
                    {proj_html}
                </div>
                ''' if projects else ''}

                <!-- Education -->
                <div style="margin-bottom: 24px;">
                    <h3 style="border-bottom: 2px solid {theme['primary']}; color: {theme['primary']}; text-transform: uppercase; font-size: 1.1em; margin-bottom: 12px; padding-bottom: 4px;">Education</h3>
                    {edu_html}
                </div>

                <!-- Certifications -->
                {cert_html}
            </div>
        </body>
        </html>
        """
        return html_template

    def generate_latex_resume(self, data: Dict[str, Any]) -> str:
        """Compile structured profile data into professional LaTeX source code for ATS optimization."""
        personal = data.get("personal_info", {})
        skills = data.get("skills", {})
        experiences = data.get("experience", [])
        education = data.get("education", [])
        projects = data.get("projects", [])
        certifications = data.get("certifications", [])

        # Clean strings helper for LaTeX escaping
        def tex_esc(s: Any) -> str:
            if not s:
                return ""
            s_str = str(s)
            return s_str.replace("&", "\\&").replace("%", "\\%").replace("$", "\\$").replace("#", "\\#").replace("_", "\\_")

        # Format experiences
        exp_latex = ""
        for exp in experiences:
            resps = ""
            for r in exp.get("responsibilities", []):
                resps += f"\\item {tex_esc(r)}\n"
            
            exp_latex += f"""
\\textbf{{{tex_esc(exp.get('designation'))}}} \\hfill {tex_esc(exp.get('start_date'))} -- {tex_esc(exp.get('end_date'))} \\\\
\\textit{{{tex_esc(exp.get('company'))}}} \\\\
\\begin{{itemize}}[noitemsep,topsep=2pt]
{resps}\\end{{itemize}}
\\vspace{{8pt}}
"""

        # Format education
        edu_latex = ""
        for edu in education:
            gpa = f", GPA: {tex_esc(edu.get('cgpa'))}" if edu.get("cgpa") else ""
            edu_latex += f"""
\\textbf{{{tex_esc(edu.get('degree'))} in {tex_esc(edu.get('specialization'))}}} \\hfill {tex_esc(edu.get('passing_year'))} \\\\
\\textit{{{tex_esc(edu.get('university'))}}}{gpa} \\\\
\\vspace{{6pt}}
"""

        # Format skills
        skills_list = []
        for cat, list_s in skills.items():
            if list_s:
                cat_name = cat.replace("_", " ").title()
                skills_list.append(f"\\textbf{{{tex_esc(cat_name)}}}: {tex_esc(', '.join(list_s))}")
        skills_latex = " \\\\\n".join(skills_list)

        # Format projects
        proj_latex = ""
        for proj in projects:
            tech = f" (Tech: {', '.join(proj.get('technologies', []))})" if proj.get('technologies') else ""
            proj_latex += f"""
\\textbf{{{tex_esc(proj.get('title'))}}} \\textit{{{tex_esc(tech)}}} \\\\
{tex_esc(proj.get('description'))} \\\\
\\vspace{{6pt}}
"""

        # Format certifications
        certs_latex = ""
        if certifications:
            certs_items = "\n".join(f"\\item {tex_esc(c)}" for c in certifications)
            certs_latex = f"""
\\section*{{Certifications}}
\\begin{{itemize}}[noitemsep]
{certs_items}
\\end{{itemize}}
"""

        latex_template = f"""\\documentclass[10pt,letterpaper]{{article}}
\\usepackage[utf8]{{inputenc}}
\\usepackage[margin=0.75in]{{geometry}}
\\usepackage{{hyperref}}
\\usepackage{{enumitem}}
\\pagestyle{{empty}}

\\begin{{document}}

\\begin{{center}}
    \\textbf{{\\Huge {tex_esc(personal.get('name', 'Candidate Name'))}}} \\\\
    \\vspace{{4pt}}
    {tex_esc(personal.get('email', ''))} | {tex_esc(personal.get('phone', ''))} | {tex_esc(personal.get('address', ''))} \\\\
    \\href{{mailto:{personal.get('email', '')}}}{{{tex_esc(personal.get('email', ''))}}} | 
    \\href{{{personal.get('linkedin', '')}}}{{LinkedIn}} | 
    \\href{{{personal.get('github', '')}}}{{GitHub}}
\\end{{center}}

\\vspace{{10pt}}

\\section*{{Summary}}
Highly competent software systems professional offering core qualifications in application development. Proven record of designing scalable backends and creating interactive user interfaces.

\\vspace{{10pt}}

\\section*{{Skills}}
{skills_latex}

\\vspace{{10pt}}

\\section*{{Experience}}
{exp_latex}

\\vspace{{10pt}}

\\section*{{Projects}}
{proj_latex}

\\vspace{{10pt}}

\\section*{{Education}}
{edu_latex}

{certs_latex}

\\end{{document}}
"""
        return latex_template

generator_service = ResumeGeneratorService()
