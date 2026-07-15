"use client";

import React, { useState } from "react";
import { 
  FileText, User, Mail, Phone, MapPin, Briefcase, GraduationCap, 
  Settings, Sparkles, Printer, PlusCircle, Trash2, Eye 
} from "lucide-react";

export default function ResumeBuilder() {
  const [template, setTemplate] = useState<"modern" | "minimal" | "classic">("modern");

  // State structure for resume
  const [personal, setPersonal] = useState({
    name: "John Doe",
    email: "johndoe@example.com",
    phone: "+1 555-0199",
    address: "New York, NY",
    linkedin: "https://linkedin.com/in/johndoe",
    github: "https://github.com/johndoe"
  });

  const [skills, setSkills] = useState("Python, JavaScript, React, FastAPI, PostgreSQL, Docker, AWS, Git");
  
  const [experience, setExperience] = useState([
    {
      company: "TechSolutions Inc.",
      designation: "Senior Software Engineer",
      start_date: "2022",
      end_date: "Present",
      bullets: "Led a team of 4 developers to build a cloud-native real-time data engine.\nDesigned microservices using FastAPI, Celery, and PostgreSQL, deploying onto AWS ECS."
    },
    {
      company: "CodeBase Corp",
      designation: "Software Developer",
      start_date: "2020",
      end_date: "2022",
      bullets: "Maintained REST APIs and React dashboards.\nReduced page loading latency speeds by 30%."
    }
  ]);

  const [education, setEducation] = useState([
    {
      degree: "Bachelor of Science in Computer Science",
      university: "New York University",
      passing_year: "2020",
      cgpa: "3.8/4.0"
    }
  ]);

  // Actions
  const addExperience = () => {
    setExperience([...experience, { company: "Company Name", designation: "Software Engineer", start_date: "Year", end_date: "Year", bullets: "Write responsibility description here." }]);
  };

  const removeExperience = (index: number) => {
    setExperience(experience.filter((_, idx) => idx !== index));
  };

  const addEducation = () => {
    setEducation([...education, { degree: "Degree Name", university: "University Name", passing_year: "Year", cgpa: "" }]);
  };

  const removeEducation = (index: number) => {
    setEducation(education.filter((_, idx) => idx !== index));
  };

  const handlePrint = () => {
    window.print();
  };

  // Preview colors matching selected template
  const colors = {
    modern: { primary: "text-blue-500", primaryBg: "bg-blue-600", border: "border-blue-500", headBg: "bg-blue-500/5", textDark: "text-slate-100" },
    minimal: { primary: "text-slate-200", primaryBg: "bg-slate-700", border: "border-slate-700", headBg: "bg-slate-800/10", textDark: "text-slate-200" },
    classic: { primary: "text-indigo-400", primaryBg: "bg-indigo-500", border: "border-indigo-500", headBg: "bg-indigo-500/5", textDark: "text-slate-100" }
  };
  const theme = colors[template];

  return (
    <div className="space-y-8 print:p-0 print:space-y-0">
      
      {/* Exclude headers from printing */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 print:hidden">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Interactive ATS Resume Workspace</h1>
          <p className="text-sm text-slate-400">Design an optimized resume, choose themes, and print PDF directly.</p>
        </div>
        <div className="flex items-center space-x-3">
          {/* Template select option */}
          <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setTemplate("modern")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${template === "modern" ? "bg-blue-600 text-white" : "text-slate-400"}`}
            >
              Modern Blue
            </button>
            <button
              onClick={() => setTemplate("minimal")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${template === "minimal" ? "bg-slate-700 text-white" : "text-slate-400"}`}
            >
              Minimalist
            </button>
            <button
              onClick={() => setTemplate("classic")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${template === "classic" ? "bg-indigo-600 text-white" : "text-slate-400"}`}
            >
              Classic Indigo
            </button>
          </div>

          <button
            onClick={handlePrint}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-sm shadow-glass transition-all"
          >
            <Printer className="h-4 w-4" />
            <span>Print PDF</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start print:grid-cols-1">
        
        {/* Left pane: Forms (exclude from print) */}
        <div className="space-y-6 print:hidden">
          {/* Personal details form */}
          <div className="glass-panel p-6 rounded-2xl border-slate-800 space-y-4">
            <h2 className="text-base font-bold flex items-center space-x-2 border-b border-slate-900 pb-3">
              <User className="h-5 w-5 text-blue-400" />
              <span>Contact Header info</span>
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Full Name</label>
                <input
                  type="text"
                  value={personal.name}
                  onChange={(e) => setPersonal({ ...personal, name: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Email</label>
                <input
                  type="email"
                  value={personal.email}
                  onChange={(e) => setPersonal({ ...personal, email: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Phone</label>
                <input
                  type="text"
                  value={personal.phone}
                  onChange={(e) => setPersonal({ ...personal, phone: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Location</label>
                <input
                  type="text"
                  value={personal.address}
                  onChange={(e) => setPersonal({ ...personal, address: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">LinkedIn URL</label>
                <input
                  type="text"
                  value={personal.linkedin}
                  onChange={(e) => setPersonal({ ...personal, linkedin: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">GitHub URL</label>
                <input
                  type="text"
                  value={personal.github}
                  onChange={(e) => setPersonal({ ...personal, github: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 text-slate-100"
                />
              </div>
            </div>
          </div>

          {/* Skills block */}
          <div className="glass-panel p-6 rounded-2xl border-slate-800 space-y-4">
            <h2 className="text-base font-bold flex items-center space-x-2 border-b border-slate-900 pb-3">
              <Settings className="h-5 w-5 text-blue-400" />
              <span>Skills (Comma Separated)</span>
            </h2>
            <textarea
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              rows={3}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 text-slate-100 resize-none"
            />
          </div>

          {/* Work Chronology */}
          <div className="glass-panel p-6 rounded-2xl border-slate-800 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-900 pb-3">
              <h2 className="text-base font-bold flex items-center space-x-2">
                <Briefcase className="h-5 w-5 text-blue-400" />
                <span>Work Chronology</span>
              </h2>
              <button onClick={addExperience} className="text-blue-400 hover:text-blue-300">
                <PlusCircle className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1 no-scrollbar">
              {experience.map((exp, idx) => (
                <div key={idx} className="bg-slate-900/40 p-4 rounded-xl border border-slate-900 relative space-y-3">
                  <button 
                    onClick={() => removeExperience(idx)}
                    className="absolute top-4 right-4 text-slate-500 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Company"
                      value={exp.company}
                      onChange={(e) => {
                        const newExp = [...experience];
                        newExp[idx].company = e.target.value;
                        setExperience(newExp);
                      }}
                      className="bg-slate-950 border border-slate-850 rounded p-2 text-xs text-slate-100 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Designation"
                      value={exp.designation}
                      onChange={(e) => {
                        const newExp = [...experience];
                        newExp[idx].designation = e.target.value;
                        setExperience(newExp);
                      }}
                      className="bg-slate-950 border border-slate-850 rounded p-2 text-xs text-slate-100 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Start Year"
                      value={exp.start_date}
                      onChange={(e) => {
                        const newExp = [...experience];
                        newExp[idx].start_date = e.target.value;
                        setExperience(newExp);
                      }}
                      className="bg-slate-950 border border-slate-850 rounded p-2 text-xs text-slate-100 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="End Year"
                      value={exp.end_date}
                      onChange={(e) => {
                        const newExp = [...experience];
                        newExp[idx].end_date = e.target.value;
                        setExperience(newExp);
                      }}
                      className="bg-slate-950 border border-slate-850 rounded p-2 text-xs text-slate-100 outline-none"
                    />
                  </div>
                  <textarea
                    placeholder="Bullet points (New lines for separate bullets)"
                    value={exp.bullets}
                    onChange={(e) => {
                      const newExp = [...experience];
                      newExp[idx].bullets = e.target.value;
                      setExperience(newExp);
                    }}
                    rows={3}
                    className="w-full bg-slate-950 border border-slate-850 rounded p-2 text-xs text-slate-100 outline-none resize-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Education Form */}
          <div className="glass-panel p-6 rounded-2xl border-slate-800 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-900 pb-3">
              <h2 className="text-base font-bold flex items-center space-x-2">
                <GraduationCap className="h-5 w-5 text-blue-400" />
                <span>Education Background</span>
              </h2>
              <button onClick={addEducation} className="text-blue-400 hover:text-blue-300">
                <PlusCircle className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              {education.map((edu, idx) => (
                <div key={idx} className="bg-slate-900/40 p-4 rounded-xl border border-slate-900 relative space-y-3">
                  <button 
                    onClick={() => removeEducation(idx)}
                    className="absolute top-4 right-4 text-slate-500 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Degree / Qualification"
                      value={edu.degree}
                      onChange={(e) => {
                        const newEdu = [...education];
                        newEdu[idx].degree = e.target.value;
                        setEducation(newEdu);
                      }}
                      className="bg-slate-950 border border-slate-850 rounded p-2 text-xs text-slate-100 outline-none animate-none"
                    />
                    <input
                      type="text"
                      placeholder="University / School"
                      value={edu.university}
                      onChange={(e) => {
                        const newEdu = [...education];
                        newEdu[idx].university = e.target.value;
                        setEducation(newEdu);
                      }}
                      className="bg-slate-950 border border-slate-850 rounded p-2 text-xs text-slate-100 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Passing Year"
                      value={edu.passing_year}
                      onChange={(e) => {
                        const newEdu = [...education];
                        newEdu[idx].passing_year = e.target.value;
                        setEducation(newEdu);
                      }}
                      className="bg-slate-950 border border-slate-850 rounded p-2 text-xs text-slate-100 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="GPA / CGPA"
                      value={edu.cgpa}
                      onChange={(e) => {
                        const newEdu = [...education];
                        newEdu[idx].cgpa = e.target.value;
                        setEducation(newEdu);
                      }}
                      className="bg-slate-950 border border-slate-850 rounded p-2 text-xs text-slate-100 outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right pane: Styled HTML CV Print View */}
        <div className="sticky top-24 bg-white text-slate-800 p-8 sm:p-12 shadow-2xl rounded-2xl max-w-[800px] mx-auto min-h-[842px] flex flex-col justify-between border border-slate-100 print:shadow-none print:border-none print:p-0 print:m-0 print:w-full">
          <div>
            {/* Header info */}
            <div className="text-center border-b pb-6 border-slate-150">
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">{personal.name || "Candidate Name"}</h2>
              <div className="text-xs text-slate-500 mt-2 flex justify-center flex-wrap gap-4">
                {personal.email && <span>{personal.email}</span>}
                {personal.phone && <span>{personal.phone}</span>}
                {personal.address && <span>{personal.address}</span>}
              </div>
              <div className="text-[11px] text-blue-600 mt-1 flex justify-center gap-4">
                {personal.linkedin && <a href={personal.linkedin} className="hover:underline">LinkedIn</a>}
                {personal.github && <a href={personal.github} className="hover:underline">GitHub</a>}
              </div>
            </div>

            {/* Summary */}
            <div className="mt-6">
              <p className="text-xs text-slate-500 text-justify leading-relaxed">
                Highly motivated software systems engineering practitioner with a strong record of building optimized applications. Proficient in designing scalable databases, streamlining pipelines, and delivering customer value.
              </p>
            </div>

            {/* Skills */}
            <div className="mt-6">
              <h3 className={`text-xs font-bold uppercase tracking-wider ${theme.primary} border-b pb-1 mb-2 border-slate-200`}>Technical Expertise</h3>
              <p className="text-xs text-slate-600 leading-normal">{skills}</p>
            </div>

            {/* Experience timeline preview */}
            <div className="mt-6">
              <h3 className={`text-xs font-bold uppercase tracking-wider ${theme.primary} border-b pb-1 mb-3 border-slate-200`}>Professional Work Chronology</h3>
              <div className="space-y-4">
                {experience.map((exp, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between items-center text-xs font-bold text-slate-800">
                      <span>{exp.designation} — {exp.company}</span>
                      <span className="font-normal text-slate-400 text-[10px]">{exp.start_date} - {exp.end_date}</span>
                    </div>
                    <ul className="list-disc pl-5 text-[11px] text-slate-600 space-y-0.5">
                      {exp.bullets.split("\n").map((b, i) => b.trim() && (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Education timeline preview */}
            <div className="mt-6">
              <h3 className={`text-xs font-bold uppercase tracking-wider ${theme.primary} border-b pb-1 mb-3 border-slate-200`}>Academic History</h3>
              <div className="space-y-3">
                {education.map((edu, idx) => (
                  <div key={idx} className="flex justify-between items-start text-xs text-slate-600">
                    <div>
                      <strong className="text-slate-800">{edu.degree}</strong>
                      <div className="text-[11px] text-slate-400 mt-0.5">{edu.university} {edu.cgpa && `| GPA: ${edu.cgpa}`}</div>
                    </div>
                    <span className="text-[10px]">{edu.passing_year}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 text-center text-[10px] text-slate-400 print:hidden">
            Document preview styled in {template.toUpperCase()} template. Click print above to download PDF.
          </div>
        </div>

      </div>
    </div>
  );
}
