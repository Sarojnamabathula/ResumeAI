"use client";

import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, FileText, Mail, Phone, MapPin, Linkedin, Github, Award,
  Sparkles, CheckCircle2, ChevronRight, HelpCircle, RefreshCw, Printer, Download 
} from "lucide-react";

const API_BASE = "http://localhost:8000/api/v1";

export default function CandidateProfile() {
  const params = useParams();
  const router = useRouter();
  const resumeId = params?.id ? Number(params.id) : null;

  // Interview Questions generator form
  const [role, setRole] = useState("Software Engineer");
  const [company, setCompany] = useState("Google");
  const [difficulty, setDifficulty] = useState("medium");
  const [questions, setQuestions] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Queries
  const { data: resumeData, isLoading } = useQuery({
    queryKey: ["resume", resumeId],
    queryFn: async () => {
      if (!resumeId) return null;
      try {
        const res = await fetch(`${API_BASE}/resumes/${resumeId}`, {
          headers: { "Authorization": "Bearer default_mock_token" }
        });
        if (!res.ok) throw new Error("API error");
        return await res.json();
      } catch (err) {
        // Fallback Mock Profile for standalone presentation
        return {
          metadata: {
            id: resumeId,
            filename: "Sarah_Connor_Backend_CV.pdf",
            status: "completed",
            ats_score: 82.5,
            created_at: new Date().toISOString()
          },
          parsed_data: {
            personal_info: {
              name: "Sarah Connor",
              email: "sconnor@cyberdyne.org",
              phone: "+1 (555) 0182",
              address: "Los Angeles, CA",
              linkedin: "https://linkedin.com/in/sarahconnor",
              github: "https://github.com/sarahconnor",
              portfolio: "https://sconnor.dev",
              nationality: "US Citizen",
              languages: ["English", "Spanish"]
            },
            education: [
              {
                degree: "Master of Science",
                university: "UCLA",
                specialization: "Computer Science & Machine Learning",
                passing_year: 2021,
                cgpa: "3.9/4.0"
              },
              {
                degree: "Bachelor of Science",
                university: "UC Berkeley",
                specialization: "Software Systems",
                passing_year: 2019,
                cgpa: "3.8/4.0"
              }
            ],
            experience: [
              {
                company: "Cyberdyne Systems",
                designation: "Senior Platform Developer",
                start_date: "2021-06",
                end_date: "Present",
                responsibilities: [
                  "Designed and deployed cloud microservices using FastAPI, Redis and Docker on AWS ECS.",
                  "Engineered low-latency vector indexing caches, shortening query retrieval times by 40%.",
                  "Mentored 3 junior software engineers and led agile stand-ups."
                ],
                is_current: true
              },
              {
                company: "TechDefense Corp",
                designation: "Systems Engineer",
                start_date: "2019-06",
                end_date: "2021-06",
                responsibilities: [
                  "Maintained core PostgreSQL relational data schemas and written Python tasks pipelines.",
                  "Created React user panels to check server health logs and metrics configurations."
                ],
                is_current: false
              }
            ],
            skills: {
              programming: ["Python", "C++", "TypeScript", "SQL"],
              frontend: ["React", "HTML5", "CSS3", "Tailwind CSS"],
              backend: ["FastAPI", "Django", "Node.js", "Express"],
              cloud_devops: ["AWS", "Docker", "Kubernetes", "Git", "GitHub Actions"],
              databases: ["PostgreSQL", "MongoDB", "Redis", "Elasticsearch"],
              soft_skills: ["Leadership", "Analytical Thinking", "Mentoring", "Agile Methodologies"],
              tools_frameworks: ["LangChain", "numpy", "pandas", "spaCy"]
            },
            projects: [
              {
                title: "Decentralized Logs Engine",
                description: "Constructed asynchronous real-time logger nodes using WebSockets and Redis key caches.",
                technologies: ["FastAPI", "Redis", "Docker"]
              }
            ],
            certifications: ["AWS Certified Developer Associate", "Certified Kubernetes Administrator"],
            experience_analysis: {
              total_years_experience: 5.0,
              relevant_years_experience: 5.0,
              notice_period: "30 Days",
              preferred_location: "Los Angeles / Remote"
            },
            ats_breakdown: {
              score: 82.5,
              breakdown: {
                contact_details: 20.0,
                resume_structure: 20.0,
                skills_profile: 15.0,
                experience_depth: 12.5,
                grammar_readability: 15.0
              },
              critical_issues: [
                "Quantification of achievements in early roles could be improved."
              ],
              recommendations: [
                "In the 'Systems Engineer' role description, add percentage-based results (e.g. 'reduced latency by 20%') instead of descriptive phrases.",
                "Structure project bullet-points strictly around the STAR (Situation, Task, Action, Result) methodology."
              ]
            }
          }
        };
      }
    }
  });

  // Generate Questions Mutation
  const triggerGenerateQuestions = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch(`${API_BASE}/jobs/interview-questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume_id: resumeId,
          role,
          company,
          difficulty
        })
      });
      if (res.ok) {
        const data = await res.json();
        setQuestions(data.questions);
      } else {
        throw new Error("Failed generating questions");
      }
    } catch (err) {
      // Mock Fallback
      setQuestions([
        {
          type: "Coding",
          question: `Implement a cache clearing strategy in Python for a vector indexing framework at ${company}, using a Least Recently Used (LRU) algorithm.`,
          difficulty: difficulty.toUpperCase(),
          expected_answer: "The candidate should write a class utilizing a doubly linked list and a hash map (or collections.OrderedDict in Python). Expected time complexity for get and put operations is O(1).",
          code_template: "class LRUCache:\n    def __init__(self, capacity: int):\n        # Initialize capacity and cache\n        pass"
        },
        {
          type: "System Design",
          question: `Design an asynchronous API microservice for Cyberdyne systems to digest incoming telemetry data. It needs to ingest 5,000 requests/sec with spikes up to 10,000 requests/sec.`,
          difficulty: difficulty.toUpperCase(),
          expected_answer: "Look for queue buffers (Kafka/Redis), horizontal load-balancing, and containerized FastAPI workers writing to MongoDB or TimescaleDB database logs.",
          code_template: null
        },
        {
          type: "Behavioral",
          question: "Describe a situation where you had to debug a critical issue in production under high pressure. How did you diagnose the problem?",
          difficulty: difficulty.toUpperCase(),
          expected_answer: "Candidate should explain logs lookup, database locks diagnostic checks, and structural rollbacks, following the STAR framework.",
          code_template: null
        }
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  // Export Resume Triggers
  const handleExport = async (format: "html" | "latex") => {
    try {
      const url = `${API_BASE}/resumes/${resumeId}/export?template=modern&format_type=${format}`;
      window.open(url, "_blank");
    } catch (err) {
      alert("Error exporting. Backend is currently offline.");
    }
  };

  if (isLoading) {
    return <div className="p-12 text-center text-slate-500">Loading Candidate Profile details...</div>;
  }

  if (!resumeData || !resumeData.parsed_data) {
    return <div className="p-12 text-center text-red-400">Error: Could not retrieve candidate records.</div>;
  }

  const cv = resumeData.parsed_data;
  const meta = resumeData.metadata;
  const ats = cv.ats_breakdown || { score: 70, breakdown: {}, critical_issues: [], recommendations: [] };

  return (
    <div className="space-y-8">
      {/* Return link */}
      <button 
        onClick={() => router.push("/dashboard")}
        className="flex items-center space-x-2 text-sm text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Return to Dashboard</span>
      </button>

      {/* Header Info */}
      <div className="glass-panel p-8 rounded-2xl border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-4">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl text-white shadow-glass">
              <FileText className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">{cv.personal_info.name}</h1>
              <p className="text-sm text-slate-400 font-semibold mt-1">Parsed Profile — {meta.filename}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-slate-400">
            {cv.personal_info.email && (
              <span className="flex items-center space-x-1.5 bg-slate-900 border border-slate-800/80 px-3 py-1.5 rounded-full">
                <Mail className="h-3.5 w-3.5 text-blue-400" />
                <span>{cv.personal_info.email}</span>
              </span>
            )}
            {cv.personal_info.phone && (
              <span className="flex items-center space-x-1.5 bg-slate-900 border border-slate-800/80 px-3 py-1.5 rounded-full">
                <Phone className="h-3.5 w-3.5 text-blue-400" />
                <span>{cv.personal_info.phone}</span>
              </span>
            )}
            {cv.personal_info.address && (
              <span className="flex items-center space-x-1.5 bg-slate-900 border border-slate-800/80 px-3 py-1.5 rounded-full">
                <MapPin className="h-3.5 w-3.5 text-blue-400" />
                <span>{cv.personal_info.address}</span>
              </span>
            )}
          </div>

          <div className="flex items-center space-x-3 pt-2">
            {cv.personal_info.linkedin && (
              <a href={cv.personal_info.linkedin} target="_blank" className="p-2 border border-slate-800 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white transition-colors">
                <Linkedin className="h-4 w-4" />
              </a>
            )}
            {cv.personal_info.github && (
              <a href={cv.personal_info.github} target="_blank" className="p-2 border border-slate-800 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white transition-colors">
                <Github className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        {/* Exporters and quick printing */}
        <div className="flex flex-row md:flex-col gap-3 justify-end shrink-0">
          <button 
            onClick={() => handleExport("html")}
            className="flex items-center justify-center space-x-2 px-4 py-2.5 border border-slate-850 hover:bg-slate-900 text-slate-200 text-sm font-semibold rounded-lg transition-colors"
          >
            <Printer className="h-4 w-4" />
            <span>Print / View HTML</span>
          </button>
          <button 
            onClick={() => handleExport("latex")}
            className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-glass transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>Download LaTeX Code</span>
          </button>
        </div>
      </div>

      {/* Main Grid content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: ATS Score & Skill taxonomy */}
        <div className="lg:col-span-1 space-y-8">
          {/* ATS score gauge */}
          <div className="glass-panel p-6 rounded-2xl border-slate-800 space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">ATS Analysis Report</h2>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">Passed</span>
            </div>
            
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-36 h-36 rounded-full border-8 border-slate-800 relative bg-slate-900/40">
                {/* Visual score color indicator */}
                <div className="absolute inset-0 rounded-full border-8 border-transparent border-t-blue-500 border-r-blue-500" style={{ transform: "rotate(45deg)" }} />
                <div className="text-center z-10">
                  <span className="text-4xl font-extrabold text-white">{ats.score}%</span>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase font-semibold">Match Rating</p>
                </div>
              </div>
            </div>

            {/* Score breakdown bar scales */}
            <div className="space-y-3 pt-3 border-t border-slate-900">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Structure & Formatting</span>
                <span className="text-slate-200 font-bold">{ats.breakdown.resume_structure || 0}/20</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Contact Details</span>
                <span className="text-slate-200 font-bold">{ats.breakdown.contact_details || 0}/20</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Skill Density</span>
                <span className="text-slate-200 font-bold">{ats.breakdown.skills_profile || 0}/20</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Experience depth</span>
                <span className="text-slate-200 font-bold">{ats.breakdown.experience_depth || 0}/20</span>
              </div>
            </div>
          </div>

          {/* Detailed Skill badges taxonomy */}
          <div className="glass-panel p-6 rounded-2xl border-slate-800 space-y-6">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Skills Taxonomy</h2>
            
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 no-scrollbar">
              {Object.entries(cv.skills).map(([category, list]: [string, any]) => {
                if (!list || list.length === 0) return null;
                const catName = category.replace("_", " ");
                return (
                  <div key={category} className="space-y-2 border-b border-slate-900 pb-3 last:border-0 last:pb-0">
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">{catName}</span>
                    <div className="flex flex-wrap gap-1.5">
                      {list.map((skill: string) => (
                        <span key={skill} className="px-2.5 py-1 text-xs bg-slate-900 border border-slate-850 hover:border-blue-500/20 text-slate-300 rounded-lg">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Columns: Resume improvements, experience histories, dynamic interview questions generator */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Resume agent feedback & STAR suggestions */}
          <div className="glass-panel p-6 rounded-2xl border-slate-800 space-y-4">
            <h2 className="text-lg font-bold flex items-center space-x-2">
              <Sparkles className="h-5 w-5 text-indigo-400" />
              <span>Resume Improvement Recommendations</span>
            </h2>
            <div className="space-y-3">
              {ats.recommendations.map((rec: string, index: number) => (
                <div key={index} className="flex items-start space-x-3 bg-slate-900/40 p-4 rounded-xl border border-slate-900">
                  <CheckCircle2 className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-300 leading-normal">{rec}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Work experience timeline */}
          <div className="glass-panel p-6 rounded-2xl border-slate-800 space-y-6">
            <h2 className="text-lg font-bold flex items-center space-x-2">
              <Award className="h-5 w-5 text-blue-400" />
              <span>Professional Chronology</span>
            </h2>

            <div className="space-y-6 relative border-l border-slate-800 pl-6 ml-3">
              {cv.experience.map((exp: any, index: number) => (
                <div key={index} className="relative space-y-2">
                  {/* Timeline bullet dot node */}
                  <span className="absolute -left-[31px] top-1.5 flex items-center justify-center w-3 h-3 rounded-full bg-blue-500 border-2 border-slate-950" />
                  
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-slate-100">{exp.designation} — {exp.company}</h3>
                    <span className="text-xs text-slate-500">{exp.start_date} - {exp.end_date}</span>
                  </div>
                  
                  <ul className="list-disc pl-5 text-xs text-slate-400 space-y-1">
                    {exp.responsibilities.map((resp: string, idx: number) => (
                      <li key={idx} className="leading-relaxed">{resp}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Interview Question Generator block */}
          <div className="glass-panel p-6 rounded-2xl border-slate-800 space-y-6">
            <div>
              <h2 className="text-lg font-bold flex items-center space-x-2">
                <HelpCircle className="h-5 w-5 text-blue-400" />
                <span>AI Interview Panel Generator</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1">Instantly build customized behavioral and system design queries using target company profiles.</p>
            </div>

            {/* Generator control fields */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-slate-900 pb-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Target Position</label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Target Company</label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none focus:border-blue-500"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            {/* Questions generated display */}
            {questions.length > 0 ? (
              <div className="space-y-4">
                {questions.map((q, idx) => (
                  <div key={idx} className="bg-slate-900/40 border border-slate-900 p-4 rounded-xl space-y-2">
                    <div className="flex justify-between items-center border-b border-slate-950 pb-2">
                      <span className="text-xs text-indigo-400 font-bold uppercase">{q.type} Question</span>
                      <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded uppercase font-semibold">
                        {q.difficulty}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-200 leading-snug">{q.question}</p>
                    {q.code_template && (
                      <pre className="bg-slate-950 p-3 rounded-lg border border-slate-900 text-xs text-emerald-400 overflow-x-auto font-mono">
                        {q.code_template}
                      </pre>
                    )}
                    <details className="pt-2 cursor-pointer">
                      <summary className="text-xs text-blue-400 font-semibold select-none hover:text-blue-300">View Evaluation Guide</summary>
                      <div className="text-xs text-slate-400 leading-normal pl-4 pt-2 border-l border-slate-800 mt-1 select-text">
                        {q.expected_answer}
                      </div>
                    </details>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <button
                  onClick={triggerGenerateQuestions}
                  disabled={isGenerating}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-bold rounded-lg text-sm shadow-glass transition-colors inline-flex items-center space-x-2"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Creating Panel...</span>
                    </>
                  ) : (
                    <span>Generate AI Interview Questions</span>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

// String extension titlecase polyfill helper
if (typeof String.prototype.title !== 'function') {
  String.prototype.title = function (this: string) {
    return this.replace(/\b\w/g, (char) => char.toUpperCase());
  };
}
declare global {
  interface String {
    title(): string;
  }
}
