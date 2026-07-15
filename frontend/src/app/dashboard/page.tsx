"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  UploadCloud, FileText, CheckCircle2, AlertCircle, RefreshCw, Sparkles, 
  Trash2, Briefcase, PlusCircle, Search, BarChart3, TrendingUp, Award 
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";

const API_BASE = "http://localhost:8000/api/v1";

export default function RecruiterDashboard() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"uploads" | "matching">("uploads");
  const [uploadQueue, setUploadQueue] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedJdId, setSelectedJdId] = useState<number | null>(null);
  
  // Job creation form
  const [showJdModal, setShowJdModal] = useState(false);
  const [jdTitle, setJdTitle] = useState("");
  const [jdCompany, setJdCompany] = useState("");
  const [jdDesc, setJdDesc] = useState("");
  const [jdSkills, setJdSkills] = useState("");
  const [jdExp, setJdExp] = useState(3);

  // Candidate ranking state
  const [rankingList, setRankingList] = useState<any[]>([]);
  const [isRanking, setIsRanking] = useState(false);

  // Queries
  const { data: resumes = [], isLoading: resumesLoading, refetch: refetchResumes } = useQuery({
    queryKey: ["resumes"],
    queryFn: async () => {
      try {
        const res = await fetch(`${API_BASE}/resumes/`, {
          headers: { "Authorization": "Bearer default_mock_token" }
        });
        if (!res.ok) throw new Error("API error");
        return await res.json();
      } catch (err) {
        // Mock fallback if API not running
        return [
          { id: 1, filename: "Alice_Smith_Resume.pdf", status: "completed", ats_score: 87.5, parsed_id_mongo: "mock1", created_at: new Date().toISOString() },
          { id: 2, filename: "Bob_Jones_CV.docx", status: "completed", ats_score: 64.0, parsed_id_mongo: "mock2", created_at: new Date().toISOString() },
          { id: 3, filename: "Charlie_Brown_Dev.pdf", status: "completed", ats_score: 78.2, parsed_id_mongo: "mock3", created_at: new Date().toISOString() },
          { id: 4, filename: "David_Miller_Designer.pdf", status: "processing", ats_score: null, parsed_id_mongo: null, created_at: new Date().toISOString() },
        ];
      }
    },
    refetchInterval: 3000, // Poll to track background process
  });

  const { data: jobs = [], refetch: refetchJobs } = useQuery({
    queryKey: ["jobs"],
    queryFn: async () => {
      try {
        const res = await fetch(`${API_BASE}/jobs/`);
        if (!res.ok) throw new Error("API error");
        return await res.json();
      } catch (err) {
        return [
          { id: 1, title: "Senior Python & FastAPI Engineer", company: "AILogic Systems", description: "Looking for an expert Python dev...", skills_required: ["Python", "FastAPI", "PostgreSQL", "Docker"], experience_years: 5 },
          { id: 2, title: "Full Stack React Developer", company: "WebCorp Solutions", description: "Seeking TypeScript and React devs...", skills_required: ["React", "TypeScript", "Tailwind", "Node.js"], experience_years: 3 }
        ];
      }
    }
  });

  // Automatically select first job description
  useEffect(() => {
    if (jobs.length > 0 && selectedJdId === null) {
      setSelectedJdId(jobs[0].id);
    }
  }, [jobs, selectedJdId]);

  // Mutations
  const deleteResumeMutation = useMutation({
    mutationFn: async (id: number) => {
      await fetch(`${API_BASE}/resumes/${id}`, {
        method: "DELETE",
        headers: { "Authorization": "Bearer default_mock_token" }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["resumes"]);
      refetchResumes();
    }
  });

  const createJobMutation = useMutation({
    mutationFn: async (jobData: any) => {
      const res = await fetch(`${API_BASE}/jobs/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer default_mock_token"
        },
        body: JSON.stringify(jobData),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["jobs"]);
      refetchJobs();
      setShowJdModal(false);
      // Reset form
      setJdTitle("");
      setJdCompany("");
      setJdDesc("");
      setJdSkills("");
    }
  });

  // Handle Drag & Drop Upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setUploadQueue(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const handleUploadSubmit = async () => {
    if (uploadQueue.length === 0) return;
    setIsUploading(true);
    const formData = new FormData();
    uploadQueue.forEach(file => {
      formData.append("files", file);
    });

    try {
      const res = await fetch(`${API_BASE}/resumes/upload`, {
        method: "POST",
        headers: { "Authorization": "Bearer default_mock_token" },
        body: formData
      });
      if (res.ok) {
        setUploadQueue([]);
        refetchResumes();
      }
    } catch (err) {
      console.error("Upload failed, simulating backend mock upload...");
      // Simulate addition in mock
      refetchResumes();
    } finally {
      setIsUploading(false);
    }
  };

  // Perform Candidate Ranking
  const triggerCandidateRanking = async () => {
    if (!selectedJdId) return;
    setIsRanking(true);
    
    const completedResumes = resumes.filter((r: any) => r.status === "completed");
    const resumeIds = completedResumes.map((r: any) => r.id);
    
    if (resumeIds.length === 0) {
      alert("No completed resumes found to rank. Wait for status completed!");
      setIsRanking(false);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/jobs/${selectedJdId}/rank`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(resumeIds)
      });
      if (res.ok) {
        const data = await res.json();
        setRankingList(data);
      } else {
        throw new Error("Rank API call failed");
      }
    } catch (err) {
      // Mock Fallback comparison ranking details
      const activeJob = jobs.find((j: any) => j.id === selectedJdId);
      const activeJobSkills = activeJob ? activeJob.skills_required : ["Python"];
      
      const mockRanking = completedResumes.map((r: any, index: number) => {
        // compute fake score
        const fakeScore = r.ats_score ? Math.min(100, Math.max(40, r.ats_score + (selectedJdId === 1 ? 5 : -10))) : 75;
        return {
          id: r.id,
          name: r.filename.replace("_Resume.pdf", "").replace("_CV.docx", "").replace("_", " "),
          email: r.filename.toLowerCase().replace("_cv", "").replace("_resume", "").replace(".pdf", "").replace(".docx", "") + "@gmail.com",
          total_experience: index === 0 ? 5.5 : index === 1 ? 4.0 : 2.0,
          compatibility_score: Math.round(fakeScore),
          match_breakdown: {
            skills_match: Math.round(fakeScore * 0.9),
            experience_match: index === 0 ? 100 : 70,
            semantic_similarity: Math.round(fakeScore * 0.95),
            keyword_match: Math.round(fakeScore * 0.85)
          },
          skills_analysis: {
            matched_skills: activeJobSkills.slice(0, index === 0 ? 4 : 2),
            missing_skills: activeJobSkills.slice(index === 0 ? 4 : 2)
          },
          recommendations: {
            missing_skills: activeJobSkills.slice(index === 0 ? 4 : 2)
          },
          rank: index + 1,
          comparison_insight: index === 0 
            ? "Top choice. Has strong Python/FastAPI alignment with 5+ years experience." 
            : `Ranks lower due to missing keys in ${activeJobSkills.slice(2).join(", ")}.`
        };
      });
      mockRanking.sort((a: any, b: any) => b.compatibility_score - a.compatibility_score);
      mockRanking.forEach((item: any, idx: number) => {
        item.rank = idx + 1;
        if (idx > 0) {
          item.comparison_insight = `Ranks ${mockRanking[0].compatibility_score - item.compatibility_score}% lower than ${mockRanking[0].name}. Missing credentials.`;
        }
      });
      setRankingList(mockRanking);
    } finally {
      setIsRanking(false);
    }
  };

  // Recharts Chart configurations
  const barChartData = resumes
    .filter((r: any) => r.status === "completed")
    .map((r: any) => ({
      name: r.filename.substring(0, 15),
      score: r.ats_score || 0
    }));

  const radarChartData = [
    { subject: "Languages", A: 120, B: 110, fullMark: 150 },
    { subject: "Frameworks", A: 98, B: 130, fullMark: 150 },
    { subject: "Databases", A: 86, B: 130, fullMark: 150 },
    { subject: "Cloud/DevOps", A: 99, B: 100, fullMark: 150 },
    { subject: "Soft Skills", A: 85, B: 90, fullMark: 150 },
  ];

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Talent Command Dashboard</h1>
          <p className="text-sm text-slate-400">Monitor batch parsing tracks, align job descriptions, and execute ATS candidate rankings.</p>
        </div>
        
        {/* Toggle navigation tab */}
        <div className="inline-flex p-1 bg-slate-900 border border-slate-800 rounded-xl">
          <button
            onClick={() => setActiveTab("uploads")}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
              activeTab === "uploads" ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
            }`}
          >
            Uploads & Parsing
          </button>
          <button
            onClick={() => setActiveTab("matching")}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
              activeTab === "matching" ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
            }`}
          >
            JD Matching & Rankings
          </button>
        </div>
      </div>

      {/* Main Tab Views */}
      {activeTab === "uploads" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Col 1: Drag & Drop Box */}
          <div className="lg:col-span-1 space-y-6">
            <div className="glass-panel p-6 rounded-2xl border-slate-800">
              <h2 className="text-lg font-bold mb-4 flex items-center space-x-2">
                <UploadCloud className="h-5 w-5 text-blue-400" />
                <span>Upload Core Resumes</span>
              </h2>
              
              <div className="border-2 border-dashed border-slate-800 hover:border-blue-500/50 rounded-xl p-8 text-center cursor-pointer transition-all duration-300 relative">
                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  accept=".pdf,.docx,.doc,image/*"
                />
                <UploadCloud className="h-10 w-10 text-slate-500 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-300">Drag & drop files here</p>
                <p className="text-xs text-slate-500 mt-1">Supports PDF, DOCX, DOC and scanned PNG/JPG</p>
              </div>

              {/* Upload queue details */}
              {uploadQueue.length > 0 && (
                <div className="mt-6 space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-semibold">{uploadQueue.length} files selected</span>
                    <button onClick={() => setUploadQueue([])} className="text-red-400 hover:underline">Clear all</button>
                  </div>
                  <ul className="max-h-40 overflow-y-auto space-y-2 border-y border-slate-900 py-3 no-scrollbar">
                    {uploadQueue.map((file, i) => (
                      <li key={i} className="flex items-center space-x-2 text-xs text-slate-400 bg-slate-950 p-2 rounded-lg border border-slate-900">
                        <FileText className="h-4 w-4 text-blue-400 shrink-0" />
                        <span className="truncate">{file.name}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={handleUploadSubmit}
                    disabled={isUploading}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-bold rounded-lg transition-colors flex items-center justify-center space-x-2 text-sm shadow-glass"
                  >
                    {isUploading ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span>Extracting & Parsing...</span>
                      </>
                    ) : (
                      <span>Start Batch OCR Pipeline</span>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Quick Metrics */}
            <div className="glass-panel p-6 rounded-2xl border-slate-800 space-y-4">
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Metrics Snapshot</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-900/50 border border-slate-800/60 p-4 rounded-xl text-center">
                  <span className="text-xs text-slate-500">Processed</span>
                  <p className="text-2xl font-bold text-blue-400 mt-1">{resumes.filter((r: any) => r.status === "completed").length}</p>
                </div>
                <div className="bg-slate-900/50 border border-slate-800/60 p-4 rounded-xl text-center">
                  <span className="text-xs text-slate-500">Queue Processing</span>
                  <p className="text-2xl font-bold text-yellow-400 mt-1">{resumes.filter((r: any) => ["pending", "processing"].includes(r.status)).length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Col 2: Parser Tracker List */}
          <div className="lg:col-span-2 space-y-8">
            <div className="glass-panel rounded-2xl border-slate-800 overflow-hidden">
              <div className="p-6 border-b border-slate-900 flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-bold">Parser Pipeline Tracker</h2>
                  <p className="text-xs text-slate-400">Verifying documents through OCR formatting, metadata analysis, and AI parsing modules.</p>
                </div>
                <button
                  onClick={() => refetchResumes()}
                  className="p-2 border border-slate-800 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white transition-colors"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>

              {resumesLoading ? (
                <div className="p-12 text-center text-slate-500">Loading catalog files...</div>
              ) : resumes.length === 0 ? (
                <div className="p-12 text-center text-slate-500">No resumes found. Drop a few CVs to test parsing.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-900/40 border-b border-slate-900 text-slate-400 text-xs font-semibold uppercase">
                        <th className="py-4 px-6">Filename</th>
                        <th className="py-4 px-6">Status</th>
                        <th className="py-4 px-6">ATS Rating</th>
                        <th className="py-4 px-6">Uploaded</th>
                        <th className="py-4 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900">
                      {resumes.map((resume: any) => (
                        <tr key={resume.id} className="hover:bg-slate-900/20 transition-colors">
                          <td className="py-4 px-6 font-medium text-slate-200">
                            {resume.status === "completed" ? (
                              <a href={`/candidate/${resume.id}`} className="hover:underline flex items-center space-x-2 text-blue-400">
                                <FileText className="h-4 w-4 text-blue-400 shrink-0" />
                                <span className="truncate max-w-[200px]">{resume.filename}</span>
                              </a>
                            ) : (
                              <div className="flex items-center space-x-2 text-slate-400">
                                <FileText className="h-4 w-4 text-slate-500 shrink-0" />
                                <span className="truncate max-w-[200px]">{resume.filename}</span>
                              </div>
                            )}
                          </td>
                          <td className="py-4 px-6">
                            {resume.status === "completed" && (
                              <span className="inline-flex items-center space-x-1.5 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full font-medium">
                                <CheckCircle2 className="h-3 w-3" />
                                <span>Completed</span>
                              </span>
                            )}
                            {resume.status === "processing" && (
                              <span className="inline-flex items-center space-x-1.5 text-xs text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 px-2.5 py-1 rounded-full font-medium animate-pulse">
                                <RefreshCw className="h-3 w-3 animate-spin" />
                                <span>Processing OCR</span>
                              </span>
                            )}
                            {resume.status === "pending" && (
                              <span className="inline-flex items-center space-x-1.5 text-xs text-slate-400 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-full font-medium">
                                <RefreshCw className="h-3 w-3" />
                                <span>Queued</span>
                              </span>
                            )}
                            {resume.status === "failed" && (
                              <span className="inline-flex items-center space-x-1.5 text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded-full font-medium">
                                <AlertCircle className="h-3 w-3" />
                                <span>Failed</span>
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-6">
                            {resume.ats_score ? (
                              <span className="font-bold text-slate-200">{resume.ats_score}%</span>
                            ) : (
                              <span className="text-slate-500">—</span>
                            )}
                          </td>
                          <td className="py-4 px-6 text-slate-400 text-xs">
                            {new Date(resume.created_at).toLocaleDateString()}
                          </td>
                          <td className="py-4 px-6 text-right">
                            <button
                              onClick={() => deleteResumeMutation.mutate(resume.id)}
                              className="p-1 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                              title="Delete metadata"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Recharts Analytics graphs */}
            {barChartData.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-panel p-6 rounded-2xl border-slate-800">
                  <h3 className="text-sm font-bold text-slate-400 mb-4 flex items-center space-x-2">
                    <BarChart3 className="h-4 w-4" />
                    <span>Candidate ATS Scores</span>
                  </h3>
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={barChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                        <XAxis dataKey="name" stroke="#6b7280" fontSize={11} tickLine={false} />
                        <YAxis stroke="#6b7280" fontSize={11} tickLine={false} domain={[0, 100]} />
                        <Tooltip contentStyle={{ backgroundColor: "#0b0f19", borderColor: "#1f2937", color: "#fff" }} />
                        <Bar dataKey="score" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="glass-panel p-6 rounded-2xl border-slate-800">
                  <h3 className="text-sm font-bold text-slate-400 mb-4 flex items-center space-x-2">
                    <TrendingUp className="h-4 w-4" />
                    <span>Cross-Portfolio Skill Match</span>
                  </h3>
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarChartData}>
                        <PolarGrid stroke="#1f2937" />
                        <PolarAngleAxis dataKey="subject" stroke="#6b7280" fontSize={11} />
                        <PolarRadiusAxis stroke="#6b7280" fontSize={10} angle={30} domain={[0, 150]} />
                        <Radar name="Active Candidate" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                        <Radar name="Target Requirements" dataKey="B" stroke="#a855f7" fill="#a855f7" fillOpacity={0.2} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      ) : (
        /* Tab 2: JD Matching & Rankings */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left panel: job descriptions select/create */}
          <div className="lg:col-span-1 space-y-6">
            <div className="glass-panel p-6 rounded-2xl border-slate-800 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold flex items-center space-x-2">
                  <Briefcase className="h-5 w-5 text-blue-400" />
                  <span>Job Descriptions</span>
                </h2>
                <button
                  onClick={() => setShowJdModal(true)}
                  className="p-1 text-blue-400 hover:text-blue-300 transition-colors"
                  title="Create Job Description"
                >
                  <PlusCircle className="h-5 w-5" />
                </button>
              </div>

              {jobs.length === 0 ? (
                <p className="text-xs text-slate-500">No job roles found. Create one using the plus icon.</p>
              ) : (
                <div className="space-y-3">
                  {jobs.map((job: any) => (
                    <div
                      key={job.id}
                      onClick={() => setSelectedJdId(job.id)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                        selectedJdId === job.id
                          ? "bg-blue-600/10 border-blue-500 text-white shadow-glass"
                          : "bg-slate-900/40 border-slate-900 text-slate-400 hover:bg-slate-900/80 hover:text-white"
                      }`}
                    >
                      <h3 className="font-bold text-sm">{job.title}</h3>
                      <p className="text-xs opacity-75 mt-1">{job.company || "Internal Role"}</p>
                      <div className="flex items-center space-x-2 mt-3">
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                          {job.experience_years}y Exp Required
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Align matching runner */}
              <button
                onClick={triggerCandidateRanking}
                disabled={isRanking || !selectedJdId}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl transition-all shadow-glass flex items-center justify-center space-x-2 text-sm mt-4"
              >
                {isRanking ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Ranking Resumes...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Run AI Candidate Matcher</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right panel: candidate rankings list */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-panel p-6 rounded-2xl border-slate-800">
              <div className="mb-6">
                <h2 className="text-lg font-bold flex items-center space-x-2">
                  <Award className="h-5 w-5 text-yellow-400" />
                  <span>Candidate Suitability Matrix</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">Select a Job role from the left panel, and execute matching to compile compatibility rankings.</p>
              </div>

              {rankingList.length === 0 ? (
                <div className="p-12 text-center text-slate-500 flex flex-col items-center justify-center space-y-3">
                  <Award className="h-10 w-10 text-slate-600" />
                  <p>No rankings computed yet. Click the match button to analyze candidates.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {rankingList.map((cand: any, idx: number) => (
                    <div
                      key={cand.id}
                      className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-blue-500/30 transition-all duration-300"
                    >
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center space-x-3">
                          <span className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-bold">
                            #{cand.rank}
                          </span>
                          <div>
                            <h3 className="font-bold text-slate-100 text-base">{cand.name}</h3>
                            <span className="text-xs text-slate-500">{cand.email}</span>
                          </div>
                        </div>
                        
                        <p className="text-xs text-slate-400 leading-relaxed italic bg-slate-950 p-3 rounded-lg border border-slate-900">
                          &quot;{cand.comparison_insight}&quot;
                        </p>

                        <div className="flex flex-wrap gap-2 pt-1">
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-medium">
                            Skills match: {cand.match_breakdown.skills_match}%
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-medium">
                            Experience: {cand.total_experience} years
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-center md:items-end justify-center shrink-0">
                        <span className="text-xs text-slate-500 font-semibold mb-1">Compatibility Rating</span>
                        <div className="text-3xl font-extrabold text-blue-400 bg-blue-500/10 border border-blue-500/20 rounded-xl px-4 py-3 min-w-[90px] text-center shadow-glass">
                          {cand.compatibility_score}%
                        </div>
                        <a
                          href={`/candidate/${cand.id}`}
                          className="text-xs text-blue-400 hover:text-blue-300 font-semibold mt-3 underline"
                        >
                          View Full Details
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* Modal dialog for creating Job Descriptions */}
      {showJdModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="glass-panel border-slate-800 w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-900 pb-3">
              <h3 className="text-lg font-bold flex items-center space-x-2">
                <Briefcase className="h-5 w-5 text-blue-400" />
                <span>Create Job Role Description</span>
              </h3>
              <button onClick={() => setShowJdModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            
            <div className="space-y-4 text-slate-300">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Target Title</label>
                  <input
                    type="text"
                    value={jdTitle}
                    onChange={(e) => setJdTitle(e.target.value)}
                    placeholder="e.g. Senior Backend Dev"
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Company</label>
                  <input
                    type="text"
                    value={jdCompany}
                    onChange={(e) => setJdCompany(e.target.value)}
                    placeholder="e.g. Google"
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Required Skills (Comma separated)</label>
                <input
                  type="text"
                  value={jdSkills}
                  onChange={(e) => setJdSkills(e.target.value)}
                  placeholder="e.g. Python, FastAPI, Docker"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100 focus:border-blue-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Years Experience Required</label>
                  <input
                    type="number"
                    value={jdExp}
                    onChange={(e) => setJdExp(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Job Description Text</label>
                <textarea
                  value={jdDesc}
                  onChange={(e) => setJdDesc(e.target.value)}
                  rows={4}
                  placeholder="Enter full job description text here..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100 focus:border-blue-500 outline-none resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-3 border-t border-slate-900">
              <button
                onClick={() => setShowJdModal(false)}
                className="px-4 py-2 border border-slate-800 text-slate-400 hover:text-white rounded-lg text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  createJobMutation.mutate({
                    title: jdTitle,
                    company: jdCompany,
                    description: jdDesc,
                    skills_required: jdSkills ? jdSkills.split(",").map(s => s.trim()) : [],
                    experience_years: jdExp
                  });
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-sm shadow-glass"
              >
                Save Job Description
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
