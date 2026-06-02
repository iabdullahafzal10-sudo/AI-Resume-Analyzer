"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "../context/AuthContext";
import DashboardShell from "../../components/DashboardShell";
import { 
  UploadCloud, 
  Sparkles, 
  FileText, 
  TrendingUp, 
  ArrowRight,
  CheckCircle,
  Clock,
  Loader,
  AlertTriangle,
  RefreshCw
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface ResumeItem {
  id: number;
  title: string;
  target_role: string;
  created_at: string;
  ats_score: number;
  is_ready?: boolean;
  parsing_status?: "ready" | "processing";
}

export default function UserDashboard() {
  const { apiCall } = useAuth();
  
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchResumes = async () => {
    setErrorMsg("");
    try {
      const data = await apiCall("/api/resumes");
      setResumes(data);
    } catch (e) {
      console.warn("Could not fetch resumes from backend.", e);
      setResumes([]);
      setErrorMsg("Backend is not reachable. Start the API server, then refresh this dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await uploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await uploadFile(e.target.files[0]);
    }
  };

  const uploadFile = async (file: File) => {
    setUploading(true);
    setUploadSuccess(false);
    
    const formData = new FormData();
    formData.append("file", file);
    
    try {
      await apiCall("/api/resumes/upload", {
        method: "POST",
        body: formData
      });
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3000);
      await fetchResumes();
      setTimeout(fetchResumes, 2500);
      setTimeout(fetchResumes, 6000);
    } catch (error) {
      console.warn("Upload failed.", error);
      setErrorMsg("Upload failed. Please confirm backend is running and the file is PDF or DOCX.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-10">
        
        {/* Welcome Header bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-['Outfit'] font-black text-3xl text-white">
              Resume Intelligence
            </h1>
            <p className="text-slate-400 text-sm">
              Upload a resume, build one from your information, then run ATS and AI optimization tools.
            </p>
          </div>
          <Link href="/builder" className="px-5 py-2.5 rounded-xl bg-neon-gradient hover:opacity-90 text-sm font-bold shadow-lg shadow-purple-500/10 flex items-center gap-2 self-start md:self-auto">
            Create AI Resume <Sparkles className="h-4.5 w-4.5" />
          </Link>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-accent-rose/10 border border-accent-rose/20 text-accent-rose text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Main Grid Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: RESUMES & UPLOAD DROPMARKER (7 spans) */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* FILE UPLOAD DROPZONE CONTAINER */}
            <div 
              onDragEnter={handleDrag} 
              onDragOver={handleDrag} 
              onDragLeave={handleDrag} 
              onDrop={handleDrop}
              className={`p-8 rounded-2xl border-2 border-dashed glass-card flex flex-col items-center justify-center text-center transition-all ${
                dragActive ? "border-primary bg-primary/5 scale-[1.01]" : "border-white/10"
              }`}
            >
              <input
                id="file-upload-input"
                type="file"
                accept=".pdf,.docx,.doc"
                onChange={handleFileChange}
                className="hidden"
              />
              
              {uploading ? (
                <div className="space-y-3">
                  <Loader className="h-10 w-10 text-primary animate-spin mx-auto" />
                  <div className="text-sm font-bold text-white">Parsing Document Contents...</div>
                  <div className="text-xs text-slate-400">spaCy is indexing structures and auditing layout styles.</div>
                </div>
              ) : uploadSuccess ? (
                  <div className="space-y-3">
                  <CheckCircle className="h-10 w-10 text-emerald-400 animate-bounce mx-auto" />
                  <div className="text-sm font-bold text-emerald-400">Upload received!</div>
                  <div className="text-xs text-slate-400">Resume parsing and initial ATS scoring are running in the background.</div>
                </div>
              ) : (
                <label htmlFor="file-upload-input" className="cursor-pointer space-y-4">
                  <div className="h-12 w-12 rounded-full bg-slate-900 flex items-center justify-center mx-auto border border-white/5 shadow-inner">
                    <UploadCloud className="h-6 w-6 text-slate-400" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-primary hover:underline">Click to upload</span>
                    <span className="text-sm text-slate-400"> or drag and drop your resume file</span>
                    <p className="text-[10px] text-slate-500 font-mono mt-1.5">Supports PDF and Word (DOCX) up to 10MB</p>
                  </div>
                </label>
              )}
            </div>

            {/* UPLOADED ACTIVE RESUMES CHECKLIST LIST */}
            <div className="space-y-4">
              <h3 className="font-['Outfit'] font-bold text-lg text-white flex items-center gap-2">
                <FileText className="h-4.5 w-4.5 text-primary" /> Active Portfolios
              </h3>
              
              {loading ? (
                <div className="space-y-3">
                  {[1, 2].map(i => (
                    <div key={i} className="h-20 w-full rounded-2xl bg-white/5 animate-pulse" />
                  ))}
                </div>
              ) : resumes.length === 0 ? (
                <div className="p-8 rounded-2xl glass-card text-center text-slate-400 text-xs font-medium">
                  No resumes yet. Upload a PDF/DOCX or create one with the AI resume builder.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {resumes.map((r) => (
                    <div key={r.id} className="p-5 rounded-2xl glass-card flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                          <FileText className="h-5 w-5 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-white truncate">{r.title}</h4>
                          <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium mt-1">
                            <Clock className="h-3 w-3 shrink-0" />
                            <span>{r.is_ready === false ? "Processing upload" : `Parsed ${new Date(r.created_at).toLocaleDateString()}`}</span>
                            <span>&bull;</span>
                            <span className="truncate">{r.target_role}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-6 shrink-0">
                        <div className="text-right">
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">ATS SCORE</div>
                          <div className={`font-['Outfit'] font-extrabold text-xl ${
                            r.ats_score >= 80 ? "text-emerald-400" : r.ats_score >= 60 ? "text-accent-amber" : "text-accent-rose"
                          }`}>{r.ats_score}%</div>
                        </div>
                        {r.is_ready === false ? (
                          <button
                            type="button"
                            onClick={fetchResumes}
                            title="Refresh parsing status"
                            className="p-2.5 rounded-xl bg-white/5 hover:bg-primary/10 hover:text-primary transition-all text-slate-300 flex items-center justify-center border border-white/5"
                          >
                            <RefreshCw className="h-4.5 w-4.5" />
                          </button>
                        ) : (
                          <Link 
                            href={`/editor?resumeId=${r.id}`}
                            className="p-2.5 rounded-xl bg-white/5 hover:bg-primary/10 hover:text-primary transition-all text-slate-300 flex items-center justify-center border border-white/5"
                          >
                            <ArrowRight className="h-4.5 w-4.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: GRAPH METRICS & KEY ACTIONS (5 spans) */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* DYNAMIC PROGRESS CHART CARD */}
            <div className="p-6 rounded-2xl glass-card space-y-4">
              <div>
                <h3 className="font-['Outfit'] font-bold text-base text-white">ATS Score Overview</h3>
                <p className="text-slate-400 text-xs">Your uploaded and generated resumes appear here after scoring.</p>
              </div>
              
              <div className="h-48 w-full">
                {resumes.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={resumes.map((resume, index) => ({ name: `Resume ${index + 1}`, score: resume.ats_score || 0 }))} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                      <defs>
                        <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                      <XAxis dataKey="name" stroke="rgba(255,255,255,0.2)" fontSize={9} />
                      <YAxis stroke="rgba(255,255,255,0.2)" fontSize={9} domain={[0, 100]} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: "rgba(18,18,24,0.9)", borderColor: "rgba(255,255,255,0.1)", borderRadius: "12px" }}
                        labelStyle={{ color: "#fff", fontSize: "10px" }}
                        itemStyle={{ color: "#6366f1", fontSize: "10px" }}
                      />
                      <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#scoreColor)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full rounded-xl bg-slate-950/50 border border-white/5 flex items-center justify-center text-xs text-slate-500">
                    No score data yet
                  </div>
                )}
              </div>
            </div>

            {/* FLOATING ACTION CARDS */}
            <div className="grid grid-cols-2 gap-4">
              <Link href="/chat" className="p-5 rounded-2xl glass-card text-left space-y-3 block hover:border-accent-cyan/30">
                <div className="h-9 w-9 rounded-xl bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center text-accent-cyan">
                  <Sparkles className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">AI Coach</h4>
                  <p className="text-[10px] text-slate-400 leading-tight">Chat with career assistant.</p>
                </div>
              </Link>

              <Link href="/analyzer" className="p-5 rounded-2xl glass-card text-left space-y-3 block hover:border-accent-amber/30">
                <div className="h-9 w-9 rounded-xl bg-accent-amber/10 border border-accent-amber/20 flex items-center justify-center text-accent-amber">
                  <TrendingUp className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">ATS Audit</h4>
                  <p className="text-[10px] text-slate-400 leading-tight">Test job keywords matches.</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
