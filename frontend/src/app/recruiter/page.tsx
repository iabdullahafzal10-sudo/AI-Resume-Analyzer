"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "../context/AuthContext";
import DashboardShell from "../../components/DashboardShell";
import {
  Sparkles,
  Users,
  Briefcase,
  Layers,
  Search,
  Filter,
  CheckCircle,
  Plus,
  Mail,
  FileText,
  UserCheck,
  FileCheck,
  ChevronRight,
  TrendingUp,
  X,
  Send,
  Loader
} from "lucide-react";

interface Candidate {
  id: number;
  name: string;
  email: string;
  target_role: string;
  ats_score: number;
  skills: string[];
  shortlisted: boolean;
  applied_at: string;
}

interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  salary_range: string;
  status: "Active" | "Closed";
  applicants: number;
  requirements: string[];
  description?: string;
}

export default function RecruiterDashboard() {
  const { apiCall } = useAuth();
  
  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<number>(0);
  const [atsThreshold, setAtsThreshold] = useState<number>(70);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [newJobModal, setNewJobModal] = useState<boolean>(false);
  
  // New job state
  const [newJobTitle, setNewJobTitle] = useState("");
  const [newJobCompany, setNewJobCompany] = useState("");
  const [newJobDescription, setNewJobDescription] = useState("");
  const [newJobSalary, setNewJobSalary] = useState("$150k - $200k");
  const [newJobLocation, setNewJobLocation] = useState("San Francisco, CA (Hybrid)");
  const [newJobRequirements, setNewJobRequirements] = useState("React, Python, FastAPI");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    if (selectedJobId) {
      fetchCandidates(selectedJobId);
    } else {
      setCandidates([]);
    }
  }, [selectedJobId]);

  const fetchJobs = async () => {
    try {
      const data = await apiCall("/api/jobs");
      const mapped = data.map((job: any) => ({
        id: job.id,
        title: job.title,
        company: job.company,
        location: job.location || "Remote",
        salary_range: job.salary_range || "Not specified",
        status: job.active === false ? "Closed" : "Active",
        applicants: 0,
        requirements: String(job.requirements || "").split(",").map((item) => item.trim()).filter(Boolean),
        description: job.description
      }));
      setJobs(mapped);
      if (mapped.length > 0 && !selectedJobId) setSelectedJobId(mapped[0].id);
    } catch (error) {
      console.warn("Could not load jobs.", error);
      setErrorMsg("Could not load recruiter jobs. Make sure you are logged in as a recruiter.");
      setJobs([]);
    }
  };

  const fetchCandidates = async (jobId: number) => {
    try {
      const data = await apiCall(`/api/jobs/${jobId}/candidates`);
      setCandidates(data.map((item: any) => ({
        id: item.application_id,
        name: item.candidate_name,
        email: item.email,
        target_role: activeJob?.title || "Candidate",
        ats_score: item.ats_match_score,
        skills: [],
        shortlisted: item.status === "shortlisted",
        applied_at: item.applied_at
      })));
    } catch (error) {
      console.warn("Could not load candidates.", error);
      setCandidates([]);
    }
  };
  
  // Simulated invite state
  const [invitingId, setInvitingId] = useState<number | null>(null);
  const [inviteSuccessId, setInviteSuccessId] = useState<number | null>(null);

  const toggleShortlist = (id: number) => {
    setCandidates(prev =>
      prev.map(c => (c.id === id ? { ...c, shortlisted: !c.shortlisted } : c))
    );
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJobTitle || !newJobCompany || !newJobDescription) return;

    try {
      const created = await apiCall("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newJobTitle,
          company: newJobCompany,
          description: newJobDescription,
          requirements: newJobRequirements,
          location: newJobLocation,
          salary_range: newJobSalary
        })
      });
      await fetchJobs();
      setSelectedJobId(created.job_id);
      setNewJobModal(false);
      setNewJobTitle("");
      setNewJobCompany("");
      setNewJobDescription("");
      setNewJobRequirements("React, Python, FastAPI");
    } catch (error) {
      console.warn("Job creation failed.", error);
      setErrorMsg("Job creation failed. Recruiter account is required.");
    }
  };

  const handleSendInterview = (id: number) => {
    setInvitingId(id);
    setTimeout(() => {
      setInvitingId(null);
      setInviteSuccessId(id);
      setTimeout(() => setInviteSuccessId(null), 3000);
    }, 1500);
  };

  // Filter candidates based on selected job, ATS threshold, and search query
  const activeJob = jobs.find(j => j.id === selectedJobId);
  const filteredCandidates = candidates.filter(c => {
    // If a job is selected, match by role
    const matchesJob = activeJob ? c.target_role.toLowerCase() === activeJob.title.toLowerCase() : true;
    const matchesAts = c.ats_score >= atsThreshold;
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.skills.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesJob && matchesAts && matchesSearch;
  });

  return (
    <DashboardShell>
      <div className="space-y-10">
        
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-['Outfit'] font-black text-3xl text-white">
              Recruiter Command Portal
            </h1>
            <p className="text-slate-400 text-sm">
              Publish target descriptions, configure smart thresholds, and extract top talent matched by spaCy lexical overlays.
            </p>
          </div>
          <button 
            onClick={() => setNewJobModal(true)}
            className="px-5 py-2.5 rounded-xl bg-neon-gradient hover:opacity-90 text-sm font-bold shadow-lg shadow-purple-500/10 flex items-center gap-2 self-start md:self-auto"
          >
            Create Job Post <Plus className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-5 rounded-2xl glass-card space-y-2 border-white/5 relative overflow-hidden">
            <div className="h-9 w-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <Briefcase className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Job Posts</div>
              <div className="font-['Outfit'] text-2xl font-black text-white">{jobs.filter(j => j.status === "Active").length}</div>
            </div>
          </div>

          <div className="p-5 rounded-2xl glass-card space-y-2 border-white/5 relative overflow-hidden">
            <div className="h-9 w-9 rounded-xl bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center text-accent-cyan">
              <Users className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Candidates Screened</div>
              <div className="font-['Outfit'] text-2xl font-black text-white">{candidates.length}</div>
            </div>
          </div>

          <div className="p-5 rounded-2xl glass-card space-y-2 border-white/5 relative overflow-hidden">
            <div className="h-9 w-9 rounded-xl bg-accent-amber/10 border border-accent-amber/20 flex items-center justify-center text-accent-amber">
              <TrendingUp className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Average ATS Score</div>
              <div className="font-['Outfit'] text-2xl font-black text-white">
                {candidates.length ? Math.round(candidates.reduce((acc, c) => acc + c.ats_score, 0) / candidates.length) : 0}%
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl glass-card space-y-2 border-white/5 relative overflow-hidden">
            <div className="h-9 w-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <UserCheck className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Shortlisted Candidates</div>
              <div className="font-['Outfit'] text-2xl font-black text-white">{candidates.filter(c => c.shortlisted).length}</div>
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-accent-rose/10 border border-accent-rose/20 text-accent-rose text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Main Work Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT SIDEBAR: Active Jobs Selector (4 spans) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-2xl glass-card border-white/5 space-y-5">
              <h3 className="font-['Outfit'] font-bold text-lg text-white">Active Positions</h3>
              
              <div className="space-y-3">
                {jobs.map((job) => (
                  <button
                    key={job.id}
                    onClick={() => setSelectedJobId(job.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${
                      selectedJobId === job.id
                        ? "bg-primary/10 border-primary shadow-lg shadow-primary/5"
                        : "bg-white/5 border-white/5 hover:bg-white/10"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-sm text-white truncate">{job.title}</h4>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        job.status === "Active" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-slate-800 text-slate-400 border border-slate-700"
                      }`}>
                        {job.status}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1 font-medium">{job.location}</div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mt-3 pt-3 border-t border-white/5">
                      <span>{job.salary_range}</span>
                      <span className="font-bold text-white">{job.applicants} applied</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Threshold & Filters Control */}
            <div className="p-6 rounded-2xl glass-card border-white/5 space-y-5">
              <h3 className="font-['Outfit'] font-bold text-base text-white flex items-center gap-2">
                <Filter className="h-4.5 w-4.5 text-accent-cyan" /> Talent Filters
              </h3>

              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-400">Min. ATS Score Threshold</span>
                    <span className="text-accent-cyan font-bold">{atsThreshold}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="95"
                    value={atsThreshold}
                    onChange={(e) => setAtsThreshold(Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-accent-cyan"
                  />
                  <p className="text-[9px] text-slate-500">Only showing matching scores above this value.</p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: Candidates Ranked List (8 spans) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Search and Metadata */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/5">
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search name or specific skills..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-medium"
                />
              </div>
              <div className="text-xs text-slate-400 shrink-0 font-medium">
                Showing <span className="text-white font-bold">{filteredCandidates.length}</span> candidates for <span className="text-primary font-bold">{activeJob?.title || "All Positions"}</span>
              </div>
            </div>

            {/* Candidate List View */}
            <div className="space-y-4">
              {filteredCandidates.length === 0 ? (
                <div className="p-12 rounded-2xl glass-card text-center text-slate-400 border border-white/5">
                  <Layers className="h-10 w-10 text-slate-500 mx-auto mb-3 animate-pulse" />
                  <div className="font-bold text-sm text-white">No Matching Candidates</div>
                  <p className="text-xs text-slate-400 mt-1">Adjust your ATS similarity threshold or refine your search filters.</p>
                </div>
              ) : (
                filteredCandidates.map((candidate) => (
                  <div 
                    key={candidate.id}
                    className="p-6 rounded-2xl glass-card border border-white/5 space-y-4 hover:border-primary/20 transition-all"
                  >
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      
                      {/* Left: Avatar/Name */}
                      <div className="flex items-center gap-3.5">
                        <div className="h-11 w-11 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-['Outfit'] font-black text-primary text-base">
                              {candidate.name.split(" ").map(n => n[0]).join("") || "C"}
                        </div>
                        <div>
                          <h4 className="font-bold text-base text-white">{candidate.name}</h4>
                          <div className="text-[11px] text-slate-400 mt-0.5">{candidate.email} &bull; Applied {candidate.applied_at}</div>
                        </div>
                      </div>

                      {/* Right: ATS Meter and Actions */}
                      <div className="flex items-center gap-6 shrink-0 w-full md:w-auto justify-between md:justify-end">
                        <div className="text-right">
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">ATS MATCH</div>
                          <div className={`font-['Outfit'] font-black text-2xl ${
                            candidate.ats_score >= 90 ? "text-emerald-400" : candidate.ats_score >= 80 ? "text-accent-cyan" : "text-accent-amber"
                          }`}>{candidate.ats_score}%</div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleShortlist(candidate.id)}
                            className={`p-2.5 rounded-xl border transition-all ${
                              candidate.shortlisted 
                                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                                : "bg-white/5 border-white/5 text-slate-400 hover:text-white"
                            }`}
                            title={candidate.shortlisted ? "Shortlisted" : "Shortlist"}
                          >
                            <UserCheck className="h-4.5 w-4.5" />
                          </button>
                          
                          <button
                            onClick={() => handleSendInterview(candidate.id)}
                            disabled={invitingId !== null || inviteSuccessId === candidate.id}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                              inviteSuccessId === candidate.id
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : "bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/10"
                            }`}
                          >
                            {invitingId === candidate.id ? (
                              <>
                                <Loader className="h-3.5 w-3.5 animate-spin" /> Inviting...
                              </>
                            ) : inviteSuccessId === candidate.id ? (
                              <>
                                <CheckCircle className="h-3.5 w-3.5" /> Invited!
                              </>
                            ) : (
                              <>
                                <Mail className="h-3.5 w-3.5" /> Invite
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Mid: Extracted Key Skills */}
                    <div className="pt-3 border-t border-white/5">
                      <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">Lexical Skills Matches</div>
                      <div className="flex flex-wrap gap-1.5">
                        {candidate.skills.length === 0 && (
                          <span className="text-[10px] text-slate-500">Skills are available after a candidate application includes parsed resume data.</span>
                        )}
                        {candidate.skills.map((skill, index) => {
                          const isMatch = activeJob?.requirements.some(r => r.toLowerCase() === skill.toLowerCase());
                          return (
                            <span 
                              key={index}
                              className={`text-[10px] px-2.5 py-1 rounded-lg border font-medium ${
                                isMatch
                                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                  : "bg-slate-900 border-white/5 text-slate-400"
                              }`}
                            >
                              {skill}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* NEW JOB POPUP MODAL */}
      {newJobModal && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="w-full max-w-lg glass-card border-white/10 rounded-2xl overflow-hidden shadow-2xl relative">
            <button 
              onClick={() => setNewJobModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <form onSubmit={handleCreateJob} className="p-6 space-y-5">
              <div className="space-y-1">
                <h3 className="font-['Outfit'] font-black text-xl text-white">Create Target Job Post</h3>
                <p className="text-xs text-slate-400">Define your role parameters to instantly grade incoming resumes.</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Job Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior AI Software Engineer"
                    value={newJobTitle}
                    onChange={(e) => setNewJobTitle(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Company</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Acme Technologies"
                    value={newJobCompany}
                    onChange={(e) => setNewJobCompany(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Location</label>
                    <input
                      type="text"
                      placeholder="e.g. San Francisco, CA (Hybrid)"
                      value={newJobLocation}
                      onChange={(e) => setNewJobLocation(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-medium"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Salary Range</label>
                    <input
                      type="text"
                      placeholder="e.g. $150k - $200k"
                      value={newJobSalary}
                      onChange={(e) => setNewJobSalary(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Job Description</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describe responsibilities, team context, and role goals."
                    value={newJobDescription}
                    onChange={(e) => setNewJobDescription(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-medium resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Requirements / Core Skills (Comma Separated)</label>
                  <textarea
                    rows={3}
                    placeholder="React, TypeScript, Python, FastAPI, spaCy"
                    value={newJobRequirements}
                    onChange={(e) => setNewJobRequirements(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-medium resize-none"
                  />
                  <p className="text-[10px] text-slate-500">Separating skills with commas allows the lexical scanner to parse them.</p>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setNewJobModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-xs font-bold text-white transition-all shadow-lg shadow-primary/10"
                >
                  Publish & Audit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
