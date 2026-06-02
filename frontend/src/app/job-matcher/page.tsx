"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import DashboardShell from "../../components/DashboardShell";
import { 
  Sparkles, 
  Briefcase, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  ArrowRight,
  Loader
} from "lucide-react";

interface ResumeItem {
  id: number;
  title: string;
  ats_score: number;
  is_ready?: boolean;
}

export default function JobMatcher() {
  const { apiCall } = useAuth();
  
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [matching, setMatching] = useState(false);
  const [matchReport, setMatchReport] = useState<any>(null);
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
          setErrorMsg("Your uploaded resume is still processing. Refresh the dashboard in a moment, then run job matching.");
        }
      } catch (e) {
        console.warn("Could not load resumes for job matcher.", e);
        setResumes([]);
        setSelectedResumeId("");
        setErrorMsg("No resumes available. Upload or build a resume before matching jobs.");
      }
    };
    fetchResumes();
  }, []);

  const handleMatch = async () => {
    if (!selectedResumeId || !jobDescription.trim()) return;
    setMatching(true);
    setMatchReport(null);
    setErrorMsg("");

    const formData = new FormData();
    formData.append("resume_id", selectedResumeId);
    formData.append("job_description", jobDescription);

    try {
      const report = await apiCall("/api/ats/analyze", {
        method: "POST",
        body: formData
      });
      const missing = new Set((report.missing_keywords || []).map((item: string) => item.toLowerCase()));
      const keywords = Array.from(new Set(
        jobDescription
          .toLowerCase()
          .match(/\b[a-z][a-z0-9+#.-]{2,}\b/g)
          ?.filter((word) => !["and", "the", "for", "with", "you", "our", "are", "this", "that"].includes(word))
          .slice(0, 12) || []
      ));
      setMatchReport({
        score: report.match_percentage,
        matrix: keywords.map((skill) => ({
          skill,
          required: true,
          present: !missing.has(skill)
        })),
        suggestions: [
          ...(report.suggestions?.keywords || []),
          ...(report.suggestions?.verbs || [])
        ]
      });
    } catch (error) {
      console.warn("Job matcher failed.", error);
      setErrorMsg("Job matching failed. Confirm the backend is running and try again.");
    } finally {
      setMatching(false);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-8">
        <div>
          <h1 className="font-['Outfit'] font-black text-3xl text-white flex items-center gap-2">
            <Briefcase className="h-8 w-8 text-primary" /> Intelligent Job Matcher
          </h1>
          <p className="text-slate-400 text-sm">
            Evaluate your compatibility with any open position. We map skill gaps matrices and recommend targeted credentials.
          </p>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-accent-rose/10 border border-accent-rose/20 text-accent-rose text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT VARIABLES SELECTOR (5 spans) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-2xl glass-card border border-white/5 space-y-5">
              <h3 className="font-['Outfit'] font-bold text-base text-white">Match Scope</h3>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400">ACTIVE RESUME</label>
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

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400">PASTE JOB DESCRIPTION</label>
                <textarea
                  rows={6}
                  placeholder="Paste the target job description requirements here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-white/5 outline-none text-xs text-white placeholder-slate-600 focus:border-primary/50 transition-colors"
                />
              </div>

              <button
                onClick={handleMatch}
                disabled={matching || !selectedResumeId || !jobDescription.trim()}
                className="w-full py-3.5 rounded-xl bg-neon-gradient text-white text-sm font-bold shadow-lg shadow-purple-500/10 hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {matching ? "Matching Matrices..." : "Run Compatibility Overlaps"}
                <Sparkles className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>

          {/* RIGHT METRIC MATRIX DISPLAY (7 spans) */}
          <div className="lg:col-span-7">
            {matching && (
              <div className="p-12 rounded-2xl glass-card text-center space-y-4">
                <Loader className="h-10 w-10 text-primary animate-spin mx-auto" />
                <div className="text-sm font-bold text-white">Mapping Skills overlap grids...</div>
              </div>
            )}

            {!matching && !matchReport && (
              <div className="p-12 rounded-2xl glass-card text-center text-slate-400 text-sm font-medium">
                Link active resume variables in the left panel to scan compatibility score.
              </div>
            )}

            {matchReport && (
              <div className="space-y-6">
                
                {/* Score Card */}
                <div className="p-6 rounded-2xl glass-card border border-white/5 flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-400 uppercase">JOB COMPATIBILITY SCORE</span>
                    <h2 className="font-['Outfit'] font-extrabold text-5xl text-accent-cyan">{matchReport.score}%</h2>
                  </div>
                  
                  <span className="px-3 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                    {matchReport.score >= 70 ? "Strong Fit" : "Needs Work"}
                  </span>
                </div>

                {/* Skills Gap Matrix Table */}
                <div className="p-6 rounded-2xl glass-card border border-white/5 space-y-4">
                  <h3 className="font-['Outfit'] font-bold text-sm text-white">Skills Gap Matrix</h3>
                  
                  <div className="space-y-2">
                    {matchReport.matrix.map((m: any) => (
                      <div key={m.skill} className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/60 border border-white/5 text-xs font-medium">
                        <span className="text-slate-300 font-semibold">{m.skill}</span>
                        <div className="flex items-center gap-4">
                          <span className="text-[10px] text-slate-500 font-mono">
                            {m.required ? "Required" : "Preferred"}
                          </span>
                          {m.present ? (
                            <span className="flex items-center gap-1 text-emerald-400 font-bold">
                              <CheckCircle className="h-4 w-4 shrink-0" /> Match
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-accent-rose font-bold">
                              <XCircle className="h-4 w-4 shrink-0" /> Missing
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommendations */}
                <div className="p-6 rounded-2xl glass-card border border-white/5 space-y-4">
                  <h3 className="font-['Outfit'] font-bold text-sm text-white flex items-center gap-1">
                    <AlertTriangle className="h-4.5 w-4.5 text-accent-amber" /> Bridge Gaps Recommendations
                  </h3>
                  
                  <div className="space-y-3.5 text-xs">
                    {matchReport.suggestions.map((s: string, idx: number) => (
                      <div key={idx} className="flex gap-2 text-slate-300">
                        <ArrowRight className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <p>{s}</p>
                      </div>
                    ))}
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
