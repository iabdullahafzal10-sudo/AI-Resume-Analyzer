"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { 
  Sparkles, 
  Cpu, 
  TrendingUp, 
  FileText, 
  MessageSquare, 
  Briefcase, 
  CheckCircle, 
  ArrowRight, 
  Shield, 
  Zap,
  Star
} from "lucide-react";

export default function LandingPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="min-h-screen relative z-10">
      {/* Sleek Navigation Bar */}
      <header className="sticky top-0 z-50 w-full glass-card border-b border-white/5 py-4 px-6 md:px-12 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-xl bg-neon-gradient flex items-center justify-center shadow-lg shadow-primary/20">
            <Sparkles className="h-5 w-5 text-white animate-pulse" />
          </div>
          <span className="font-['Outfit'] font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-indigo-300">
            RESUME.AI
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
          <a href="#features" className="hover:text-primary transition-colors">Features</a>
          <a href="#templates" className="hover:text-primary transition-colors">Templates</a>
          <a href="#pricing" className="hover:text-primary transition-colors">Pricing</a>
          <a href="#faq" className="hover:text-primary transition-colors">FAQ</a>
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/auth" className="text-sm font-medium hover:text-white transition-colors">
            Sign In
          </Link>
          <Link href="/auth" className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-sm font-semibold transition-all shadow-lg shadow-primary/20 hover:shadow-primary/40 flex items-center gap-1.5 hover:gap-2.5">
            Get Started <ArrowRight className="h-4 w-4 transition-all" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-20 pb-24 px-6 md:px-12 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
        <motion.div 
          className="lg:col-span-7 space-y-8"
          initial={{ x: -40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-card border-white/5 text-xs font-semibold text-primary">
            <Zap className="h-3.5 w-3.5 text-accent-amber animate-bounce" /> Next-Gen AI Resume Platform v2.0
          </div>
          <h1 className="font-['Outfit'] font-black text-5xl md:text-6xl lg:text-7xl leading-[1.08] tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-400">
            Get Hired at FAANG with <span className="bg-clip-text text-transparent bg-neon-gradient">Advanced AI</span>
          </h1>
          <p className="text-slate-300 text-lg md:text-xl font-normal leading-relaxed max-w-xl">
            Combine Canva-style editing, real-time multi-dimensional ATS scoring, a ChatGPT-style RAG coaching chatbot, and automated resume rewrites to beat scanning algorithms.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/auth" className="px-8 py-4 rounded-xl bg-neon-gradient hover:opacity-90 font-bold text-white text-base text-center transition-all shadow-xl shadow-purple-500/20 flex items-center justify-center gap-2">
              Optimize My Resume <Sparkles className="h-5 w-5" />
            </Link>
            <a href="#features" className="px-8 py-4 rounded-xl glass-card text-center text-slate-300 hover:text-white font-semibold text-base transition-colors flex items-center justify-center gap-1">
              Explore Features
            </a>
          </div>
          {/* Active Statistics */}
          <div className="pt-8 border-t border-white/5 grid grid-cols-3 gap-6">
            <div>
              <div className="font-['Outfit'] text-3xl font-extrabold text-white">98.2%</div>
              <div className="text-xs text-slate-400 font-medium">ATS Match Success</div>
            </div>
            <div>
              <div className="font-['Outfit'] text-3xl font-extrabold text-white">3.4x</div>
              <div className="text-xs text-slate-400 font-medium">Interview Rate Rise</div>
            </div>
            <div>
              <div className="font-['Outfit'] text-3xl font-extrabold text-white">20k+</div>
              <div className="text-xs text-slate-400 font-medium">Careers Accelerated</div>
            </div>
          </div>
        </motion.div>

        {/* Hero Interactive App Mockup Overlay */}
        <motion.div 
          className="lg:col-span-5 relative"
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="relative glass-card border-white/10 rounded-2xl p-4 overflow-hidden neon-border-glow">
            {/* Window header buttons */}
            <div className="flex items-center justify-between pb-4 border-b border-white/5">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-accent-rose"></div>
                <div className="h-3 w-3 rounded-full bg-accent-amber"></div>
                <div className="h-3 w-3 rounded-full bg-accent-cyan"></div>
              </div>
              <div className="text-[10px] text-slate-400 font-mono">resume-scoring-panel.js</div>
            </div>
            
            {/* Visual representation of resume checker */}
            <div className="pt-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-400">ATS SCAN SCORE</div>
                  <div className="font-['Outfit'] text-4xl font-extrabold text-accent-cyan">87 <span className="text-sm text-slate-400">/100</span></div>
                </div>
                <div className="px-3 py-1 rounded bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20">
                  Ready to Apply
                </div>
              </div>

              {/* Glowing progress slider bar */}
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-accent-cyan h-full rounded-full w-[87%]" />
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Found 14 skills: React, Next.js, Python, spaCy...</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Readability Ease score: Flesch Professional</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <CheckCircle className="h-4 w-4 text-accent-amber shrink-0 animate-pulse" />
                  <span>Suggested changes: Strengthen 3 Experience bullet verbs</span>
                </div>
              </div>

              {/* ChatGPT preview popup */}
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] text-primary font-bold">
                  <Cpu className="h-3.5 w-3.5" /> AI CAREER COACH
                </div>
                <div className="text-xs italic text-slate-300">
                  "I rewrote your bullet 'Worked on database scale' to: 'Architected high-throughput PostgreSQL microservices, reducing query response latencies by 35%'."
                </div>
              </div>
            </div>
          </div>
          
          {/* Floating dynamic backdrop decorations */}
          <div className="absolute top-[-30px] right-[-20px] h-20 w-20 rounded-full bg-accent-violet opacity-30 blur-xl animate-float"></div>
          <div className="absolute bottom-[-30px] left-[-20px] h-20 w-20 rounded-full bg-accent-cyan opacity-30 blur-xl animate-float" style={{ animationDelay: "2s" }}></div>
        </motion.div>
      </section>

      {/* Feature Grid Section */}
      <section id="features" className="py-24 px-6 md:px-12 max-w-7xl mx-auto border-t border-white/5">
        <div className="text-center space-y-4 pb-16">
          <h2 className="font-['Outfit'] font-extrabold text-4xl md:text-5xl text-white">
            Designed to Beat High-Volume Recruiter Filters
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Our comprehensive feature set gives job seekers and recruiting agencies a massive operational advantage.
          </p>
        </div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {/* Feature 1 */}
          <motion.div className="p-8 rounded-2xl glass-card space-y-4" variants={itemVariants}>
            <div className="h-12 w-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Cpu className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-['Outfit'] font-bold text-xl text-white">Enterprise AI Orchestrator</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Our intent classification system identifies queries dynamically to route resume builders, cover letters, or career chat actions perfectly.
            </p>
          </motion.div>

          {/* Feature 2 */}
          <motion.div className="p-8 rounded-2xl glass-card space-y-4" variants={itemVariants}>
            <div className="h-12 w-12 rounded-xl bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-accent-cyan" />
            </div>
            <h3 className="font-['Outfit'] font-bold text-xl text-white">Realistic ATS Auditor</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              No fake percentages. Our engine processes actual lexical TF-IDF matching, active spacy verbs checks, and Flesch reading index audits.
            </p>
          </motion.div>

          {/* Feature 3 */}
          <motion.div className="p-8 rounded-2xl glass-card space-y-4" variants={itemVariants}>
            <div className="h-12 w-12 rounded-xl bg-accent-violet/10 border border-accent-violet/20 flex items-center justify-center">
              <MessageSquare className="h-6 w-6 text-accent-violet" />
            </div>
            <h3 className="font-['Outfit'] font-bold text-xl text-white">Real-time Streaming Chat</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Chat token-by-token with our RAG chatbot. Remembers past contexts, suggests technical questions, and drafts project details.
            </p>
          </motion.div>

          {/* Feature 4 */}
          <motion.div className="p-8 rounded-2xl glass-card space-y-4" variants={itemVariants}>
            <div className="h-12 w-12 rounded-xl bg-accent-rose/10 border border-accent-rose/20 flex items-center justify-center">
              <FileText className="h-6 w-6 text-accent-rose" />
            </div>
            <h3 className="font-['Outfit'] font-bold text-xl text-white">Canva-Quality Editor</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              A dual-pane drag-and-drop workspace where you can change spacing, switch executive layouts, reorder blocks, and print to PDF.
            </p>
          </motion.div>

          {/* Feature 5 */}
          <motion.div className="p-8 rounded-2xl glass-card space-y-4" variants={itemVariants}>
            <div className="h-12 w-12 rounded-xl bg-accent-amber/10 border border-accent-amber/20 flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-accent-amber" />
            </div>
            <h3 className="font-['Outfit'] font-bold text-xl text-white">Split Resume Optimizer</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Inspect before/after versions side-by-side. Watch the ATS score metrics increase and accept optimized descriptions instantly.
            </p>
          </motion.div>

          {/* Feature 6 */}
          <motion.div className="p-8 rounded-2xl glass-card space-y-4" variants={itemVariants}>
            <div className="h-12 w-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Briefcase className="h-6 w-6 text-emerald-400" />
            </div>
            <h3 className="font-['Outfit'] font-bold text-xl text-white">Intelligent Job Matcher</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Upload/paste a job description to map skill gaps matrices, discover missing credentials, and format targeted resumes.
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* Pricing Tiers Section */}
      <section id="pricing" className="py-24 px-6 md:px-12 max-w-7xl mx-auto border-t border-white/5">
        <div className="text-center space-y-4 pb-16">
          <h2 className="font-['Outfit'] font-extrabold text-4xl md:text-5xl text-white">
            Simple, Scale-Friendly Pricing
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Choose a tier tailored to your job hunt pace or candidate tracking demands.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Free Tier */}
          <div className="p-8 rounded-2xl glass-card space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="text-slate-400 font-bold text-xs uppercase tracking-widest">Base Session</div>
              <h3 className="font-['Outfit'] font-extrabold text-3xl text-white">Free</h3>
              <p className="text-xs text-slate-400">Perfect for introductory resume checks.</p>
              <ul className="pt-4 space-y-3 text-sm text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> 1 Parsed Resume Profile</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> Basic ATS Scoring</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> Standard PDF Export</li>
                <li className="flex items-center gap-2 text-slate-500"><CheckCircle className="h-4 w-4 text-slate-600" /> No AI Assistant Chat</li>
              </ul>
            </div>
            <Link href="/auth" className="w-full py-3 text-center rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold text-sm transition-colors border border-white/5 block">
              Get Started
            </Link>
          </div>

          {/* Premium Pro Tier */}
          <div className="p-8 rounded-2xl glass-card border-primary/30 neon-border-glow space-y-6 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-neon-gradient text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wider">
              Most Popular
            </div>
            <div className="space-y-4">
              <div className="text-primary font-bold text-xs uppercase tracking-widest">Job Hunter</div>
              <h3 className="font-['Outfit'] font-extrabold text-3xl text-white">
                $19 <span className="text-xs text-slate-400 font-normal">/ month</span>
              </h3>
              <p className="text-xs text-slate-400">For ambitious engineers accelerating applications.</p>
              <ul className="pt-4 space-y-3 text-sm text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-400" /> Unlimited Resume Uploads</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-400" /> Real-time TF-IDF ATS Audits</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-400" /> ChatGPT RAG Streaming Chat</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-400" /> Live Canvas Editor & Prints</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-400" /> AI Resume Optimizer</li>
              </ul>
            </div>
            <Link href="/auth" className="w-full py-3 text-center rounded-xl bg-neon-gradient text-white font-bold text-sm hover:opacity-90 transition-opacity block">
              Upgrade to Pro
            </Link>
          </div>

          {/* Recruiter/Agency Tier */}
          <div className="p-8 rounded-2xl glass-card space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="text-slate-400 font-bold text-xs uppercase tracking-widest">Recruiting Portal</div>
              <h3 className="font-['Outfit'] font-extrabold text-3xl text-white">
                $99 <span className="text-xs text-slate-400 font-normal">/ month</span>
              </h3>
              <p className="text-xs text-slate-400">For agencies matching and ranking candidate pools.</p>
              <ul className="pt-4 space-y-3 text-sm text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> All Pro Candidate Features</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> Post Jobs Descriptions</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> Batch Upload & Similarity Ranks</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> Shortlist Candidates panel</li>
              </ul>
            </div>
            <Link href="/auth" className="w-full py-3 text-center rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold text-sm transition-colors border border-white/5 block">
              Contact Sales
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-6 md:px-12 max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-slate-500">
        <div>&copy; 2026 Resume.AI SaaS. Built for world-class developers.</div>
        <div className="flex gap-6">
          <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-white transition-colors">Support Contact</a>
        </div>
      </footer>
    </div>
  );
}
