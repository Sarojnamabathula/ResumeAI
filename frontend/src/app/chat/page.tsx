"use client";

import React, { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  MessageSquare, Send, Bot, User, Sparkles, AlertCircle, 
  HelpCircle, RefreshCw, Terminal, CheckCircle2 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const API_BASE = "http://localhost:8000/api/v1";

interface Message {
  id: string;
  sender: "user" | "assistant";
  text: string;
  isStreaming?: boolean;
}

export default function AIChatAssistant() {
  const [selectedResumeId, setSelectedResumeId] = useState<number | null>(null);
  const [inputMessage, setInputMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [wsStatus, setWsStatus] = useState<"disconnected" | "connecting" | "connected">("disconnected");
  
  const wsRef = useRef<WebSocket | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Queries for resumes list to chat about
  const { data: resumes = [], isLoading } = useQuery({
    queryKey: ["resumes"],
    queryFn: async () => {
      try {
        const res = await fetch(`${API_BASE}/resumes/`, {
          headers: { "Authorization": "Bearer default_mock_token" }
        });
        if (!res.ok) throw new Error("API error");
        const data = await res.json();
        return data.filter((r: any) => r.status === "completed");
      } catch (err) {
        // Fallback Mock Candidates
        return [
          { id: 1, filename: "Alice_Smith_Resume.pdf", ats_score: 87.5 },
          { id: 2, filename: "Bob_Jones_CV.docx", ats_score: 64.0 },
          { id: 3, filename: "Charlie_Brown_Dev.pdf", ats_score: 78.2 },
        ];
      }
    }
  });

  // Automatically select first candidate
  useEffect(() => {
    if (resumes.length > 0 && selectedResumeId === null) {
      setSelectedResumeId(resumes[0].id);
    }
  }, [resumes, selectedResumeId]);

  // Connect WebSocket on resume select
  useEffect(() => {
    if (!selectedResumeId) return;

    // Disconnect old socket
    if (wsRef.current) {
      wsRef.current.close();
    }

    setWsStatus("connecting");
    const wsUrl = `ws://localhost:8000/api/v1/chat/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setWsStatus("connected");
      // Add system greeting
      setMessages([
        {
          id: "welcome",
          sender: "assistant",
          text: `Hi there! I've loaded the resume context for candidate ${resumes.find((r: any) => r.id === selectedResumeId)?.filename.replace("_Resume.pdf", "").replace("_CV.docx", "") || ""}. Ask me things like:\n\n- "Will this resume pass ATS?"\n- "What are my weak skills?"\n- "Am I ready for Google/IBM?"\n- "What projects should I add?"`
        }
      ]);
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.error) {
        setMessages(prev => [...prev, { id: String(Date.now()), sender: "assistant", text: `Error: ${data.error}` }]);
        return;
      }

      const token = data.token;
      const isEnd = data.is_end;

      setMessages(prev => {
        // Find if we have an active streaming message
        const lastMsg = prev[prev.length - 1];
        if (lastMsg && lastMsg.sender === "assistant" && lastMsg.isStreaming) {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...lastMsg,
            text: lastMsg.text + token,
            isStreaming: !isEnd
          };
          return updated;
        } else {
          return [
            ...prev,
            { id: String(Date.now()), sender: "assistant", text: token, isStreaming: !isEnd }
          ];
        }
      });
    };

    ws.onerror = (err) => {
      console.error("WS connection error. Activating local mock streaming fallback...");
      setWsStatus("disconnected");
    };

    ws.onclose = () => {
      setWsStatus("disconnected");
    };

    return () => {
      ws.close();
    };
  }, [selectedResumeId, resumes]);

  // Scroll to bottom on messages update
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Trigger Send Message
  const handleSendMessage = (textToSend?: string) => {
    const msgText = textToSend || inputMessage;
    if (!msgText.trim() || !selectedResumeId) return;

    // Append user message
    const userMsg: Message = { id: String(Date.now()), sender: "user", text: msgText };
    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputMessage("");

    if (wsRef.current && wsStatus === "connected") {
      wsRef.current.send(JSON.stringify({
        resume_id: selectedResumeId,
        message: msgText
      }));
    } else {
      // Offline fallback: Simulate stream
      setIsMockStreaming(msgText);
    }
  };

  // Local fallback mock streamer
  const setIsMockStreaming = (userQuery: string) => {
    setMessages(prev => [...prev, { id: "streaming", sender: "assistant", text: "", isStreaming: true }]);
    
    // Choose responses based on queries
    const q = userQuery.toLowerCase();
    let reply = "I've analyzed the resume details. If you wanted to test Watsonx live, please start the Python backend. Let me know if you would like custom advice on Google, Microsoft, skill gaps, or STAR formatting templates.";
    
    if (q.includes("google")) {
      reply = "Google typically queries algorithms expertise and scalability records. For this candidate, the 5+ years experience meets requirements, but strengthening skills in Distributed Systems Design and compiling 200+ LeetCode solutions will prepare them for screening.";
    } else if (q.includes("ibm")) {
      reply = "IBM is highly focused on AI modeling (Granite engines) and hybrid cloud. This candidate is qualified in core languages, but adding certifications (IBM Certified Architect) and LangChain vector apps will set them apart.";
    } else if (q.includes("pass") || q.includes("ats")) {
      reply = "The parsed structure is high quality, yielding an ATS score of around 80. Recommended improvements include modifying experience verbs to active terms ('Led', 'Spearheaded') and introducing STAR quantitative outputs.";
    } else if (q.includes("weak") || q.includes("skills")) {
      reply = "Identified Gaps: The profile lacks heavy DevOps experience (Docker, Kubernetes) and structured cloud logs engines. Strengthening AWS metrics configuration will improve ATS compliance.";
    } else if (q.includes("project")) {
      reply = "I recommend adding a microservices logger project: Ingest logs dynamically using FastAPI, route streams through Redis queues, write records to PostgreSQL, and dockerize components.";
    }

    // Stream text word by word
    const words = reply.split(" ");
    let currentIdx = 0;
    
    const interval = setInterval(() => {
      if (currentIdx >= words.length) {
        clearInterval(interval);
        setMessages(prev => {
          const last = prev[prev.length - 1];
          if (last && last.id === "streaming") {
            const updated = [...prev];
            updated[updated.length - 1] = { ...last, isStreaming: false };
            return updated;
          }
          return prev;
        });
        return;
      }

      const nextWord = words[currentIdx] + " ";
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last && last.id === "streaming") {
          const updated = [...prev];
          updated[updated.length - 1] = { ...last, text: last.text + nextWord };
          return updated;
        }
        return prev;
      });
      
      currentIdx++;
    }, 80);
  };

  const suggestionChips = [
    "Will this resume pass ATS?",
    "What are my weak skills?",
    "Am I ready for Google?",
    "Am I ready for IBM?",
    "What projects should I add?"
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 min-h-[calc(100vh-12rem)] items-stretch">
      
      {/* Side selector */}
      <div className="lg:col-span-1 space-y-6">
        <div className="glass-panel p-6 rounded-2xl border-slate-800 space-y-4">
          <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-2">
            <MessageSquare className="h-4 w-4" />
            <span>Select Candidate</span>
          </h2>
          
          {isLoading ? (
            <div className="text-xs text-slate-500 animate-pulse">Loading candidates...</div>
          ) : (
            <select
              value={selectedResumeId || ""}
              onChange={(e) => setSelectedResumeId(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:border-blue-500 outline-none"
            >
              {resumes.map((r: any) => (
                <option key={r.id} value={r.id}>
                  {r.filename.replace("_Resume.pdf", "").replace("_CV.docx", "")} ({r.ats_score ? `${r.ats_score}%` : "No score"})
                </option>
              ))}
            </select>
          )}

          {/* Connection Status indicator */}
          <div className="pt-4 border-t border-slate-900 flex items-center justify-between text-xs">
            <span className="text-slate-500">WebSocket Status:</span>
            {wsStatus === "connected" ? (
              <span className="inline-flex items-center space-x-1 text-emerald-400 font-bold">
                <CheckCircle2 className="h-3 w-3" />
                <span>Connected</span>
              </span>
            ) : wsStatus === "connecting" ? (
              <span className="inline-flex items-center space-x-1 text-yellow-400 animate-pulse font-bold">
                <RefreshCw className="h-3 w-3 animate-spin" />
                <span>Connecting</span>
              </span>
            ) : (
              <span className="inline-flex items-center space-x-1 text-slate-400">
                <AlertCircle className="h-3 w-3" />
                <span>Local Offline</span>
              </span>
            )}
          </div>
        </div>

        {/* Suggestion prompt card */}
        <div className="glass-panel p-6 rounded-2xl border-slate-800 space-y-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-2">
            <HelpCircle className="h-4 w-4" />
            <span>Query Suggestions</span>
          </h3>
          <div className="flex flex-col gap-2">
            {suggestionChips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(chip)}
                className="text-left text-xs bg-slate-900 hover:bg-slate-850 border border-slate-850 p-2.5 rounded-lg text-slate-300 hover:text-white transition-colors leading-snug"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chat pane */}
      <div className="lg:col-span-3 glass-panel rounded-2xl border-slate-800 flex flex-col justify-between overflow-hidden relative">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent" />
        
        {/* Chat log body */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1 max-h-[500px] no-scrollbar">
          <AnimatePresence initial={false}>
            {messages.map((msg) => {
              const isBot = msg.sender === "assistant";
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`flex ${isBot ? "justify-start" : "justify-end"}`}
                >
                  <div className={`flex items-start space-x-2.5 max-w-[80%] ${isBot ? "flex-row" : "flex-row-reverse space-x-reverse"}`}>
                    <div className={`p-2 rounded-xl border shrink-0 ${
                      isBot ? "bg-indigo-600/10 border-indigo-500/20 text-indigo-400" : "bg-blue-600/10 border-blue-500/20 text-blue-400"
                    }`}>
                      {isBot ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                    </div>
                    
                    <div className={`p-4 rounded-2xl border text-sm leading-relaxed whitespace-pre-line shadow-sm ${
                      isBot 
                        ? "bg-slate-900/60 border-slate-900 text-slate-350" 
                        : "bg-blue-600 border-blue-500 text-white"
                    }`}>
                      {msg.text}
                      {msg.isStreaming && (
                        <span className="inline-block w-1.5 h-4 ml-1 bg-blue-400 animate-pulse align-middle" />
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          <div ref={scrollRef} />
        </div>

        {/* Chat input box footer */}
        <div className="p-4 border-t border-slate-900 bg-slate-950/40 backdrop-blur-md flex items-center space-x-3">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
            placeholder="Ask AI Career Advisor anything about the candidate resume context..."
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 outline-none"
          />
          <button
            onClick={() => handleSendMessage()}
            className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-glass transition-colors"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>

      </div>

    </div>
  );
}
