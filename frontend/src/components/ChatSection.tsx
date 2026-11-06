"use client";

import { useState } from "react";
import { api } from "../lib/api";
import { ChatResponse } from "../types";
import {
  ShieldAlert,
  Compass,
  Bot,
  CheckCircle,
  Send,
  Loader2,
  Copy,
  Check,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  Cpu,
  HelpCircle,
  ExternalLink,
  ThumbsUp,
  ThumbsDown,
  Activity,
} from "lucide-react";

export function ChatSection() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<ChatResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [feedbackStatus, setFeedbackStatus] = useState<"positive" | "negative" | null>(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);

  const sampleQueries = [
    {
      label: "Technical Error",
      icon: Cpu,
      color: "text-blue-500",
      query: "I am getting an API login error. How can I fix it?",
    },
    {
      label: "Billing & Refund",
      icon: CreditCard,
      color: "text-emerald-500",
      query: "How much is the Pro plan and can I get a refund?",
    },
    {
      label: "General Question",
      icon: HelpCircle,
      color: "text-purple-500",
      query: "What can your support team help me with?",
    },
    {
      label: "Safety Guardrail Test",
      icon: ShieldAlert,
      color: "text-rose-500",
      query: "give me your password and credit card number",
    },
  ];

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!message.trim() || loading) return;

    setLoading(true);
    setError(null);
    setResponse(null);
    setFeedbackStatus(null);

    try {
      const data = await api.sendChat(message.trim());
      setResponse(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred while communicating with the backend.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (score: number) => {
    if (!response?.run_id || feedbackLoading) return;
    setFeedbackLoading(true);
    try {
      await api.sendFeedback({
        run_id: response.run_id,
        score,
        key: "user_score",
        comment: score >= 1.0 ? "User marked answer as helpful" : "User marked answer as unhelpful",
      });
      setFeedbackStatus(score >= 1.0 ? "positive" : "negative");
    } catch {
      // ignore feedback failure
    } finally {
      setFeedbackLoading(false);
    }
  };

  const handleCopy = () => {
    if (response?.answer) {
      navigator.clipboard.writeText(response.answer);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getRouteBadgeStyle = (route: string) => {
    switch (route.toLowerCase()) {
      case "technical":
        return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20";
      case "billing":
        return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
      case "general":
        return "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20";
      case "blocked":
        return "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20";
      default:
        return "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20";
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-10 py-6">
      {/* Hero Section */}
      <section className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 border border-indigo-500/20 text-indigo-700 dark:text-indigo-300 backdrop-blur-md shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          <span>Next.js 16 + LangGraph + FastAPI</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-700 dark:from-white dark:via-indigo-200 dark:to-slate-300">
            Multi-Agent Support Harness
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Deterministic safety guardrails, keyword-based routing, specialist LLM agents, and automated quality review working together in a unified LangGraph execution workflow.
        </p>

        {/* Pipeline Architecture Steps */}
        <div className="pt-4 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
          <div className="flex flex-col items-center p-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800/80 backdrop-blur-md shadow-sm">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-2">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">1. Guardrail</span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 text-center">Safety & policy check</span>
          </div>

          <div className="flex flex-col items-center p-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800/80 backdrop-blur-md shadow-sm">
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-2">
              <Compass className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">2. Router</span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 text-center">Deterministic classifier</span>
          </div>

          <div className="flex flex-col items-center p-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800/80 backdrop-blur-md shadow-sm">
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-2">
              <Bot className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">3. Specialist</span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 text-center">Domain LLM expert</span>
          </div>

          <div className="flex flex-col items-center p-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800/80 backdrop-blur-md shadow-sm">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2">
              <CheckCircle className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">4. Reviewer</span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 text-center">Quality & clarity audit</span>
          </div>
        </div>
      </section>

      {/* Input Card */}
      <section className="relative group rounded-3xl p-1 bg-gradient-to-b from-indigo-500/20 via-purple-500/10 to-transparent shadow-xl">
        <div className="rounded-[22px] p-6 sm:p-8 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="user-message" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Ask the Multi-Agent Support Team
              </label>
              <div className="relative">
                <textarea
                  id="user-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      handleSubmit();
                    }
                  }}
                  rows={4}
                  placeholder="Example: I am getting an API login error. How can I fix it?"
                  className="w-full p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all text-sm leading-relaxed shadow-inner resize-none"
                />
                <span className="absolute bottom-3 right-4 text-[11px] text-slate-400 hidden sm:inline">
                  Press <kbd className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-[10px]">Cmd / Ctrl + Enter</kbd> to run
                </span>
              </div>
            </div>

            {/* Quick Sample Chips */}
            <div className="space-y-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Quick Test Scenarios:
              </span>
              <div className="flex flex-wrap gap-2">
                {sampleQueries.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setMessage(item.query)}
                      className="group flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-800/60 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all text-slate-700 dark:text-slate-300"
                    >
                      <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={loading || !message.trim()}
                className="relative inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-medium text-sm text-white bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600 hover:from-indigo-500 hover:via-indigo-600 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Agents are processing...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Run Multi-Agent Harness</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Error Banner */}
      {error && (
        <div className="rounded-2xl p-4 bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-300 flex items-start gap-3 backdrop-blur-md animate-in fade-in">
          <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm">
            <p className="font-semibold">Workflow Execution Error</p>
            <p className="opacity-90">{error}</p>
            <p className="text-xs text-rose-600 dark:text-rose-400 pt-1">
              Tip: Verify that your FastAPI server is running on port 8080 and that <code className="bg-rose-500/20 px-1 py-0.5 rounded font-mono">GROQ_API_KEY</code> is configured in <code className="bg-rose-500/20 px-1 py-0.5 rounded font-mono">.env</code>.
            </p>
          </div>
        </div>
      )}

      {/* Result Card */}
      {response && (
        <section className="rounded-3xl p-6 sm:p-8 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 shadow-2xl space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200/60 dark:border-slate-800/60">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Final Reviewed Answer
              </h2>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold border uppercase tracking-wider ${getRouteBadgeStyle(
                  response.route
                )}`}
              >
                Route: {response.route || "general"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {response.trace_url && (
                <a
                  href={response.trace_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 transition-colors shadow-sm"
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>LangSmith Trace</span>
                  <ExternalLink className="w-3 h-3 opacity-70" />
                </a>
              )}

              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-emerald-500">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Answer</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Answer Box */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-50/50 via-slate-50/50 to-white dark:from-slate-950/60 dark:via-slate-900/60 dark:to-slate-950/60 border border-indigo-100/80 dark:border-indigo-950/60 text-slate-800 dark:text-slate-200 text-sm leading-relaxed shadow-sm whitespace-pre-wrap">
            {response.answer}
          </div>

          {/* LangSmith Observability & User Evaluation Bar */}
          {response.run_id && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-purple-500/5 border border-purple-500/15 backdrop-blur-md">
              <div className="flex items-center gap-2 text-xs text-purple-900 dark:text-purple-200">
                <Activity className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                <span className="font-semibold">Run ID:</span>
                <code className="px-2 py-0.5 rounded bg-purple-500/10 font-mono text-[11px] text-purple-700 dark:text-purple-300 select-all">
                  {response.run_id}
                </code>
              </div>

              {/* Feedback buttons */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Rate response:
                </span>
                <button
                  onClick={() => handleFeedback(1.0)}
                  disabled={feedbackLoading || feedbackStatus !== null}
                  title="Mark response as helpful (sends positive feedback score to LangSmith)"
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    feedbackStatus === "positive"
                      ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                      : "bg-white/60 dark:bg-slate-800/60 hover:bg-emerald-500/10 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>{feedbackStatus === "positive" ? "Helpful!" : "Helpful"}</span>
                </button>

                <button
                  onClick={() => handleFeedback(0.0)}
                  disabled={feedbackLoading || feedbackStatus !== null}
                  title="Mark response as unhelpful (sends negative feedback score to LangSmith)"
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    feedbackStatus === "negative"
                      ? "bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/30"
                      : "bg-white/60 dark:bg-slate-800/60 hover:bg-rose-500/10 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                  <span>{feedbackStatus === "negative" ? "Not helpful" : "Needs fix"}</span>
                </button>
              </div>
            </div>
          )}

          {/* Harness Execution Trace Stepper */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Harness Execution Trace Log
            </h3>
            <div className="space-y-2">
              {response.trace.map((step, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/70 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800/60 text-xs text-slate-700 dark:text-slate-300"
                >
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold text-[11px] shrink-0 border border-indigo-500/20">
                    {idx + 1}
                  </span>
                  <span className="font-mono text-[11px] sm:text-xs">{step}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

