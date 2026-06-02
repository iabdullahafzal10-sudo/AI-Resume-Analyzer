"use client";

import React, { useState } from "react";
import DashboardShell from "../../components/DashboardShell";
import { 
  CheckCircle, 
  Sparkles, 
  HelpCircle, 
  Zap, 
  X,
  CreditCard,
  Loader
} from "lucide-react";

export default function PricingPage() {
  const [annualBilling, setAnnualBilling] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  
  // Checkout simulation
  const [checkingOut, setCheckingOut] = useState(false);
  const [successCheckout, setSuccessCheckout] = useState(false);

  const calculatePrice = (monthlyPrice: number) => {
    if (annualBilling) {
      return Math.round(monthlyPrice * 0.8); // 20% discount
    }
    return monthlyPrice;
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckingOut(true);
    setTimeout(() => {
      setCheckingOut(false);
      setSuccessCheckout(true);
      setTimeout(() => {
        setSuccessCheckout(false);
        setSelectedPlan(null);
      }, 2500);
    }, 2000);
  };

  const plans = [
    {
      name: "Free Sandbox",
      price: 0,
      description: "Test basic algorithms and lexical features.",
      features: [
        "1 Active Resume Profile",
        "Standard PDF layout download",
        "Lexical overlap checks",
        "Limited career questions (5/mo)",
        "No cover letter drafts"
      ],
      cta: "Current Tier",
      popular: false,
      color: "border-white/5 bg-white/5 text-slate-300"
    },
    {
      name: "Job Hunter Pro",
      price: 19,
      description: "For active candidates beating FAANG tracking algorithms.",
      features: [
        "Unlimited resume portfolios",
        "True SSE streaming career assistant",
        "Interactive Canva-like editor controls",
        "Side-by-side split rewrite metrics",
        "Readability & Active spaCy Verb checks",
        "Unlimited cover letter Drafts"
      ],
      cta: "Upgrade to Pro",
      popular: true,
      color: "border-primary/40 bg-slate-900/60 neon-border-glow text-white"
    },
    {
      name: "Recruiting Enterprise",
      price: 99,
      description: "For high-volume recruiters screening pipelines.",
      features: [
        "All Pro Candidate features included",
        "Post targeted position requirements",
        "Upload candidate pools in batches",
        "Dynamic vector similarity ranks",
        "Shortlist status matrices",
        "API tokens usage logs monitoring"
      ],
      cta: "Acquire Enterprise",
      popular: false,
      color: "border-white/5 bg-white/5 text-slate-300"
    }
  ];

  return (
    <DashboardShell>
      <div className="space-y-12">
        
        {/* Title Block */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <h1 className="font-['Outfit'] font-black text-4xl text-white">SaaS Plans & Outlays</h1>
          <p className="text-slate-400 text-sm">
            Acquire a scale-friendly tier to boost your active interview rates or automate agency applicant checks.
          </p>

          {/* Toggle Monthly/Annual */}
          <div className="flex items-center justify-center gap-3 pt-4">
            <span className={`text-xs font-bold transition-all ${!annualBilling ? "text-white" : "text-slate-500"}`}>Monthly</span>
            <button 
              onClick={() => setAnnualBilling(!annualBilling)}
              className="w-11 h-6 bg-slate-800 rounded-full relative p-1 transition-all"
            >
              <div className={`h-4 w-4 bg-primary rounded-full transition-all ${annualBilling ? "translate-x-5" : ""}`} />
            </button>
            <span className={`text-xs font-bold transition-all flex items-center gap-1.5 ${annualBilling ? "text-white" : "text-slate-500"}`}>
              Annually <span className="bg-emerald-500/10 text-emerald-400 text-[9px] px-1.5 py-0.5 rounded-full border border-emerald-500/20 font-bold font-mono">Save 20%</span>
            </span>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((p, idx) => (
            <div 
              key={idx}
              className={`p-8 rounded-2xl border flex flex-col justify-between relative overflow-hidden transition-all hover:scale-[1.01] ${p.color}`}
            >
              {p.popular && (
                <div className="absolute top-0 right-0 bg-neon-gradient text-white text-[9px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wider">
                  Recommended
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <h3 className="font-['Outfit'] font-extrabold text-xl text-white">{p.name}</h3>
                  <p className="text-[11px] text-slate-400 mt-1 leading-normal">{p.description}</p>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="font-['Outfit'] font-black text-4xl text-white">
                    ${calculatePrice(p.price)}
                  </span>
                  <span className="text-xs text-slate-400">/ month</span>
                </div>

                <ul className="space-y-3.5 pt-4 border-t border-white/5">
                  {p.features.map((f, fIdx) => (
                    <li key={fIdx} className="flex items-start gap-2.5 text-xs text-slate-300">
                      <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => p.price > 0 && setSelectedPlan(p.name)}
                disabled={p.price === 0}
                className={`w-full py-3 text-center rounded-xl text-xs font-bold transition-all mt-8 block ${
                  p.price === 0
                    ? "bg-white/5 border border-white/5 text-slate-500 cursor-not-allowed"
                    : p.popular
                      ? "bg-neon-gradient text-white shadow-lg shadow-purple-500/10 hover:opacity-90"
                      : "bg-white/5 hover:bg-white/10 text-white border border-white/5"
                }`}
              >
                {p.cta}
              </button>
            </div>
          ))}
        </div>

        {/* FAQ Area */}
        <div className="pt-16 border-t border-white/5 max-w-4xl mx-auto space-y-8">
          <div className="text-center">
            <h2 className="font-['Outfit'] font-bold text-2xl text-white">Billing FAQs</h2>
            <p className="text-slate-400 text-xs mt-1">Frequently asked questions regarding SaaS plans and refunds.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl bg-white/5 border border-white/5 space-y-2">
              <h4 className="font-bold text-xs text-white">Can I cancel my membership at any time?</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Absolutely. You can change, downgrade, or suspend active billing inside your Profile Settings instantly with no penalties.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-white/5 border border-white/5 space-y-2">
              <h4 className="font-bold text-xs text-white">Does the system share credit credentials?</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Security is our maximum priority. Payments are handled cleanly via premium end-to-end encrypted Stripe gateways.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* STRIPE SECURE CHECKOUT SIMULATION MODAL */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="w-full max-w-md glass-card border-white/10 rounded-2xl overflow-hidden shadow-2xl relative">
            <button 
              onClick={() => setSelectedPlan(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            {successCheckout ? (
              <div className="p-8 text-center space-y-4">
                <div className="h-12 w-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle className="h-6 w-6 animate-bounce" />
                </div>
                <h3 className="font-['Outfit'] font-black text-xl text-white">Transaction Verified</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Stripe has processed your credential outlays. Your {selectedPlan} quota is now active.
                </p>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="p-6 space-y-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-[9px] bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full font-bold w-fit">
                    <CreditCard className="h-3 w-3" /> Stripe Secure Checkout
                  </div>
                  <h3 className="font-['Outfit'] font-black text-lg text-white">Upgrade to {selectedPlan}</h3>
                  <p className="text-[11px] text-slate-400">Complete transaction using mock card credentials below.</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-300">Name on Card</label>
                    <input
                      type="text"
                      required
                      placeholder="Alex Wright"
                      className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-300">Card Number</label>
                    <input
                      type="text"
                      required
                      maxLength={19}
                      placeholder="4242 &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull;"
                      className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-300">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        required
                        placeholder="12/28"
                        className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-300">CVC</label>
                      <input
                        type="password"
                        required
                        maxLength={3}
                        placeholder="123"
                        className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 flex justify-between items-center gap-4">
                  <div className="text-[11px] text-slate-400">
                    Recurring billing: <span className="text-white font-bold">{annualBilling ? "Annually" : "Monthly"}</span>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPlan(null)}
                      className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={checkingOut}
                      className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-xs font-bold text-white shadow-lg shadow-primary/10 flex items-center gap-1.5"
                    >
                      {checkingOut ? (
                        <>
                          <Loader className="h-3.5 w-3.5 animate-spin" /> Verifying...
                        </>
                      ) : (
                        <>
                          Pay Now <Sparkles className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
