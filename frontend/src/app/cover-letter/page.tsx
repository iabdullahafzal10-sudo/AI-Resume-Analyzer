"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import DashboardShell from "../../components/DashboardShell";
import { 
  Sparkles, 
  Mail, 
  Copy, 
  Check, 
  RotateCw,
  FileText,
  Loader
} from "lucide-react";

interface ResumeItem {
  id: number;
  title: string;
  is_ready?: boolean;
}

export default function CoverLetterGenerator() {
  const { apiCall } = useAuth();

  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [jobTitle, setJobTitle] = useState("Staff Software Engineer");
  const [company, setCompany] = useState("Vercel");
  const [tone, setTone] = useState("modern"); // corporate, creative, modern, confident
  
  const [generating, setGenerating] = useState(false);
  const [letterContent, setLetterContent] = useState("");
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const data = await apiCall("/api/resumes");
        const readyResumes = data.filter((resume: ResumeItem) => resume.is_ready !== false);
        setResumes(readyResumes);
        if (readyResumes.length > 0) {
          setSelectedResumeId(readyResumes[0].id.toString());
        } else if (data.length > 0) {
          setErrorMsg("Your uploaded resume is still processing. Refresh the dashboard in a moment, then generate a cover letter.");
        }
      } catch (e) {
        console.warn("Could not load resumes.", e);
        setResumes([]);
        setSelectedResumeId("");
        setErrorMsg("No resumes available. Upload or build a resume before generating a cover letter.");
      }
    };
    fetchResumes();
  }, []);

  const handleGenerate = async () => {
    if (!selectedResumeId || !jobTitle.trim() || !company.trim()) return;
    setGenerating(true);
    setLetterContent("");
    setErrorMsg("");

    try {
      const data = await apiCall("/api/cover-letter/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume_id: parseInt(selectedResumeId),
          job_title: jobTitle,
          company: company,
          tone: tone
        })
      });
      setLetterContent(data.content);
    } catch (e) {
      console.warn("Cover letter generation failed.", e);
      setErrorMsg("Cover letter generation failed. Confirm the backend is running and try again.");
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(letterContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <DashboardShell>
      <div className="space-y-8">
        <div>
          <h1 className="font-['Outfit'] font-black text-3xl text-white flex items-center gap-2">
            <Mail className="h-8 w-8 text-primary" /> Cover Letter Generator
          </h1>
          <p className="text-slate-400 text-sm">
            Generate custom cover letters based on your skills. Choose from corporate, modern, or bold styles.
          </p>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-accent-rose/10 border border-accent-rose/20 text-accent-rose text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT PARAMETERS SHEET (5 spans) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-2xl glass-card border border-white/5 space-y-5">
              <h3 className="font-['Outfit'] font-bold text-base text-white">Letter Variables</h3>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400">SELECT RESUME SOURCE</label>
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

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400">JOB TITLE</label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-white/5 text-sm text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400">COMPANY NAME</label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-white/5 text-sm text-white"
                  />
                </div>
              </div>

              {/* Multi-tone Grid selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400">LETTER TONE</label>
                <div className="grid grid-cols-2 gap-3.5">
                  {[
                    { val: "modern", name: "Modern" },
                    { val: "corporate", name: "Corporate" },
                    { val: "confident", name: "Confident" },
                    { val: "creative", name: "Creative" },
                  ].map(t => (
                    <button
                      key={t.val}
                      type="button"
                      onClick={() => setTone(t.val)}
                      className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                        tone === t.val 
                          ? "bg-primary/10 border-primary text-primary"
                          : "bg-slate-950 border-white/5 text-slate-400 hover:text-white"
                      }`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={generating || !selectedResumeId || !jobTitle.trim() || !company.trim()}
                className="w-full py-3.5 rounded-xl bg-neon-gradient text-white text-sm font-bold shadow-lg shadow-purple-500/10 hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {generating ? "Composing letter..." : "Draft Cover Letter"}
                <Sparkles className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>

          {/* RIGHT PREVIEW EDITOR PANEL (7 spans) */}
          <div className="lg:col-span-7">
            {generating && (
              <div className="p-12 rounded-2xl glass-card text-center space-y-4">
                <Loader className="h-10 w-10 text-primary animate-spin mx-auto" />
                <div className="text-sm font-bold text-white">Composing customized cover letter...</div>
              </div>
            )}

            {!generating && !letterContent && (
              <div className="p-12 rounded-2xl glass-card text-center text-slate-400 text-sm font-medium">
                Draft a cover letter using variables inside the left pane.
              </div>
            )}

            {letterContent && (
              <div className="space-y-4">
                
                {/* Actions banner */}
                <div className="p-4 rounded-xl bg-slate-950/60 border border-white/5 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 font-mono">DRAFT COMPILED</span>
                  
                  <button
                    onClick={handleCopy}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white font-bold rounded-lg text-xs transition-colors border border-white/5 flex items-center gap-1.5"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied!" : "Copy Letter"}
                  </button>
                </div>

                {/* Letter document viewer */}
                <div className="p-8 rounded-2xl bg-white text-slate-800 shadow-2xl border border-slate-200 min-h-[450px]">
                  <textarea
                    rows={16}
                    value={letterContent}
                    onChange={(e) => setLetterContent(e.target.value)}
                    className="w-full h-full bg-transparent resize-none border-none outline-none text-xs font-sans leading-relaxed text-slate-700"
                  />
                </div>

              </div>
            )}
          </div>

        </div>
      </div>
    </DashboardShell>
  );
}
