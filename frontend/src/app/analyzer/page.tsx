"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import DashboardShell from "../../components/DashboardShell";
import { 
  Sparkles, 
  ShieldAlert, 
  CheckCircle, 
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Cpu,
  BookOpen,
  FileText,
  Loader
} from "lucide-react";

interface ResumeOption {
  id: number;
  title: string;
  target_role: string;
  ats_score: number;
  is_ready?: boolean;
}

interface ATSReportData {
  score: number;
  match_percentage: number;
  hiring_probability: string;
  missing_keywords: string[];
  action_verbs_score: number;
  readability_score: number;
  structure_score: number;
  suggestions: {
    structure: string[];
    keywords: string[];
    verbs: string[];
    readability: string[];
  };
}

export default function ATSScoreAnalyzer() {
  const { apiCall } = useAuth();
  
  const [resumes, setResumes] = useState<ResumeOption[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<string>("");
  const [jobDescription, setJobDescription] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState<ATSReportData | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchResumesList = async () => {
      try {
        const data = await apiCall("/api/resumes");
        const readyResumes = data.filter((resume: ResumeOption) => resume.is_ready !== false);
        setResumes(readyResumes);
        if (readyResumes.length > 0) {
          setSelectedResumeId(readyResumes[0].id.toString());
        } else if (data.length > 0) {
          setErrorMsg("Your uploaded resume is still processing. Refresh the dashboard in a moment, then run ATS analysis.");
        }
      } catch (e) {
        console.warn("Could not load resume list.", e);
        setResumes([]);
        setSelectedResumeId("");
        setErrorMsg("No resumes available. Upload or build a resume before running ATS analysis.");
      }
    };
    fetchResumesList();
  }, []);

  const handleAudit = async () => {
    if (!selectedResumeId || !jobDescription.trim()) return;
    setAnalyzing(true);
    setReport(null);
    setErrorMsg("");

    const formData = new FormData();
    formData.append("resume_id", selectedResumeId);
    formData.append("job_description", jobDescription);

    try {
      const data = await apiCall("/api/ats/analyze", {
        method: "POST",
        body: formData
      });
      setReport(data);
    } catch (e) {
      console.warn("ATS analyzer failed.", e);
      setErrorMsg("ATS analysis failed. Confirm the backend is running and this resume belongs to your account.");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-10">
        
        {/* Page Titles */}
        <div>
          <h1 className="font-['Outfit'] font-black text-3xl text-white flex items-center gap-2">
            <ShieldAlert className="h-8 w-8 text-primary" /> ATS Score Analyzer
          </h1>
          <p className="text-slate-400 text-sm">
            Paste target job requirements to check keyword density overlaps, layout readability, and spacy active verbs count.
          </p>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-accent-rose/10 border border-accent-rose/20 text-accent-rose text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Input grids: selectors & Pastes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: SELECTORS PANEL (5 spans) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-2xl glass-card border border-white/5 space-y-5">
              <h3 className="font-['Outfit'] font-bold text-base text-white">Select Audit Variables</h3>
              
              {/* Resume File Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400">ACTIVE PORTFOLIO</label>
                <select
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-white/5 text-sm text-white"
                >
                  {resumes.map(r => (
                    <option key={r.id} value={r.id}>{r.title}</option>
                  ))}
                  {resumes.length === 0 && <option value="">No resumes found</option>}
                </select>
              </div>

              {/* Paste Job description textarea */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400">JOB DESCRIPTION / REQUIREMENTS</label>
                <textarea
                  rows={8}
                  placeholder="Paste the target job description requirements here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-white/5 outline-none text-xs text-white placeholder-slate-600 focus:border-primary/50 transition-colors"
                />
              </div>

              <button
                onClick={handleAudit}
                disabled={analyzing || !selectedResumeId || !jobDescription.trim()}
                className="w-full py-3.5 rounded-xl bg-neon-gradient text-white text-sm font-bold shadow-lg shadow-purple-500/10 hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {analyzing ? "Running Lexical Audit..." : "Scan Match Compatibility"}
                <Sparkles className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>

          {/* RIGHT: REAL-TIME AUDIT SCORE DASHBOARD (7 spans) */}
          <div className="lg:col-span-7">
            {analyzing && (
              <div className="p-12 rounded-2xl glass-card text-center space-y-4">
                <Loader className="h-10 w-10 text-primary animate-spin mx-auto" />
                <div className="text-sm font-bold text-white">Running Natural Language Processing Matrix...</div>
                <div className="text-xs text-slate-400">Comparing cosine similarity matrices and extracting action verbs density via spaCy.</div>
              </div>
            )}

            {!analyzing && !report && (
              <div className="p-12 rounded-2xl glass-card text-center text-slate-400 text-sm font-medium">
                Provide active variables in the left panel to display ATS Audit report dashboard.
              </div>
            )}

            {/* HIGH-PREMIUM ATS AUDIT RESULTS DISPLAY */}
            {report && (
              <div className="space-y-6">
                
                {/* Visual Overall score dial panel */}
                <div className="p-6 rounded-2xl glass-card border border-white/5 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="text-center md:text-left space-y-2">
                    <span className="text-xs font-bold text-slate-400">OVERALL ATS SCAN SCORE</span>
                    <h2 className="font-['Outfit'] font-black text-6xl text-white">
                      {report.score} <span className="text-xl text-slate-400">/ 100</span>
                    </h2>
                    <div className="flex items-center gap-1.5 justify-center md:justify-start">
                      <span className="text-xs font-medium text-slate-400">Interview Probability:</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                        report.hiring_probability === "High" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-accent-amber/10 border-accent-amber/20 text-accent-amber"
                      }`}>{report.hiring_probability}</span>
                    </div>
                  </div>

                  {/* Circular visual ring preview */}
                  <div className="flex justify-center">
                    <div className="relative h-28 w-28 rounded-full border-[8px] border-slate-900 flex items-center justify-center neon-border-glow">
                      <div className="absolute inset-0 rounded-full border-[8px] border-primary border-t-transparent animate-pulse" />
                      <div className="text-center font-['Outfit'] font-extrabold text-xl text-white">
                        {report.match_percentage}%
                        <div className="text-[8px] text-slate-400 uppercase font-mono">Overlap</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sub KPI Grids */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-slate-950/60 border border-white/5 space-y-1">
                    <BookOpen className="h-4.5 w-4.5 text-accent-cyan" />
                    <div className="text-[9px] font-bold text-slate-400 uppercase">Readability</div>
                    <div className="text-sm font-extrabold text-white">{report.readability_score} / 100</div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-950/60 border border-white/5 space-y-1">
                    <Cpu className="h-4.5 w-4.5 text-accent-violet" />
                    <div className="text-[9px] font-bold text-slate-400 uppercase">Active Verbs</div>
                    <div className="text-sm font-extrabold text-white">{report.action_verbs_score}%</div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-950/60 border border-white/5 space-y-1 col-span-2 md:col-span-1">
                    <CheckCircle className="h-4.5 w-4.5 text-emerald-400" />
                    <div className="text-[9px] font-bold text-slate-400 uppercase">Layout Index</div>
                    <div className="text-sm font-extrabold text-white">{report.structure_score}%</div>
                  </div>
                </div>

                {/* Detailed Suggestions Roadmap Cards */}
                <div className="p-6 rounded-2xl glass-card space-y-5">
                  <h3 className="font-['Outfit'] font-bold text-base text-white flex items-center gap-2">
                    <TrendingUp className="h-4.5 w-4.5 text-primary" /> AI Improvement Roadmap
                  </h3>

                  <div className="space-y-4 text-xs">
                    {report.missing_keywords.length > 0 && (
                      <div className="p-4 rounded-xl bg-accent-amber/5 border border-accent-amber/15 space-y-2">
                        <span className="font-bold text-accent-amber flex items-center gap-1.5">
                          <AlertTriangle className="h-4 w-4" /> Missing Keywords Detected
                        </span>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {report.missing_keywords.map(kw => (
                            <span key={kw} className="px-2 py-0.5 rounded bg-slate-950/80 border border-white/5 text-[10px] text-slate-300">
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-2.5">
                      {report.suggestions.keywords.map((item, idx) => (
                        <div key={idx} className="flex gap-2 text-slate-300">
                          <ArrowRight className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          <p>{item}</p>
                        </div>
                      ))}
                      {report.suggestions.verbs.map((item, idx) => (
                        <div key={idx} className="flex gap-2 text-slate-300">
                          <ArrowRight className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          <p>{item}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            )}
          </div>

        </div>
      </div>
    </DashboardShell>
  );
}
