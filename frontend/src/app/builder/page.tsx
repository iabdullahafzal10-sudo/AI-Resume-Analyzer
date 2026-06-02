"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import DashboardShell from "../../components/DashboardShell";
import { 
  Sparkles, 
  ArrowLeft, 
  ArrowRight, 
  User, 
  Briefcase, 
  GraduationCap, 
  Check,
  Plus,
  Trash
} from "lucide-react";

export default function AIResumeBuilder() {
  const router = useRouter();
  const { apiCall } = useAuth();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Core Resume Fields State
  const [targetRole, setTargetRole] = useState("");
  const [personal, setPersonal] = useState({
    name: "",
    email: "",
    phone: "",
    address: ""
  });

  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");

  const [experiences, setExperiences] = useState([
    { role: "", company: "", duration: "", description: "" }
  ]);

  const [projects, setProjects] = useState([
    { title: "", description: "" }
  ]);

  const [education, setEducation] = useState([
    { degree: "", school: "", year: "" }
  ]);

  const addExperience = () => {
    setExperiences([...experiences, { role: "", company: "", duration: "", description: "" }]);
  };

  const removeExperience = (index: number) => {
    setExperiences(experiences.filter((_, i) => i !== index));
  };

  const handleExpChange = (index: number, field: string, value: string) => {
    const copy = [...experiences];
    copy[index] = { ...copy[index], [field]: value };
    setExperiences(copy);
  };

  const addProject = () => {
    setProjects([...projects, { title: "", description: "" }]);
  };

  const removeProject = (index: number) => {
    setProjects(projects.filter((_, i) => i !== index));
  };

  const handleProjectChange = (index: number, field: string, value: string) => {
    const copy = [...projects];
    copy[index] = { ...copy[index], [field]: value };
    setProjects(copy);
  };

  const handleEducationChange = (index: number, field: string, value: string) => {
    const copy = [...education];
    copy[index] = { ...copy[index], [field]: value };
    setEducation(copy);
  };

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const removeSkill = (sk: string) => {
    setSkills(skills.filter(s => s !== sk));
  };

  const handleSubmit = async () => {
    setFormError("");
    if (!personal.name.trim() || !personal.email.trim() || !targetRole.trim()) {
      setFormError("Please add your name, email, and target role before generating the resume.");
      return;
    }

    setSubmitting(true);
    
    // Package JSON sections
    const parsed_json = {
      name: personal.name,
      contact: {
        email: personal.email,
        phone: personal.phone,
        address: personal.address
      },
      skills: skills,
      experience: experiences.filter((item) => item.role || item.company || item.description),
      education: education.filter((item) => item.degree || item.school || item.year),
      projects: projects.filter((item) => item.title || item.description)
    };

    try {
      const created = await apiCall("/api/resumes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${personal.name.replace(/\s+/g, "_")}_Resume.pdf`,
          target_role: targetRole,
          parsed_json,
          template_config: {
            themeColor: "indigo",
            fontFamily: "Inter",
            sectionOrder: ["summary", "skills", "experience", "education", "projects"]
          }
        })
      });
      router.push(`/editor?resumeId=${created.id}`);
    } catch (e) {
      console.warn("Resume creation failed.", e);
      setFormError("Resume creation failed. Please confirm the backend server is running.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell>
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Step progress bar header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-6">
          <div className="space-y-1">
            <h1 className="font-['Outfit'] font-black text-2xl text-white">AI Resume Wizard</h1>
            <p className="text-xs text-slate-400">Fill in details. Our AI will automatically rewrite content with action metrics.</p>
          </div>
          
          <div className="flex items-center gap-3 text-xs font-bold font-mono">
            <span className={step >= 1 ? "text-primary" : "text-slate-600"}>01</span>
            <span className="text-slate-700">&bull;</span>
            <span className={step >= 2 ? "text-primary" : "text-slate-600"}>02</span>
            <span className="text-slate-700">&bull;</span>
            <span className={step >= 3 ? "text-primary" : "text-slate-600"}>03</span>
          </div>
        </div>

        {formError && (
          <div className="p-4 rounded-xl bg-accent-rose/10 border border-accent-rose/20 text-accent-rose text-xs font-semibold">
            {formError}
          </div>
        )}

        {/* STEP 1: PERSONAL & CORE CONTACT (Step 1) */}
        {step === 1 && (
          <div className="glass-card p-8 rounded-2xl border border-white/10 space-y-6">
            <h3 className="font-['Outfit'] font-bold text-lg text-white flex items-center gap-2">
              <User className="h-5 w-5 text-primary" /> Personal Credentials
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400">FULL NAME</label>
                  <input
                    type="text"
                    placeholder="e.g. Ayesha Khan"
                    value={personal.name}
                  onChange={(e) => setPersonal({ ...personal, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-white/5 focus:border-primary/50 outline-none text-sm text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400">TARGET ROLE</label>
                  <input
                    type="text"
                    placeholder="e.g. Frontend Developer"
                    value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-white/5 focus:border-primary/50 outline-none text-sm text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400">EMAIL ADDRESS</label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={personal.email}
                  onChange={(e) => setPersonal({ ...personal, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-white/5 focus:border-primary/50 outline-none text-sm text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400">PHONE NUMBER</label>
                  <input
                    type="text"
                    placeholder="+92..."
                    value={personal.phone}
                  onChange={(e) => setPersonal({ ...personal, phone: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-white/5 focus:border-primary/50 outline-none text-sm text-white"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400">POSTAL ADDRESS</label>
              <input
                type="text"
                placeholder="City, Country"
                value={personal.address}
                onChange={(e) => setPersonal({ ...personal, address: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-white/5 focus:border-primary/50 outline-none text-sm text-white"
              />
            </div>

            <div className="flex justify-end pt-4">
              <button
                onClick={() => setStep(2)}
                className="px-6 py-3 bg-primary hover:bg-primary-hover text-white text-sm font-bold rounded-xl transition-all flex items-center gap-1.5"
              >
                Continue <ArrowRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: PROFESSIONAL RECORD EXPERIENCE (Step 2) */}
        {step === 2 && (
          <div className="glass-card p-8 rounded-2xl border border-white/10 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-['Outfit'] font-bold text-lg text-white flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-primary" /> Professional Experience
              </h3>
              <button
                onClick={addExperience}
                className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
              >
                <Plus className="h-3.5 w-3.5" /> Add Experience
              </button>
            </div>

            <div className="space-y-6">
              {experiences.map((exp, idx) => (
                <div key={idx} className="p-5 rounded-xl bg-slate-950/40 border border-white/5 space-y-4 relative">
                  {experiences.length > 1 && (
                    <button
                      onClick={() => removeExperience(idx)}
                      className="absolute top-4 right-4 text-slate-500 hover:text-accent-rose transition-colors"
                    >
                      <Trash className="h-4 w-4" />
                    </button>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400">JOB TITLE</label>
                      <input
                        type="text"
                        value={exp.role}
                        onChange={(e) => handleExpChange(idx, "role", e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-white/5 text-xs text-white"
                        placeholder="e.g. Frontend Engineer"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400">COMPANY NAME</label>
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) => handleExpChange(idx, "company", e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-white/5 text-xs text-white"
                        placeholder="e.g. Stripe"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400">DURATION</label>
                      <input
                        type="text"
                        value={exp.duration}
                        onChange={(e) => handleExpChange(idx, "duration", e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-white/5 text-xs text-white"
                        placeholder="e.g. Jan 2024 - Present"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 flex items-center justify-between">
                      <span>RESPONSIBILITIES / ACHIEVEMENTS</span>
                      <span className="text-[8px] text-primary italic font-bold">AI Optimization Active</span>
                    </label>
                    <textarea
                      rows={3}
                      value={exp.description}
                      onChange={(e) => handleExpChange(idx, "description", e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-white/5 text-xs text-white outline-none"
                      placeholder="List core achievements. AI will automatically transform passive duties to active high-ATS metrics."
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between pt-4 border-t border-white/5">
              <button
                onClick={() => setStep(1)}
                className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-sm font-semibold transition-colors flex items-center gap-1.5"
              >
                <ArrowLeft className="h-4.5 w-4.5" /> Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="px-6 py-3 bg-primary hover:bg-primary-hover text-white text-sm font-bold rounded-xl transition-all flex items-center gap-1.5"
              >
                Continue <ArrowRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: CREDENTIALS, EDUCATION, SKILLS (Step 3) */}
        {step === 3 && (
          <div className="glass-card p-8 rounded-2xl border border-white/10 space-y-6">
            <h3 className="font-['Outfit'] font-bold text-lg text-white flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" /> Credentials & Technical Skills
            </h3>

            {/* Dynamic Skills tagging box */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-400">SKILLS MATRIX</label>
              
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add skill tag (e.g., Kubernetes)"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                  className="flex-1 px-4 py-3 rounded-xl bg-slate-950/80 border border-white/5 text-sm text-white"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="px-4 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl text-xs transition-colors"
                >
                  Add Tag
                </button>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                {skills.map((sk) => (
                  <span
                    key={sk}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-950 border border-white/5 text-xs text-slate-200"
                  >
                    {sk}
                    <button
                      type="button"
                      onClick={() => removeSkill(sk)}
                      className="text-slate-500 hover:text-accent-rose text-[9px] font-bold"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Core Project details */}
            <div className="space-y-4 pt-4 border-t border-white/5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-400">FEATURED PROJECTS</label>
                <button
                  onClick={addProject}
                  className="text-[10px] font-bold text-primary hover:underline flex items-center gap-0.5"
                >
                  <Plus className="h-3 w-3" /> Add Project
                </button>
              </div>

              {projects.map((proj, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-950/40 border border-white/5 space-y-3 relative">
                  {projects.length > 1 && (
                    <button
                      onClick={() => removeProject(idx)}
                      className="absolute top-3 right-3 text-slate-500 hover:text-accent-rose"
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </button>
                  )}

                  <input
                    type="text"
                    placeholder="Project Title"
                    value={proj.title}
                    onChange={(e) => handleProjectChange(idx, "title", e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-white/5 text-xs text-white font-bold"
                  />
                  <textarea
                    rows={2}
                    placeholder="Project details, tools utilized, and optimization metrics."
                    value={proj.description}
                    onChange={(e) => handleProjectChange(idx, "description", e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-white/5 text-xs text-white"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-4 pt-4 border-t border-white/5">
              <label className="text-xs font-bold text-slate-400">EDUCATION</label>
              {education.map((edu, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Degree / Program"
                    value={edu.degree}
                    onChange={(e) => handleEducationChange(idx, "degree", e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-white/5 text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="Institute"
                    value={edu.school}
                    onChange={(e) => handleEducationChange(idx, "school", e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-white/5 text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="Year"
                    value={edu.year}
                    onChange={(e) => handleEducationChange(idx, "year", e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-white/5 text-xs text-white"
                  />
                </div>
              ))}
            </div>

            {/* Submit block */}
            <div className="flex justify-between pt-6 border-t border-white/5">
              <button
                onClick={() => setStep(2)}
                className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-sm font-semibold transition-colors flex items-center gap-1.5"
              >
                <ArrowLeft className="h-4.5 w-4.5" /> Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="px-7 py-3 rounded-xl bg-neon-gradient text-white text-sm font-bold shadow-xl shadow-purple-500/10 hover:opacity-90 transition-opacity flex items-center gap-1.5"
              >
                {submitting ? "Writing Portfolio..." : "Draft with Career AI"}
                <Sparkles className="h-4.5 w-4.5 animate-pulse" />
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
