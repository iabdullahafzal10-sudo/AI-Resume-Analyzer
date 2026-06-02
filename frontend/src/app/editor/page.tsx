"use client";

import React, { Suspense, useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ApiError, useAuth } from "../context/AuthContext";
import DashboardShell from "../../components/DashboardShell";
import { 
  Sparkles, 
  Download, 
  CloudLightning, 
  Palette, 
  Layout, 
  ChevronDown, 
  ChevronUp, 
  Plus, 
  Trash,
  CheckCircle,
  RefreshCw,
  AlertTriangle
} from "lucide-react";

interface Contact {
  email: string;
  phone: string;
  address: string;
}

interface ExpItem {
  role: string;
  company: string;
  duration: string;
  description: string;
}

interface ProjItem {
  title: string;
  description: string;
}

interface EduItem {
  degree: string;
  school: string;
  year: string;
}

interface ParsedJson {
  name: string;
  contact: Contact;
  skills: string[];
  experience: ExpItem[];
  education: EduItem[];
  projects: ProjItem[];
}

export default function LiveResumeEditorPage() {
  return (
    <Suspense
      fallback={
        <DashboardShell>
          <div className="h-[60vh] flex items-center justify-center">
            <RefreshCw className="h-10 w-10 text-primary animate-spin" />
          </div>
        </DashboardShell>
      }
    >
      <LiveResumeEditor />
    </Suspense>
  );
}

function LiveResumeEditor() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resumeId = searchParams.get("resumeId");
  const { apiCall } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState("Saved to PostgreSQL");
  const [loadError, setLoadError] = useState("");
  const [resumeProcessing, setResumeProcessing] = useState(false);
  
  // Theme state settings
  const [themeColor, setThemeColor] = useState("indigo"); // indigo, emerald, violet, amber, rose
  const [fontFamily, setFontFamily] = useState("Inter"); // Inter, Outfit, serif
  const [lineSpacing, setLineSpacing] = useState("normal"); // tight, normal, loose
  
  // Core resume dataset
  const [resumeTitle, setResumeTitle] = useState("Untitled_Resume.pdf");
  const [targetRole, setTargetRole] = useState("");
  const [sections, setSections] = useState<ParsedJson>({
    name: "",
    contact: {
      email: "",
      phone: "",
      address: ""
    },
    skills: [],
    experience: [],
    projects: [],
    education: []
  });

  const [sectionOrder, setSectionOrder] = useState<string[]>([
    "summary", "skills", "experience", "education", "projects"
  ]);

  // Load resume on startup
  useEffect(() => {
    const fetchResumeData = async () => {
      if (!resumeId) {
        setLoadError("No resume selected. Upload or build a resume first.");
        setLoading(false);
        return;
      }
      
      try {
        const data = await apiCall(`/api/resumes/${resumeId}`);
        if (data) {
          setResumeTitle(data.title);
          setTargetRole(data.target_role || "");
          if (data.parsed_json && Object.keys(data.parsed_json).length > 0) {
            setSections(normalizeParsedJson(data.parsed_json));
          }
          if (data.template_config && data.template_config.themeColor) {
            setThemeColor(data.template_config.themeColor);
          }
        }
      } catch (e) {
        console.warn("Could not retrieve resume.", e);
        if (e instanceof ApiError && e.status === 409) {
          setResumeProcessing(true);
          setLoadError("Resume parsing is still in progress. Wait a moment, then retry.");
        } else {
          setLoadError(e instanceof Error ? e.message : "Could not load this resume. Confirm the backend is running and the resume belongs to this account.");
        }
      } finally {
        setLoading(false);
      }
    };
    
    fetchResumeData();
  }, [resumeId]);

  // Auto-save triggers
  const triggerAutoSave = async (updatedSections: ParsedJson) => {
    setSaving(true);
    setSaveStatus("Syncing...");
    
    try {
      if (resumeId) {
        await apiCall(`/api/resumes/${resumeId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: resumeTitle,
            target_role: targetRole,
            parsed_json: updatedSections,
            template_config: { themeColor, fontFamily, sectionOrder }
          })
        });
      }
      setSaveStatus("Saved to PostgreSQL");
    } catch (e) {
      setSaveStatus("Save failed");
    } finally {
      setSaving(false);
    }
  };

  // Debounced auto-save handler simulation
  const handleSectionChange = (field: keyof ParsedJson, value: any) => {
    const copy = { ...sections, [field]: value };
    setSections(copy);
    triggerAutoSave(copy);
  };

  const handleContactChange = (field: keyof Contact, value: string) => {
    const copy = {
      ...sections,
      contact: {
        ...sections.contact,
        [field]: value
      }
    };
    setSections(copy);
    triggerAutoSave(copy);
  };

  // Section Reordering simulation
  const moveSection = (index: number, direction: "up" | "down") => {
    const newOrder = [...sectionOrder];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    
    if (targetIdx >= 0 && targetIdx < newOrder.length) {
      const temp = newOrder[index];
      newOrder[index] = newOrder[targetIdx];
      newOrder[targetIdx] = temp;
      setSectionOrder(newOrder);
      triggerAutoSave(sections);
    }
  };

  // Trigger PDF print window
  const exportToPDF = () => {
    window.print();
  };

  // Dynamic Theme Styling mappings
  const themeMap: Record<string, { bg: string, text: string, border: string }> = {
    indigo: { bg: "bg-indigo-600", text: "text-indigo-600", border: "border-indigo-600" },
    emerald: { bg: "bg-emerald-600", text: "text-emerald-600", border: "border-emerald-600" },
    violet: { bg: "bg-violet-600", text: "text-violet-600", border: "border-violet-600" },
    amber: { bg: "bg-amber-500", text: "text-amber-500", border: "border-amber-500" },
    rose: { bg: "bg-rose-500", text: "text-rose-500", border: "border-rose-500" }
  };

  const activeTheme = themeMap[themeColor] || themeMap.indigo;

  if (loading) {
    return (
      <DashboardShell>
        <div className="h-[60vh] flex items-center justify-center">
          <RefreshCw className="h-10 w-10 text-primary animate-spin" />
        </div>
      </DashboardShell>
    );
  }

  if (loadError) {
    return (
      <DashboardShell>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="max-w-md p-6 rounded-2xl glass-card border border-accent-rose/20 text-center space-y-4">
            <AlertTriangle className="h-10 w-10 text-accent-rose mx-auto" />
            <h1 className="font-['Outfit'] font-bold text-xl text-white">{resumeProcessing ? "Resume processing" : "Resume unavailable"}</h1>
            <p className="text-sm text-slate-400">{loadError}</p>
            <div className="flex items-center justify-center gap-3">
              {resumeProcessing && (
                <button
                  onClick={() => window.location.reload()}
                  className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold"
                >
                  Retry
                </button>
              )}
              <button
                onClick={() => router.push("/dashboard")}
                className="px-5 py-2.5 rounded-xl bg-white/5 text-white text-xs font-bold border border-white/5"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell>
      <div className="space-y-6 no-print">
        {/* Editor Command Dashboard Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
          <div className="space-y-1">
            <h1 className="font-['Outfit'] font-black text-2xl text-white">Canva Resume Studio</h1>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
              <span className={`h-2 w-2 rounded-full ${saving ? "bg-accent-amber animate-ping" : "bg-emerald-400"}`} />
              <span>{saveStatus}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick direct route to improver */}
            <button
              onClick={() => router.push(`/improver?resumeId=${resumeId || 1}`)}
              className="px-4 py-2 rounded-xl bg-primary/10 border border-primary/20 text-primary font-bold text-xs hover:bg-primary/20 transition-all flex items-center gap-1.5"
            >
              Optimize with AI <Sparkles className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={exportToPDF}
              className="px-4 py-2 rounded-xl bg-neon-gradient text-white font-bold text-xs shadow-lg shadow-purple-500/10 flex items-center gap-1.5"
            >
              Export PDF <Download className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Dynamic Split Editors Panels */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: EDITOR CONTROLLER SIDEBAR (5 spans) */}
          <div className="xl:col-span-5 space-y-6 max-h-[80vh] overflow-y-auto pr-1">
            
            {/* PANEL 1: FORMAT & THEME OPTIONS */}
            <div className="p-5 rounded-2xl glass-card border border-white/5 space-y-4">
              <h3 className="font-['Outfit'] font-bold text-sm text-white flex items-center gap-2">
                <Palette className="h-4.5 w-4.5 text-primary" /> Visual Theme Settings
              </h3>
              
              <div className="space-y-3.5">
                {/* Theme colors row */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-2">PRIMARY FOCUS COLOR</label>
                  <div className="flex gap-3">
                    {Object.keys(themeMap).map((color) => (
                      <button
                        key={color}
                        onClick={() => setThemeColor(color)}
                        className={`h-7 w-7 rounded-full transition-all border-2 ${
                          themeColor === color ? "border-white scale-110 shadow-lg" : "border-transparent"
                        } ${themeMap[color].bg}`}
                      />
                    ))}
                  </div>
                </div>

                {/* Spacing details */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400">FONT FAMILY</label>
                    <select
                      value={fontFamily}
                      onChange={(e) => setFontFamily(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-white/5 text-xs text-white"
                    >
                      <option value="Inter">Inter (Sleek)</option>
                      <option value="Outfit">Outfit (Futuristic)</option>
                      <option value="serif">Merriweather (Corporate)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400">LINE HEIGHT</label>
                    <select
                      value={lineSpacing}
                      onChange={(e) => setLineSpacing(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-white/5 text-xs text-white"
                    >
                      <option value="tight">Tight</option>
                      <option value="normal">Normal</option>
                      <option value="loose">Spacious</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* PANEL 2: EDIT CONTENT SECTIONS */}
            <div className="p-5 rounded-2xl glass-card border border-white/5 space-y-5">
              <h3 className="font-['Outfit'] font-bold text-sm text-white flex items-center gap-2">
                <Layout className="h-4.5 w-4.5 text-primary" /> Edit Resume Sections
              </h3>

              <div className="space-y-4">
                {/* Personal Input field */}
                <div className="space-y-2 p-3.5 rounded-xl bg-slate-950/40 border border-white/5">
                  <span className="text-xs font-bold text-white block pb-2 border-b border-white/5">Personal Info</span>
                  <div className="space-y-2 pt-2">
                    <input
                      type="text"
                      value={sections.name}
                      onChange={(e) => handleSectionChange("name", e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-white/5 text-xs text-white"
                      placeholder="Full Name"
                    />
                    <input
                      type="text"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-white/5 text-xs text-white"
                      placeholder="Target Role"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={sections.contact.email}
                        onChange={(e) => handleContactChange("email", e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-white/5 text-xs text-white"
                        placeholder="Email"
                      />
                      <input
                        type="text"
                        value={sections.contact.phone}
                        onChange={(e) => handleContactChange("phone", e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-white/5 text-xs text-white"
                        placeholder="Phone"
                      />
                    </div>
                  </div>
                </div>

                {/* Section Reordering controller block */}
                <div className="space-y-2 p-3.5 rounded-xl bg-slate-950/40 border border-white/5">
                  <span className="text-xs font-bold text-white block pb-2 border-b border-white/5">Section Layout Order</span>
                  <div className="space-y-1.5 pt-2">
                    {sectionOrder.map((section, idx) => (
                      <div key={section} className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-white/5 text-xs">
                        <span className="font-semibold text-slate-300 capitalize">{section}</span>
                        <div className="flex gap-1">
                          <button
                            disabled={idx === 0}
                            onClick={() => moveSection(idx, "up")}
                            className="p-1 text-slate-500 hover:text-white disabled:opacity-30"
                          >
                            <ChevronUp className="h-4.5 w-4.5" />
                          </button>
                          <button
                            disabled={idx === sectionOrder.length - 1}
                            onClick={() => moveSection(idx, "down")}
                            className="p-1 text-slate-500 hover:text-white disabled:opacity-30"
                          >
                            <ChevronDown className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: A4 LIVE VISUAL PREVIEW CANVAS (7 spans) */}
          <div className="xl:col-span-7 flex justify-center sticky top-24">
            
            {/* Standard pixel-perfect scalable A4 canvas */}
            <div 
              id="resume-a4-print-viewport"
              className={`print-area w-full max-w-[210mm] min-h-[297mm] bg-white text-slate-800 p-[20mm] shadow-2xl rounded-xl border border-slate-200 transition-all font-sans`}
              style={{
                fontFamily: fontFamily === "Inter" ? "'Inter', sans-serif" : fontFamily === "Outfit" ? "'Outfit', sans-serif" : "Georgia, serif",
                lineHeight: lineSpacing === "tight" ? "1.25" : lineSpacing === "loose" ? "1.65" : "1.45"
              }}
            >
              
              {/* Profile header visual block */}
              <div className="text-center pb-6 border-b-2 border-slate-200 space-y-1.5">
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight font-['Outfit']">{sections.name}</h2>
                <div className={`text-sm font-bold tracking-wider uppercase ${activeTheme.text}`}>{targetRole}</div>
                
                <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-1 font-medium">
                  {sections.contact.email && <span>{sections.contact.email}</span>}
                  {sections.contact.phone && <span>&bull;</span>}
                  {sections.contact.phone && <span>{sections.contact.phone}</span>}
                  {sections.contact.address && <span>&bull;</span>}
                  {sections.contact.address && <span>{sections.contact.address}</span>}
                </div>
              </div>

              {/* Dynamic Section Ordering rendering */}
              <div className="space-y-6 pt-6">
                {sectionOrder.map((sectionName) => {
                  
                  if (sectionName === "skills" && sections.skills && sections.skills.length > 0) {
                    return (
                      <div key="skills" className="space-y-2.5">
                        <h3 className={`text-sm font-extrabold tracking-widest uppercase border-b pb-1 ${activeTheme.text} ${activeTheme.border}`}>
                          Technical Skills
                        </h3>
                        <div className="flex flex-wrap gap-2 text-xs text-slate-700 font-medium">
                          {sections.skills.map((sk) => (
                            <span key={sk} className="px-2.5 py-1 rounded bg-slate-100 border border-slate-200">
                              {sk}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (sectionName === "experience" && sections.experience && sections.experience.length > 0) {
                    return (
                      <div key="experience" className="space-y-3.5">
                        <h3 className={`text-sm font-extrabold tracking-widest uppercase border-b pb-1 ${activeTheme.text} ${activeTheme.border}`}>
                          Professional Experience
                        </h3>
                        <div className="space-y-4">
                          {sections.experience.map((exp, idx) => (
                            <div key={idx} className="space-y-1 text-xs">
                              <div className="flex items-center justify-between text-slate-900 font-bold text-sm">
                                <span>{exp.role}</span>
                                <span className="text-slate-500 font-normal font-mono">{exp.duration}</span>
                              </div>
                              <div className={`font-semibold ${activeTheme.text}`}>{exp.company}</div>
                              <p className="text-slate-600 text-justify leading-relaxed pt-1 whitespace-pre-line">{exp.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (sectionName === "projects" && sections.projects && sections.projects.length > 0) {
                    return (
                      <div key="projects" className="space-y-3.5">
                        <h3 className={`text-sm font-extrabold tracking-widest uppercase border-b pb-1 ${activeTheme.text} ${activeTheme.border}`}>
                          Featured Projects
                        </h3>
                        <div className="space-y-3">
                          {sections.projects.map((proj, idx) => (
                            <div key={idx} className="space-y-1 text-xs">
                              <div className="text-slate-900 font-bold text-sm">{proj.title}</div>
                              <p className="text-slate-600 leading-relaxed whitespace-pre-line">{proj.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (sectionName === "education" && sections.education && sections.education.length > 0) {
                    return (
                      <div key="education" className="space-y-3">
                        <h3 className={`text-sm font-extrabold tracking-widest uppercase border-b pb-1 ${activeTheme.text} ${activeTheme.border}`}>
                          Education
                        </h3>
                        <div className="space-y-2">
                          {sections.education.map((edu, idx) => (
                            <div key={idx} className="flex items-start justify-between text-xs">
                              <div>
                                <div className="text-slate-900 font-bold">{edu.degree}</div>
                                <div className="text-slate-500 font-medium">{edu.school}</div>
                              </div>
                              <span className="text-slate-400 font-mono">{edu.year}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  return null;
                })}
              </div>

            </div>
          </div>

        </div>
      </div>
    </DashboardShell>
  );
}

function normalizeParsedJson(data: Partial<ParsedJson>): ParsedJson {
  return {
    name: data.name || "",
    contact: {
      email: data.contact?.email || "",
      phone: data.contact?.phone || "",
      address: data.contact?.address || ""
    },
    skills: Array.isArray(data.skills) ? data.skills : [],
    experience: Array.isArray(data.experience) ? data.experience : [],
    education: Array.isArray(data.education) ? data.education : [],
    projects: Array.isArray(data.projects) ? data.projects : []
  };
}
