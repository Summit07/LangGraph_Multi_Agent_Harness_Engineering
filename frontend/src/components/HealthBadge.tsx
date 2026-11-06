"use client";

import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { HealthResponse } from "../types";
import { Activity, CheckCircle2, AlertCircle, RefreshCw, Key } from "lucide-react";

export function HealthBadge() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const checkHealth = async () => {
    setLoading(true);
    try {
      const data = await api.getHealth();
      setHealth(data);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000); // 30s polling
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-2">
      <div
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border backdrop-blur-md transition-all shadow-sm ${
          error
            ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
            : health?.groq_api_key_configured
            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
            : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
        }`}
      >
        <span className="relative flex h-2 w-2">
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              error
                ? "bg-rose-400"
                : health?.groq_api_key_configured
                ? "bg-emerald-400"
                : "bg-amber-400"
            }`}
          />
          <span
            className={`relative inline-flex rounded-full h-2 w-2 ${
              error
                ? "bg-rose-500"
                : health?.groq_api_key_configured
                ? "bg-emerald-500"
                : "bg-amber-500"
            }`}
          />
        </span>

        <span className="font-semibold tracking-wide">
          {error ? "Backend Offline" : health?.groq_api_key_configured ? "Backend Online" : "API Key Missing"}
        </span>

        {health && (
          <span className="hidden sm:inline-block text-[10px] opacity-75 border-l pl-2 border-current">
            {health.model}
          </span>
        )}
      </div>

      {health && (
        <div
          title={
            health.langsmith_tracing
              ? `LangSmith Tracing Active (Project: ${health.langsmith_project})`
              : health.langsmith_configured
              ? "LangSmith Configured (Tracing Inactive)"
              : "LangSmith Not Configured (Add LANGSMITH_API_KEY in .env)"
          }
          className={`hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium border backdrop-blur-md transition-all shadow-sm ${
            health.langsmith_tracing
              ? "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20"
              : health.langsmith_configured
              ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
              : "bg-slate-500/10 text-slate-500 dark:text-slate-400 border-slate-500/20"
          }`}
        >
          <Activity className="w-3 h-3 text-current" />
          <span className="font-medium">
            {health.langsmith_tracing
              ? "LangSmith: Tracing"
              : health.langsmith_configured
              ? "LangSmith: Ready"
              : "LangSmith: Off"}
          </span>
        </div>
      )}

      <button
        onClick={checkHealth}
        disabled={loading}
        title="Refresh backend status"
        className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-indigo-500" : ""}`} />
      </button>
    </div>
  );
}

