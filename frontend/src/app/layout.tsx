import "./globals.css";
import React from "react";
import { Providers } from "./providers";
import Link from "next/link";
import NavigationHeader from "./NavigationHeader";
import Background3D from "./Background3D";

export const metadata = {
  title: "ResumeAI - Intelligent Resume Parser & ATS Analyzer",
  description: "Enterprise-grade AI-powered ATS resume parsing, job matching, and candidate ranking.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased min-h-screen text-slate-100 bg-slate-950 font-sans selection:bg-blue-600 selection:text-white">
        <Providers>
          <div className="relative min-h-screen flex flex-col">
            {/* 3D Constellation & Document Flow Background */}
            <Background3D />
            
            {/* Background decorative glows */}
            <div className="glow-indigo top-10 left-10" />
            <div className="glow-blue bottom-10 right-10" />
            
            <NavigationHeader />
            
            <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 relative z-10">
              {children}
            </main>
            
            <footer className="border-t border-slate-900 bg-slate-950/60 backdrop-blur-md py-6 text-center text-sm text-slate-500 relative z-10">
              <div className="max-w-7xl mx-auto px-4">
                <p>© {new Date().getFullYear()} ResumeAI. Production-Ready Enterprise Platform. All rights reserved.</p>
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
