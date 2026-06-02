"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../context/AuthContext";
import { Sparkles, ArrowRight, ShieldCheck, Mail, Lock, UserCheck, AlertTriangle } from "lucide-react";

export default function AuthPage() {
  const router = useRouter();
  const { login, signup, user } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("candidate"); // candidate, recruiter
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // If already logged in, redirect based on role
  React.useEffect(() => {
    if (user) {
      if (user.role === "recruiter") {
        router.push("/recruiter");
      } else if (user.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    if (!email || !password) {
      setErrorMsg("Please fill out all credentials fields.");
      setSubmitting(false);
      return;
    }

    try {
      if (isLogin) {
        const success = await login(email, password);
        if (success) {
          // Redirect will trigger via useEffect hook
        } else {
          setErrorMsg("Incorrect email or password combination.");
        }
      } else {
        const success = await signup(email, password, role);
        if (success) {
          // Log in automatically after registration
          await login(email, password);
        } else {
          setErrorMsg("Registration failed. Email might already exist.");
        }
      }
    } catch (err) {
      setErrorMsg("Connection error. Please start the backend server and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative z-10">
      
      {/* Decorative blurred background highlights */}
      <div className="absolute top-[20%] left-[30%] h-64 w-64 rounded-full bg-indigo-500/10 blur-[80px]" />
      <div className="absolute bottom-[20%] right-[30%] h-64 w-64 rounded-full bg-purple-500/10 blur-[80px]" />

      <div className="w-full max-w-md glass-card rounded-2xl p-8 border border-white/10 shadow-2xl relative overflow-hidden">
        
        {/* Neon top accent glow bar */}
        <div className="absolute top-0 left-0 w-full h-[3px] bg-neon-gradient" />

        <div className="text-center space-y-3 pb-8">
          <Link href="/" className="inline-flex items-center gap-1.5 justify-center">
            <div className="h-7 w-7 rounded-lg bg-neon-gradient flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="font-['Outfit'] font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              RESUME.AI
            </span>
          </Link>
          <h2 className="font-['Outfit'] font-extrabold text-2xl text-white">
            {isLogin ? "Welcome Back Developer" : "Create Developer Account"}
          </h2>
          <p className="text-slate-400 text-xs font-normal">
            {isLogin ? "Access your resume score cards and career chat bot." : "Register to optimize resume keywords and match jobs."}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-3 rounded-xl bg-accent-rose/10 border border-accent-rose/20 flex items-center gap-2.5 text-xs text-accent-rose">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email input field */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400">EMAIL ADDRESS</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Mail className="h-4 w-4" />
              </div>
              <input
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950/80 border border-white/5 focus:border-primary/50 outline-none text-sm text-white placeholder-slate-500 transition-all font-medium"
                required
              />
            </div>
          </div>

          {/* Password input field */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-400">PASSWORD</label>
              {isLogin && (
                <a href="#" className="text-[10px] text-primary font-bold hover:underline">
                  Forgot Password?
                </a>
              )}
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Lock className="h-4 w-4" />
              </div>
              <input
                type="password"
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950/80 border border-white/5 focus:border-primary/50 outline-none text-sm text-white placeholder-slate-500 transition-all"
                required
              />
            </div>
          </div>

          {/* Role selector field (only for Signup) */}
          {!isLogin && (
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400">ACCOUNT TYPE</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("candidate")}
                  className={`py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                    role === "candidate"
                      ? "bg-primary/10 border-primary text-primary shadow-sm"
                      : "bg-slate-950/50 border-white/5 text-slate-400 hover:text-white"
                  }`}
                >
                  <UserCheck className="h-3.5 w-3.5" /> Candidate
                </button>
                <button
                  type="button"
                  onClick={() => setRole("recruiter")}
                  className={`py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                    role === "recruiter"
                      ? "bg-primary/10 border-primary text-primary shadow-sm"
                      : "bg-slate-950/50 border-white/5 text-slate-400 hover:text-white"
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" /> Recruiter
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-neon-gradient text-white text-sm font-bold shadow-lg shadow-purple-500/10 hover:opacity-90 transition-all flex items-center justify-center gap-1.5"
          >
            {submitting ? "Signing in..." : isLogin ? "Access Portal" : "Register Account"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Dynamic alternate text */}
        <div className="pt-6 mt-6 border-t border-white/5 text-center text-xs text-slate-400">
          <span>{isLogin ? "Don't have a login yet? " : "Already have a key? "}</span>
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-primary font-bold hover:underline outline-none"
          >
            {isLogin ? "Register Account" : "Access Login"}
          </button>
        </div>
      </div>
    </div>
  );
}
