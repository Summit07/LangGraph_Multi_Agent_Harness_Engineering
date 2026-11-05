"use client";

import { useState } from "react";
import { Navbar } from "../components/Navbar";
import { ChatSection } from "../components/ChatSection";
import { PlaygroundSection } from "../components/PlaygroundSection";
import { Sparkles, Terminal, FileCode2, ExternalLink } from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"chat" | "playground">("chat");

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-950">
      {/* Background Ambient Color Gradients */}
      <div className="gradient-blob w-[500px] h-[500px] -top-40 -left-20 bg-gradient-to-tr from-indigo-500 to-purple-400" />
      <div className="gradient-blob w-[600px] h-[600px] top-40 -right-40 bg-gradient-to-bl from-pink-500 via-purple-500 to-indigo-600" />
      <div className="gradient-blob w-[700px] h-[400px] bottom-0 left-1/3 bg-gradient-to-t from-indigo-400 to-cyan-300" />

      {/* Navigation */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Container */}
      <main className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full py-8">
        {activeTab === "chat" ? <ChatSection /> : <PlaygroundSection />}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/40 dark:bg-slate-950/40 backdrop-blur-md py-8 mt-16 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Harness Multi-Agent Demo
            </span>
            <span>•</span>
            <span>Next.js 16 + FastAPI + LangGraph</span>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="http://localhost:8080/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>Swagger UI</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            <a
              href="http://localhost:8080/redoc"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>ReDoc</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

