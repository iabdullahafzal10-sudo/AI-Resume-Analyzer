import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "./context/AuthContext";

export const metadata: Metadata = {
  title: "AI Resume Analyzer & ATS Matcher | Premium SaaS",
  description: "Generate AI resumes, optimize ATS scores, write cover letters, and chat with your AI career assistant.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased min-h-screen bg-[#09090b] text-[#fafafa] relative overflow-x-hidden">
        {/* Sleek dynamic futuristic background mesh */}
        <div className="absolute top-0 left-0 w-full h-full -z-50 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-radial-glow opacity-60 blur-[100px] animate-pulse-slow"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-radial-glow opacity-40 blur-[100px]" style={{ backgroundImage: "radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, transparent 70%)" }}></div>
          <div className="absolute top-[30%] left-[40%] w-[30%] h-[30%] rounded-full bg-radial-glow opacity-30 blur-[80px]" style={{ backgroundImage: "radial-gradient(circle, rgba(236, 72, 153, 0.08) 0%, transparent 70%)" }}></div>
          {/* Subtle grid pattern */}
          <div className="absolute inset-0 bg-grid-pattern bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,black_70%,transparent_100%)]"></div>
        </div>
        
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
