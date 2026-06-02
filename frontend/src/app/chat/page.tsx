"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAuth, API_BASE_URL } from "../context/AuthContext";
import DashboardShell from "../../components/DashboardShell";
import { 
  Sparkles, 
  Send, 
  Trash, 
  Copy, 
  Cpu, 
  RefreshCw, 
  Square, 
  Code, 
  MessageSquare,
  HelpCircle,
  Check,
  User,
  Loader
} from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ResumeOption {
  id: number;
  title: string;
  is_ready?: boolean;
}

export default function AICareerAssistant() {
  const { token, apiCall } = useAuth();
  
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hello! I am your Enterprise AI Career Coach and ATS expert. Link a resume, ask me interview questions, or ask me to optimize descriptions using strong metrics. How can I help you today?" }
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [resumes, setResumes] = useState<ResumeOption[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  
  // AbortController to support Stop Generation
  const abortControllerRef = useRef<AbortController | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll chats
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const loadResumes = async () => {
      try {
        const data = await apiCall("/api/resumes");
        const readyResumes = data.filter((resume: ResumeOption) => resume.is_ready !== false);
        setResumes(readyResumes);
        if (readyResumes.length > 0) setSelectedResumeId(readyResumes[0].id.toString());
      } catch (error) {
        console.warn("Could not load resumes for chat context.", error);
      }
    };
    loadResumes();
  }, []);

  const suggestPrompts = [
    { title: "STAR Interview Prep", text: "Give me a mock interview question for a Lead Developer role, and evaluate my response using the STAR method." },
    { title: "Explain Career Gap", text: "What is the best professional way to explain a 6-month employment gap on a resume?" },
    { title: "Suggest Certifications", text: "What cloud and architecture certifications do you suggest adding for a Senior Full-Stack Engineer?" },
    { title: "LinkedIn Hook summary", text: "Draft a high-impact, professional LinkedIn summary focusing on scalable databases and microservices." }
  ];

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || streaming) return;
    
    const userQuery = textToSend;
    setInput("");
    
    // Add user message
    const updatedMessages = [...messages, { role: "user", content: userQuery } as Message];
    setMessages(updatedMessages);
    setStreaming(true);
    
    // Setup assistant placeholder message
    setMessages(prev => [...prev, { role: "assistant", content: "" }]);
    
    // Initialize AbortController
    const controller = new AbortController();
    abortControllerRef.current = controller;
    
    try {
      const savedToken = token || localStorage.getItem("auth_token");
      const response = await fetch(`${API_BASE_URL}/api/chat/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${savedToken}`
        },
        body: JSON.stringify({
          message: userQuery,
          session_id: "default_session",
          history: updatedMessages.slice(-6, -1), // Send previous history blocks excluding latest empty placeholder
          resume_id: selectedResumeId ? parseInt(selectedResumeId) : null
        }),
        signal: controller.signal
      });

      if (!response.ok) throw new Error("Connection failed");
      
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) throw new Error("No reader");
      
      let assistantResponse = "";
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");
        
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.slice(6).trim();
            if (dataStr === "[DONE]") {
              break;
            }
            try {
              const data = JSON.parse(dataStr);
              if (data.token) {
                assistantResponse += data.token;
                // Update latest assistant message content
                setMessages(prev => {
                  const copy = [...prev];
                  copy[copy.length - 1] = { role: "assistant", content: assistantResponse };
                  return copy;
                });
              }
            } catch (e) {
              // Ignore line parse anomalies
            }
          }
        }
      }
    } catch (error: any) {
      if (error.name === "AbortError") {
        console.log("Chat generation stopped by user.");
      } else {
        console.warn("FastAPI chat stream offline. Simulating local prompt router reply.");
        // Simulated local typewriter delay reply
        const localAnswers = [
          "To format dynamic layout columns, keep technical skills nested inside simple text matrices. This ensures standard parsers parse them correctly.",
          "Consider adding the AWS Certified Solutions Architect or Scrum Alliance Product Owner certificates to appeal to high-growth tech firms."
        ];
        const chosen = localAnswers[Math.floor(Math.random() * localAnswers.length)];
        let temp = "";
        for (const char of chosen.split(" ")) {
          temp += char + " ";
          setMessages(prev => {
            const copy = [...prev];
            copy[copy.length - 1] = { role: "assistant", content: temp };
            return copy;
          });
          await new Promise(r => setTimeout(r, 8));
        }
      }
    } finally {
      setStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setStreaming(false);
    }
  };

  const handleCopy = (content: string, idx: number) => {
    navigator.clipboard.writeText(content);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleClearChat = () => {
    setMessages([
      { role: "assistant", content: "Chat history cleared. How can I assist you with your career search or resume details today?" }
    ]);
  };

  return (
    <DashboardShell>
      <div className="h-[80vh] grid grid-cols-1 xl:grid-cols-12 gap-8 items-stretch">
        
        {/* LEFT CHAT ROOM VIEWPORT (8 spans) */}
        <div className="xl:col-span-8 flex flex-col justify-between glass-card rounded-2xl border border-white/5 overflow-hidden min-h-[500px]">
          
          {/* Header controls bar */}
          <div className="p-4 border-b border-white/5 flex items-center justify-between bg-slate-950/20">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Cpu className="h-3.5 w-3.5 text-primary" />
              </div>
              <span className="font-['Outfit'] font-bold text-xs text-white uppercase tracking-wider">AI Career Coach</span>
            </div>

            <select
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              className="hidden sm:block max-w-[220px] px-3 py-2 rounded-lg bg-slate-950 border border-white/5 text-[10px] text-slate-300"
            >
              <option value="">No resume context</option>
              {resumes.map((resume) => (
                <option key={resume.id} value={resume.id}>{resume.title}</option>
              ))}
            </select>
            
            <button
              onClick={handleClearChat}
              className="p-2 rounded-lg bg-white/5 hover:bg-accent-rose/10 text-slate-400 hover:text-accent-rose transition-colors text-xs font-semibold flex items-center gap-1"
            >
              <Trash className="h-3.5 w-3.5" /> Clear History
            </button>
          </div>

          {/* Messages viewport */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 max-h-[55vh]">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex gap-4 items-start ${msg.role === "user" ? "justify-end" : ""}`}>
                
                {msg.role === "assistant" && (
                  <div className="h-8 w-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                    <Cpu className="h-4.5 w-4.5 text-primary" />
                  </div>
                )}

                <div className={`p-4 rounded-2xl text-xs max-w-[85%] leading-relaxed whitespace-pre-line relative group ${
                  msg.role === "user" 
                    ? "bg-primary text-white rounded-tr-none font-medium" 
                    : "bg-slate-950 border border-white/5 text-slate-200 rounded-tl-none"
                }`}>
                  {msg.content === "" && streaming ? (
                    <div className="flex items-center gap-1 pt-1">
                      <div className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" />
                      <div className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "0.2s" }} />
                      <div className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "0.4s" }} />
                    </div>
                  ) : (
                    msg.content
                  )}

                  {/* Copy message popup tool for assistant responses */}
                  {msg.role === "assistant" && msg.content !== "" && (
                    <button
                      onClick={() => handleCopy(msg.content, idx)}
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 rounded bg-slate-900 border border-white/5 text-slate-400 hover:text-white transition-opacity"
                    >
                      {copiedIndex === idx ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    </button>
                  )}
                </div>

                {msg.role === "user" && (
                  <div className="h-8 w-8 rounded-lg bg-slate-900 border border-white/5 flex items-center justify-center shrink-0 text-slate-400">
                    <User className="h-4.5 w-4.5" />
                  </div>
                )}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Form input controls bar */}
          <div className="p-4 border-t border-white/5 bg-slate-950/40 space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ask me technical questions, STAR mock interviews, or LinkedIn summaries..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend(input)}
                className="flex-1 px-4 py-3 rounded-xl bg-slate-950/80 border border-white/5 outline-none text-xs text-white placeholder-slate-600 focus:border-primary/50 transition-colors font-medium"
              />
              
              {streaming ? (
                <button
                  onClick={handleStop}
                  className="px-4 bg-accent-rose hover:bg-opacity-95 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5"
                >
                  <Square className="h-3.5 w-3.5 fill-white" /> Stop
                </button>
              ) : (
                <button
                  onClick={() => handleSend(input)}
                  disabled={!input.trim()}
                  className="px-5 bg-primary hover:bg-primary-hover disabled:opacity-40 text-white font-bold rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-lg shadow-primary/10"
                >
                  Send <Send className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT SUGGESTED PROMPTS PANEL (4 spans) */}
        <div className="xl:col-span-4 space-y-6">
          <div className="p-6 rounded-2xl glass-card border border-white/5 space-y-5">
            <div>
              <h3 className="font-['Outfit'] font-bold text-sm text-white flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-primary" /> Suggested prompts
              </h3>
              <p className="text-slate-400 text-[10px] mt-1">Tap a floating prompt templates to run it in the coaching assistant.</p>
            </div>
            
            <div className="space-y-3">
              {suggestPrompts.map((p) => (
                <button
                  key={p.title}
                  onClick={() => handleSend(p.text)}
                  className="w-full p-4 rounded-xl bg-slate-950/60 border border-white/5 text-left text-xs text-slate-300 hover:text-white hover:border-primary/20 transition-all block space-y-1"
                >
                  <span className="font-bold text-primary block">{p.title}</span>
                  <span className="text-[10px] text-slate-400 leading-tight block">{p.text}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>
    </DashboardShell>
  );
}
