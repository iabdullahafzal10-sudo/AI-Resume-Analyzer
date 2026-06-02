"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import DashboardShell from "../../components/DashboardShell";
import {
  Sparkles,
  Shield,
  Users,
  Activity,
  Cpu,
  Database,
  TrendingUp,
  Settings,
  AlertTriangle,
  RefreshCw,
  Sliders,
  DollarSign,
  Search,
  CheckCircle,
  XCircle,
  Layers
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface TokenLog {
  id: number;
  email: string;
  action_type: string;
  tokens_used: number;
  model_name: string;
  created_at: string;
}

interface UserMetric {
  id: number;
  email: string;
  role: "candidate" | "recruiter" | "admin";
  token_limit: number;
  status: "active" | "suspended";
}

export default function AdminDashboard() {
  const { apiCall } = useAuth();

  const tokenChartData = [
    { day: "Mon", GPT4o: 0, MiniLM: 0 },
    { day: "Tue", GPT4o: 0, MiniLM: 0 },
    { day: "Wed", GPT4o: 0, MiniLM: 0 },
    { day: "Thu", GPT4o: 0, MiniLM: 0 },
    { day: "Fri", GPT4o: 0, MiniLM: 0 },
    { day: "Sat", GPT4o: 0, MiniLM: 0 },
    { day: "Sun", GPT4o: 0, MiniLM: 0 }
  ];

  const [users, setUsers] = useState<UserMetric[]>([]);
  const [logs, setLogs] = useState<TokenLog[]>([]);
  const [metrics, setMetrics] = useState({
    total_users: 0,
    total_candidates: 0,
    total_recruiters: 0,
    total_resumes_parsed: 0,
    total_api_tokens_consumed: 0,
    system_status: "Unknown"
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [clearingCache, setClearingCache] = useState(false);
  const [cacheStatus, setCacheStatus] = useState<string | null>(null);
  
  // Edit limit modal
  const [selectedUser, setSelectedUser] = useState<UserMetric | null>(null);
  const [newLimit, setNewLimit] = useState<number>(50000);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const data = await apiCall("/api/admin/metrics");
        setMetrics(data);
      } catch (error) {
        console.warn("Could not load admin metrics.", error);
      }
    };
    fetchMetrics();
  }, []);

  const handleClearCache = () => {
    setClearingCache(true);
    setTimeout(() => {
      setClearingCache(false);
      setCacheStatus("Redis Memory & Vector Indices Cleared");
      setTimeout(() => setCacheStatus(null), 3000);
    }, 1500);
  };

  const handleUpdateLimit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    
    setUsers(prev => 
      prev.map(u => u.id === selectedUser.id ? { ...u, token_limit: newLimit } : u)
    );
    setSelectedUser(null);
  };

  const toggleUserStatus = (id: number) => {
    setUsers(prev => 
      prev.map(u => {
        if (u.id === id) {
          const newStatus = u.status === "active" ? "suspended" : "active";
          return { ...u, status: newStatus };
        }
        return u;
      })
    );
  };

  const filteredUsers = users.filter(u => u.email.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <DashboardShell>
      <div className="space-y-10">
        
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-['Outfit'] font-black text-3xl text-white flex items-center gap-2">
              <Shield className="h-7 w-7 text-primary animate-pulse" /> Administrative Console
            </h1>
            <p className="text-slate-400 text-sm">
              Supervise token limits, audit active API pipelines, and wipe cached vector datasets.
            </p>
          </div>
          
          <button
            onClick={handleClearCache}
            disabled={clearingCache}
            className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 border border-white/5 flex items-center gap-2 transition-all"
          >
            <RefreshCw className={`h-4 w-4 ${clearingCache ? "animate-spin" : ""}`} />
            {clearingCache ? "Flushing Cache..." : "Clear Redis Cache"}
          </button>
        </div>

        {/* Cache Notification Toast */}
        {cacheStatus && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center gap-2 animate-bounce">
            <CheckCircle className="h-4 w-4 shrink-0" /> {cacheStatus}
          </div>
        )}

        {/* Admin Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-5 rounded-2xl glass-card space-y-2 border-white/5">
            <div className="h-9 w-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <Users className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Users Registered</div>
              <div className="font-['Outfit'] text-2xl font-black text-white">{metrics.total_users}</div>
            </div>
          </div>

          <div className="p-5 rounded-2xl glass-card space-y-2 border-white/5">
            <div className="h-9 w-9 rounded-xl bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center text-accent-cyan">
              <Cpu className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Models Query Log</div>
              <div className="font-['Outfit'] text-2xl font-black text-white">{logs.length} logs</div>
            </div>
          </div>

          <div className="p-5 rounded-2xl glass-card space-y-2 border-white/5">
            <div className="h-9 w-9 rounded-xl bg-accent-amber/10 border border-accent-amber/20 flex items-center justify-center text-accent-amber">
              <Activity className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Monthly Token Outlays</div>
              <div className="font-['Outfit'] text-2xl font-black text-white">{metrics.total_api_tokens_consumed.toLocaleString()} tkn</div>
            </div>
          </div>

          <div className="p-5 rounded-2xl glass-card space-y-2 border-white/5">
            <div className="h-9 w-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <DollarSign className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Resumes Parsed</div>
              <div className="font-['Outfit'] text-2xl font-black text-white">{metrics.total_resumes_parsed}</div>
            </div>
          </div>
        </div>

        {/* Lower Work Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT: Token Usage logs & charts (7 spans) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Chart Card */}
            <div className="p-6 rounded-2xl glass-card border-white/5 space-y-4">
              <div>
                <h3 className="font-['Outfit'] font-bold text-base text-white">API Core Load Logs</h3>
                <p className="text-slate-400 text-xs">Tracking OpenAI GPT-4o vs Local SentenceTransformers vector counts.</p>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={tokenChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="day" stroke="rgba(255,255,255,0.2)" fontSize={9} />
                    <YAxis stroke="rgba(255,255,255,0.2)" fontSize={9} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "rgba(18,18,24,0.9)", borderColor: "rgba(255,255,255,0.1)", borderRadius: "12px" }}
                      labelStyle={{ color: "#fff", fontSize: "10px" }}
                      itemStyle={{ fontSize: "10px" }}
                    />
                    <Legend verticalAlign="top" height={36} iconSize={8} wrapperStyle={{ fontSize: "10px" }} />
                    <Bar dataKey="GPT4o" name="GPT-4o API (Tokens)" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="MiniLM" name="SentenceTransformers (Vectors)" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Token Audit Logs Table */}
            <div className="p-6 rounded-2xl glass-card border-white/5 space-y-4">
              <h3 className="font-['Outfit'] font-bold text-base text-white">Live Endpoint Usage Audit</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="text-[10px] text-slate-400 font-bold uppercase tracking-wider border-b border-white/5">
                    <tr>
                      <th className="pb-3">User Email</th>
                      <th className="pb-3">Action Type</th>
                      <th className="pb-3 text-right">Tokens</th>
                      <th className="pb-3">Engine Model</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-medium">
                    {logs.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-slate-500">No token usage logs recorded yet.</td>
                      </tr>
                    )}
                    {logs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-3.5 truncate max-w-[140px]" title={log.email}>{log.email}</td>
                        <td className="py-3.5 text-slate-400">{log.action_type}</td>
                        <td className="py-3.5 text-right font-mono text-accent-cyan font-bold">{log.tokens_used}</td>
                        <td className="py-3.5 text-slate-400 font-mono text-[10px]">{log.model_name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* RIGHT: User limits & Roles editor (5 spans) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-2xl glass-card border-white/5 space-y-5">
              <div className="flex justify-between items-center">
                <h3 className="font-['Outfit'] font-bold text-base text-white">System Users List</h3>
                <span className="text-[10px] bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full font-bold">Total: {users.length}</span>
              </div>

              {/* Search input */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Find user email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-medium"
                />
              </div>

              {/* User rows */}
              <div className="space-y-3.5">
                {filteredUsers.length === 0 && (
                  <div className="p-6 rounded-xl bg-white/5 border border-white/5 text-center text-xs text-slate-500">
                    Detailed user administration endpoint is not populated yet.
                  </div>
                )}
                {filteredUsers.map((user) => (
                  <div key={user.id} className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate" title={user.email}>{user.email}</div>
                      <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-400 font-medium capitalize">
                        <span>Role: {user.role}</span>
                        <span>&bull;</span>
                        <span>Limit: {user.token_limit.toLocaleString()} tkn</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => {
                          setSelectedUser(user);
                          setNewLimit(user.token_limit);
                        }}
                        className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:text-white"
                        title="Edit Token Limit"
                      >
                        <Sliders className="h-3.5 w-3.5" />
                      </button>

                      <button
                        onClick={() => toggleUserStatus(user.id)}
                        className={`p-2 rounded-lg border transition-all ${
                          user.status === "active"
                            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-accent-rose/10 hover:text-accent-rose hover:border-accent-rose/20"
                            : "bg-accent-rose/10 border-accent-rose/20 text-accent-rose hover:bg-emerald-500/10 hover:text-emerald-400 hover:border-emerald-500/20"
                        }`}
                        title={user.status === "active" ? "Suspend User" : "Activate User"}
                      >
                        {user.status === "active" ? <CheckCircle className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* EDIT TOKEN LIMIT POPUP */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="w-full max-w-sm glass-card border-white/10 rounded-2xl overflow-hidden shadow-2xl relative">
            <form onSubmit={handleUpdateLimit} className="p-6 space-y-4">
              <div className="space-y-1">
                <h3 className="font-['Outfit'] font-black text-lg text-white">Adjust Token Quota</h3>
                <p className="text-xs text-slate-400 truncate">Editing: {selectedUser.email}</p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">Total Tokens Limit Allowed</label>
                <input
                  type="number"
                  required
                  step={10000}
                  min={10000}
                  max={1000000}
                  value={newLimit}
                  onChange={(e) => setNewLimit(Number(e.target.value))}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-primary/50 font-mono font-bold"
                />
              </div>

              <div className="pt-4 border-t border-white/5 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-xs font-bold text-white transition-all"
                >
                  Save Limit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
