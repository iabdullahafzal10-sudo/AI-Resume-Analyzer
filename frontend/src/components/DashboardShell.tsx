"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../app/context/AuthContext";
import { 
  Sparkles, 
  LayoutDashboard, 
  FileEdit, 
  ShieldAlert, 
  TrendingUp, 
  MessageSquareCode, 
  Briefcase, 
  Mail, 
  Settings, 
  LogOut,
  UserCircle,
  Menu,
  X
} from "lucide-react";

interface DashboardShellProps {
  children: React.ReactNode;
}

export default function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  
  const [mobileOpen, setMobileOpen] = React.useState(false);

  // Redirect to auth if not logged in
  React.useEffect(() => {
    // Check localStorage in case context is loading
    const token = localStorage.getItem("auth_token");
    if (!token) {
      router.push("/auth");
    }
  }, [user, router]);

  const navItems = React.useMemo(() => {
    const baseItems = [
      { name: "Overview", path: "/dashboard", icon: LayoutDashboard },
      { name: "Live Resume Editor", path: "/editor", icon: FileEdit },
      { name: "ATS Score Analyzer", path: "/analyzer", icon: ShieldAlert },
      { name: "AI Resume Improver", path: "/improver", icon: TrendingUp },
      { name: "AI Career Assistant", path: "/chat", icon: MessageSquareCode },
      { name: "Intelligent Job Matcher", path: "/job-matcher", icon: Briefcase },
      { name: "Cover Letter Maker", path: "/cover-letter", icon: Mail },
    ];

    if (user?.role === "admin") {
      return [
        { name: "Admin Dashboard", path: "/admin", icon: ShieldAlert },
        { name: "Recruiter Command", path: "/recruiter", icon: Briefcase },
        ...baseItems,
      ];
    }

    if (user?.role === "recruiter") {
      return [
        { name: "Recruiter Command", path: "/recruiter", icon: Briefcase },
        ...baseItems,
      ];
    }

    return baseItems;
  }, [user]);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const activeIndicator = (path: string) => {
    return pathname === path 
      ? "bg-primary/10 text-primary border-l-[3px] border-primary font-bold pl-4" 
      : "text-slate-400 hover:text-white hover:bg-white/5 pl-4";
  };

  return (
    <div className="min-h-screen flex bg-background font-sans relative">
      
      {/* Background radial blobs for visual consistency */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-radial-glow opacity-30 blur-[100px] pointer-events-none -z-10" />

      {/* DESKTOP GLASS SIDEBAR */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-white/5 glass-card shrink-0 h-screen sticky top-0 py-6 px-4 justify-between z-40">
        <div className="space-y-8">
          <Link href="/dashboard" className="flex items-center gap-2 px-3">
            <div className="h-8 w-8 rounded-lg bg-neon-gradient flex items-center justify-center">
              <Sparkles className="h-4.5 w-4.5 text-white" />
            </div>
            <span className="font-['Outfit'] font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              RESUME.AI
            </span>
          </Link>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`flex items-center gap-3 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${activeIndicator(item.path)}`}
                >
                  <Icon className="h-4 w-4" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Card & Logout button at footer of sidebar */}
        <div className="space-y-4 pt-6 border-t border-white/5">
          <div className="flex items-center gap-3 px-3">
            <UserCircle className="h-9 w-9 text-slate-400 shrink-0" />
            <div className="overflow-hidden">
              <div className="text-xs font-bold text-white truncate">{user?.profile?.first_name ? `${user.profile.first_name} ${user.profile.last_name}` : "User Profile"}</div>
              <div className="text-[10px] text-slate-400 truncate">{user?.email || "candidate@resumeai.io"}</div>
            </div>
          </div>
          
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 py-3 px-4 rounded-xl text-xs font-bold text-accent-rose hover:bg-accent-rose/10 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* MOBILE HEADER BAR */}
      <div className="flex flex-col flex-1 min-w-0">
        <header className="lg:hidden h-16 border-b border-white/5 glass-card flex items-center justify-between px-6 z-40">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-neon-gradient flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="font-['Outfit'] font-extrabold text-base tracking-tight text-white">
              RESUME.AI
            </span>
          </Link>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="text-white">
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </header>

        {/* MOBILE SIDEBAR DROPDOWN PANEL */}
        {mobileOpen && (
          <div className="lg:hidden absolute top-16 left-0 w-full h-[calc(100vh-64px)] bg-background/95 backdrop-blur-md border-b border-white/5 z-50 flex flex-col justify-between p-6">
            <nav className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 py-3.5 rounded-xl text-sm font-semibold transition-all ${activeIndicator(item.path)}`}
                  >
                    <Icon className="h-5 w-5" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
            <div className="pt-6 border-t border-white/5 space-y-4">
              <div className="flex items-center gap-3">
                <UserCircle className="h-10 w-10 text-slate-400" />
                <div>
                  <div className="text-sm font-bold text-white">{user?.email || "candidate@resumeai.io"}</div>
                  <div className="text-xs text-slate-400 capitalize">{user?.role} Access</div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full py-3.5 bg-accent-rose/10 hover:bg-accent-rose/20 text-accent-rose text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            </div>
          </div>
        )}

        {/* MAIN NESTED PAGE CONTAINER */}
        <main className="flex-1 overflow-y-auto px-6 py-8 md:px-12 md:py-10 max-w-7xl mx-auto w-full z-10">
          {children}
        </main>
      </div>
    </div>
  );
}
