"use client";

import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import DashboardShell from "../../components/DashboardShell";
import { 
  Sparkles, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  Tag, 
  CheckCircle, 
  ShieldAlert,
  Loader,
  Save
} from "lucide-react";

export default function SettingsPage() {
  const { user, updateProfile } = useAuth();
  
  const [firstName, setFirstName] = useState(user?.profile?.first_name || "Alex");
  const [lastName, setLastName] = useState(user?.profile?.last_name || "Wright");
  const [phone, setPhone] = useState(user?.profile?.phone || "+1 (555) 019-2831");
  const [address, setAddress] = useState(user?.profile?.address || "San Francisco, CA");
  const [targetRole, setTargetRole] = useState(user?.profile?.target_role || "Lead Full-Stack Engineer");
  const [skills, setSkills] = useState(user?.profile?.skills?.join(", ") || "React, Python, TypeScript, FastAPI");
  
  const [updating, setUpdating] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    setSuccess(false);
    
    // Simulate API update call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const parsedSkills = skills
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);

    await updateProfile({
      first_name: firstName,
      last_name: lastName,
      phone,
      address,
      target_role: targetRole,
      skills: parsedSkills
    });

    setUpdating(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <DashboardShell>
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Title Block */}
        <div>
          <h1 className="font-['Outfit'] font-black text-3xl text-white">Profile Configurations</h1>
          <p className="text-slate-400 text-sm">
            Configure system parameters, target industry segments, and active skill keywords mapped by RAG.
          </p>
        </div>

        {/* Update Notification */}
        {success && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center gap-2 animate-bounce">
            <CheckCircle className="h-4 w-4 shrink-0" /> Settings persisted successfully.
          </div>
        )}

        {/* Configurations Card */}
        <div className="p-8 rounded-2xl glass-card border border-white/5">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Name Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-primary" /> First Name
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-medium"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-primary" /> Last Name
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-medium"
                />
              </div>
            </div>

            {/* Email (Read-only) */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-500" /> Account Email (Private)
              </label>
              <input
                type="email"
                disabled
                value={user?.email || "candidate@resumeai.io"}
                className="w-full px-4 py-2.5 bg-slate-950 border border-white/5 rounded-xl text-xs text-slate-500 cursor-not-allowed font-medium font-mono"
              />
              <p className="text-[10px] text-slate-500">Security: Contact your system administrator to change authentication emails.</p>
            </div>

            {/* Phone & Address Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-primary" /> Contact Phone
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-medium"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-primary" /> Location / Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-medium"
                />
              </div>
            </div>

            {/* Target Role */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5 text-primary" /> Target Career Role
              </label>
              <input
                type="text"
                required
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-medium"
              />
              <p className="text-[10px] text-slate-500">Matches: The orchestrator uses this title to auto-detect context similarities.</p>
            </div>

            {/* Skills Pool */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5 text-primary" /> Skills (Comma Separated)
              </label>
              <textarea
                rows={3}
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-medium resize-none"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {skills.split(",").map(s => s.trim()).filter(Boolean).map((s, idx) => (
                  <span key={idx} className="text-[10px] bg-primary/10 border border-primary/20 text-primary px-2 py-0.5 rounded-md font-bold">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-6 border-t border-white/5 flex justify-end">
              <button
                type="submit"
                disabled={updating}
                className="px-6 py-3 rounded-xl bg-neon-gradient hover:opacity-90 text-xs font-bold text-white shadow-xl shadow-purple-500/10 flex items-center gap-2"
              >
                {updating ? (
                  <>
                    <Loader className="h-4 w-4 animate-spin" /> Saving Configurations...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" /> Save Configurations
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardShell>
  );
}
