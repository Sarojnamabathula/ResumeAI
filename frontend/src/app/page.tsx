"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Cpu, UploadCloud, BarChart3, FileSearch, Sparkles, Brain, ArrowRight } from "lucide-react";

export default function LandingPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
      },
    },
  };

  const features = [
    {
      title: "Batch Resume Parsing",
      description: "Upload thousands of PDF, DOCX, and scanned image resumes. Process them in parallel using multi-threaded OCR pipelines.",
      icon: UploadCloud,
      color: "from-blue-500/20 to-indigo-500/20 text-blue-400 border-blue-500/30",
    },
    {
      title: "Intelligent OCR Engine",
      description: "Automatically identify digital text vs scanned resumes. Extract information preserving tabular data, columns, and structures.",
      icon: FileSearch,
      color: "from-violet-500/20 to-fuchsia-500/20 text-violet-400 border-violet-500/30",
    },
    {
      title: "Granite Model Reasoning",
      description: "Leverage IBM watsonx.ai Granite models to understand resumes semantically, avoiding error-prone regular expression parsers.",
      icon: Cpu,
      color: "from-amber-500/20 to-orange-500/20 text-amber-400 border-amber-500/30",
    },
    {
      title: "ATS Scoring Engine",
      description: "Generate professional scores out of 100 instantly. Get recommendations on formatting, action verb counts, and STAR compliance.",
      icon: BarChart3,
      color: "from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30",
    },
    {
      title: "Semantic Job Matcher",
      description: "Compare CVs directly to job roles. Identify missing skills, certifications, tools, and output an action-oriented learning roadmap.",
      icon: Sparkles,
      color: "from-cyan-500/20 to-sky-500/20 text-cyan-400 border-cyan-500/30",
    },
    {
      title: "AI Interviewer & RAG Chat",
      description: "Simulate candidate review chats. Generate tailored technical, behavioral, and system design panels on demand.",
      icon: Brain,
      color: "from-pink-500/20 to-rose-500/20 text-pink-400 border-pink-500/30",
    },
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] py-12 relative overflow-hidden">
      
      {/* Hero Header */}
      <motion.div 
        className="text-center max-w-4xl px-4 z-10"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, cubicBezier: [0.16, 1, 0.3, 1] }}
      >
        <span className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20 mb-6 uppercase tracking-wider">
          <Sparkles className="h-3 w-3 animate-pulse" />
          <span>Next-Generation ATS & NLP intelligence</span>
        </span>
        
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6 bg-gradient-to-b from-white via-slate-100 to-blue-200 bg-clip-text text-transparent">
          ResumeAI: Human Capital Intelligence, Redefined
        </h1>
        
        <p className="text-lg sm:text-xl text-slate-400 mb-8 max-w-2xl mx-auto leading-relaxed">
          Parse CVs, run multi-page OCR, execute semantic Job Description alignment, and generate tailored interview boards. Powered by IBM watsonx.ai Granite models.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/dashboard"
            className="flex items-center space-x-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-glass hover:shadow-glass-hover transition-all duration-300 transform hover:scale-[1.02]"
          >
            <span>Launch Recruiter Platform</span>
            <ArrowRight className="h-5 w-5" />
          </Link>
          
          <Link
            href="/builder"
            className="px-8 py-4 bg-slate-900/80 hover:bg-slate-950 border border-slate-800 text-slate-200 font-semibold rounded-xl hover:text-white transition-all duration-200"
          >
            ATS Resume Builder
          </Link>
        </div>
      </motion.div>

      {/* Floating UI visual placeholder */}
      <motion.div 
        className="w-full max-w-5xl mt-16 px-4 z-10"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
      >
        <div className="glass-panel rounded-2xl p-6 border-slate-800 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent" />
          <div className="flex items-center space-x-2 mb-4 border-b border-slate-900 pb-3">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-xs text-slate-500 ml-4 select-none">Recruiter Dashboard — Active Match Board</span>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 space-y-3">
              <div className="h-6 w-1/3 bg-slate-800/50 rounded animate-pulse" />
              <div className="h-24 bg-slate-900/60 rounded-xl border border-slate-800/40 p-4 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-blue-500/10 rounded-lg text-blue-400 border border-blue-500/20">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="h-4 w-40 bg-slate-800 rounded mb-2" />
                    <div className="h-3 w-64 bg-slate-800/60 rounded" />
                  </div>
                </div>
                <div className="h-10 w-24 bg-blue-600/20 border border-blue-500/30 rounded-lg flex items-center justify-center text-xs font-semibold text-blue-400">
                  92.4% Match
                </div>
              </div>
              <div className="h-20 bg-slate-900/60 rounded-xl border border-slate-800/40" />
            </div>
            <div className="space-y-4">
              <div className="h-6 w-1/2 bg-slate-800/50 rounded animate-pulse" />
              <div className="h-44 bg-slate-900/60 rounded-xl border border-slate-800/40 p-4 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">ATS Score</span>
                  <span className="text-emerald-400 font-bold">88/100</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-2 w-[88%]" />
                </div>
                <div className="text-[11px] text-slate-500 leading-normal">
                  Resume structure is high quality. Action-verb count meets guidelines. Add quantitative data to experience section to increase scoring.
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Grid of Key Features */}
      <motion.div 
        className="max-w-6xl mx-auto px-4 mt-28 z-10 w-full"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight mb-4">Core Platform Infrastructure</h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Everything a scaling recruitment firm or enterprises require to catalog, query, match, and interview candidates.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={i}
                className="glass-panel glass-panel-hover p-6 rounded-2xl border-slate-800 flex flex-col justify-between"
                variants={itemVariants}
              >
                <div>
                  <div className={`p-3 w-fit rounded-xl bg-gradient-to-tr ${f.color} border mb-6`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold mb-2 text-slate-100">{f.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed mb-6">{f.description}</p>
                </div>
                <div className="text-xs text-blue-400 font-semibold group cursor-pointer flex items-center space-x-1 hover:text-blue-300">
                  <span>Learn more</span>
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
      
    </div>
  );
}
