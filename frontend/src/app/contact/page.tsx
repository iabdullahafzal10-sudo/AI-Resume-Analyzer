"use client";

import React, { useState } from "react";
import DashboardShell from "../../components/DashboardShell";
import { 
  Mail, 
  MapPin, 
  Phone, 
  Send, 
  MessageSquare,
  CheckCircle,
  HelpCircle,
  Clock,
  Loader
} from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("General Support");
  const [message, setMessage] = useState("");
  
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    setTimeout(() => {
      setSubmitting(false);
      setSuccess(true);
      setName("");
      setEmail("");
      setMessage("");
      setTimeout(() => setSuccess(false), 3000);
    }, 1500);
  };

  const supportContacts = [
    {
      title: "Technical Support",
      detail: "support@resumeai.io",
      info: "Average response: under 2 hours",
      icon: Mail,
      color: "text-primary"
    },
    {
      title: "Hotline Support",
      detail: "+1 (800) 555-REAI",
      info: "Monday - Friday, 9am - 6pm EST",
      icon: Phone,
      color: "text-accent-cyan"
    },
    {
      title: "Headquarters",
      detail: "100 Pine St, San Francisco, CA",
      info: "Corporate inquiries & visits",
      icon: MapPin,
      color: "text-accent-amber"
    }
  ];

  return (
    <DashboardShell>
      <div className="space-y-10">
        
        {/* Title Block */}
        <div>
          <h1 className="font-['Outfit'] font-black text-3xl text-white">Contact & Support</h1>
          <p className="text-slate-400 text-sm">
            Need system assistance or enterprise custom pipelines? Reach out to our HR and security engineers.
          </p>
        </div>

        {/* Success Toast */}
        {success && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center gap-2 animate-bounce">
            <CheckCircle className="h-4 w-4 shrink-0" /> Inquiry submitted! Our support team will respond shortly.
          </div>
        )}

        {/* Lower Work Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT: Support Contacts cards (4 spans) */}
          <div className="lg:col-span-4 space-y-6">
            {supportContacts.map((contact, idx) => {
              const Icon = contact.icon;
              return (
                <div key={idx} className="p-5 rounded-2xl glass-card border border-white/5 flex items-start gap-4">
                  <div className={`p-3 rounded-xl bg-white/5 border border-white/5 shrink-0 ${contact.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">{contact.title}</h4>
                    <p className="text-sm font-bold text-slate-300 mt-1 font-mono">{contact.detail}</p>
                    <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {contact.info}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Quick Helper Tip */}
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-primary/20 space-y-2.5">
              <div className="flex items-center gap-1.5 text-[10px] text-primary font-bold">
                <HelpCircle className="h-4 w-4" /> Pro tip
              </div>
              <p className="text-[10px] text-slate-400 leading-normal">
                If you are looking to modify billing, change limits, or check API vector capacities, please review the <span className="text-primary font-bold">Admin Console</span> or plan templates.
              </p>
            </div>
          </div>

          {/* RIGHT: Inquiry Form (8 spans) */}
          <div className="lg:col-span-8">
            <div className="p-8 rounded-2xl glass-card border border-white/5">
              <form onSubmit={handleSubmit} className="space-y-6">
                <h3 className="font-['Outfit'] font-bold text-lg text-white flex items-center gap-2">
                  <MessageSquare className="h-4.5 w-4.5 text-primary" /> Submit Support Inquiry
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300">Your Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Alex Wright"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-medium"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300">Your Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="alex.wright@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-medium font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Subject Category</label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-primary/50 font-medium"
                  >
                    <option value="General Support">General Support / Career Inquiries</option>
                    <option value="Enterprise Solution">Enterprise Recruiting Solution</option>
                    <option value="Billing Issue">Billing & Stripe Integration</option>
                    <option value="API Bug Report">API System Bug Report</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Detailed Message</label>
                  <textarea
                    rows={5}
                    required
                    placeholder="Describe your inquiry details..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-medium resize-none"
                  />
                </div>

                <div className="pt-4 border-t border-white/5 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-3 rounded-xl bg-neon-gradient hover:opacity-90 text-xs font-bold text-white shadow-xl shadow-purple-500/10 flex items-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader className="h-4 w-4 animate-spin" /> Transmitting...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" /> Transmit Message
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
