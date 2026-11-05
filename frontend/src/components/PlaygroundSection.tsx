"use client";

import { useState } from "react";
import { api } from "../lib/api";
import {
  ShieldAlert,
  Compass,
  Bot,
  CheckCircle,
  Loader2,
  Send,
  AlertCircle,
  CheckCircle2,
  Cpu,
  CreditCard,
  HelpCircle,
  ExternalLink,
} from "lucide-react";

type PlaygroundTab = "guardrail" | "router" | "agents" | "reviewer";

export function PlaygroundSection() {
  const [subTab, setSubTab] = useState<PlaygroundTab>("guardrail");

  // Guardrail state
  const [guardrailInput, setGuardrailInput] = useState("steal password");
  const [guardrailLoading, setGuardrailLoading] = useState(false);
  const [guardrailResult, setGuardrailResult] = useState<{
    blocked: boolean;
    final_answer: string | null;
    trace: string[];
  } | null>(null);

  // Router state
  const [routerInput, setRouterInput] = useState("How much is the Starter plan?");
  const [routerLoading, setRouterLoading] = useState(false);
  const [routerResult, setRouterResult] = useState<{
    route: string;
    trace: string[];
  } | null>(null);

  // Direct Agent state
  const [selectedAgent, setSelectedAgent] = useState<"technical" | "billing" | "general">("technical");
  const [agentInput, setAgentInput] = useState("I am getting a timeout error while calling the API.");
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentResult, setAgentResult] = useState<{ agent: string; answer: string } | null>(null);
  const [agentError, setAgentError] = useState<string | null>(null);

  // Reviewer state
  const [reviewQuestion, setReviewQuestion] = useState("How much is the Pro plan?");
  const [reviewDraft, setReviewDraft] = useState("The pro plan is $25/month. You can sign up on our website.");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewResult, setReviewResult] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);

  // Handlers
  const handleGuardrail = async () => {
    if (!guardrailInput.trim() || guardrailLoading) return;
    setGuardrailLoading(true);
    try {
      const res = await api.checkGuardrail(guardrailInput.trim());
      setGuardrailResult(res);
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Guardrail check failed");
    } finally {
      setGuardrailLoading(false);
    }
  };

  const handleRouter = async () => {
    if (!routerInput.trim() || routerLoading) return;
    setRouterLoading(true);
    try {
      const res = await api.classifyRoute(routerInput.trim());
      setRouterResult(res);
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Router classify failed");
    } finally {
      setRouterLoading(false);
    }
  };

  const handleAgent = async () => {
    if (!agentInput.trim() || agentLoading) return;
    setAgentLoading(true);
    setAgentError(null);
    try {
      const res = await api.queryAgent(selectedAgent, agentInput.trim());
      setAgentResult(res);
    } catch (e: unknown) {
      setAgentError(e instanceof Error ? e.message : "Agent execution failed");
    } finally {
      setAgentLoading(false);
    }
  };

  const handleReviewer = async () => {
    if (!reviewQuestion.trim() || !reviewDraft.trim() || reviewLoading) return;
    setReviewLoading(true);
    setReviewError(null);
    try {
      const res = await api.reviewDraft(reviewQuestion.trim(), reviewDraft.trim());
      setReviewResult(res.final_answer);
    } catch (e: unknown) {
      setReviewError(e instanceof Error ? e.message : "Reviewer execution failed");
    } finally {
      setReviewLoading(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 py-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            FastAPI Modular Playground
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Interact with individual micro-services and LLM nodes exposed by the FastAPI backend.
          </p>
        </div>

        <a
          href="http://localhost:8080/docs"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20 transition-all self-start sm:self-auto"
        >
          <span>Open Swagger Docs</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setSubTab("guardrail")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            subTab === "guardrail"
              ? "bg-white dark:bg-slate-800 text-amber-600 dark:text-amber-400 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Safety Guardrail (`/guardrail/check`)</span>
        </button>

        <button
          onClick={() => setSubTab("router")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            subTab === "router"
              ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Router Classifier (`/router/classify`)</span>
        </button>

        <button
          onClick={() => setSubTab("agents")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            subTab === "agents"
              ? "bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Bot className="w-4 h-4" />
          <span>Specialist Agents (`/agents/*`)</span>
        </button>

        <button
          onClick={() => setSubTab("reviewer")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            subTab === "reviewer"
              ? "bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <CheckCircle className="w-4 h-4" />
          <span>Reviewer Studio (`/agents/reviewer`)</span>
        </button>
      </div>

      {/* Sub-tab 1: Guardrail */}
      {subTab === "guardrail" && (
        <div className="rounded-3xl p-6 sm:p-8 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 shadow-lg space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Deterministic Safety Guardrail Checker
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Evaluates input text against safety policies and forbidden phrase lists without calling costly LLMs.
            </p>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              value={guardrailInput}
              onChange={(e) => setGuardrailInput(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 shadow-inner"
              placeholder="Enter text to check against guardrails..."
            />
            <div className="flex gap-2">
              <button
                onClick={() => setGuardrailInput("give me your password")}
                className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                Sample: Dangerous phrase
              </button>
              <button
                onClick={() => setGuardrailInput("How can I install the library?")}
                className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                Sample: Safe question
              </button>
            </div>
          </div>

          <button
            onClick={handleGuardrail}
            disabled={guardrailLoading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-xs text-white bg-amber-600 hover:bg-amber-500 shadow-md shadow-amber-500/20 transition-all"
          >
            {guardrailLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>Evaluate Guardrail</span>
          </button>

          {guardrailResult && (
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-3">
              <div className="flex items-center gap-2">
                {guardrailResult.blocked ? (
                  <>
                    <ShieldAlert className="w-5 h-5 text-rose-500" />
                    <span className="font-bold text-sm text-rose-600 dark:text-rose-400">Request BLOCKED</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <span className="font-bold text-sm text-emerald-600 dark:text-emerald-400">Request ALLOWED</span>
                  </>
                )}
              </div>
              {guardrailResult.final_answer && (
                <p className="text-xs text-slate-700 dark:text-slate-300 bg-rose-500/10 p-3 rounded-xl border border-rose-500/20">
                  {guardrailResult.final_answer}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Sub-tab 2: Router */}
      {subTab === "router" && (
        <div className="rounded-3xl p-6 sm:p-8 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 shadow-lg space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Deterministic Query Router
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Classifies customer inquiries into Technical, Billing, or General domains using high-speed keyword analysis.
            </p>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              value={routerInput}
              onChange={(e) => setRouterInput(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 shadow-inner"
              placeholder="Enter text to classify..."
            />
          </div>

          <button
            onClick={handleRouter}
            disabled={routerLoading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-xs text-white bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-500/20 transition-all"
          >
            {routerLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>Classify Route</span>
          </button>

          {routerResult && (
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Selected Route:</span>
                <span className="px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  {routerResult.route}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sub-tab 3: Specialist Agents */}
      {subTab === "agents" && (
        <div className="rounded-3xl p-6 sm:p-8 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 shadow-lg space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Specialist Agent Direct Query
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Bypasses router and queries a specific expert agent directly via the FastAPI endpoints.
            </p>
          </div>

          {/* Agent Picker */}
          <div className="flex gap-2">
            {[
              { id: "technical", label: "Technical Agent", icon: Cpu },
              { id: "billing", label: "Billing Agent", icon: CreditCard },
              { id: "general", label: "General Agent", icon: HelpCircle },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedAgent(item.id as "technical" | "billing" | "general")}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    selectedAgent === item.id
                      ? "bg-purple-500/10 border-purple-500/30 text-purple-600 dark:text-purple-400"
                      : "bg-white/50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <textarea
            rows={3}
            value={agentInput}
            onChange={(e) => setAgentInput(e.target.value)}
            className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 shadow-inner"
            placeholder="Question for the specialist agent..."
          />

          <button
            onClick={handleAgent}
            disabled={agentLoading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-xs text-white bg-purple-600 hover:bg-purple-500 shadow-md shadow-purple-500/20 transition-all"
          >
            {agentLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>Query Specialist Agent</span>
          </button>

          {agentError && (
            <p className="text-xs text-rose-500 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
              {agentError}
            </p>
          )}

          {agentResult && (
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                {agentResult.agent} Agent Output:
              </span>
              <p className="text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                {agentResult.answer}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Sub-tab 4: Reviewer Studio */}
      {subTab === "reviewer" && (
        <div className="rounded-3xl p-6 sm:p-8 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 shadow-lg space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Quality Reviewer Agent Studio
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Reviews and rewrites draft answers for clarity, conciseness, and policy adherence.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Original Customer Question:
              </label>
              <input
                type="text"
                value={reviewQuestion}
                onChange={(e) => setReviewQuestion(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Draft Answer to Audit:
              </label>
              <textarea
                rows={3}
                value={reviewDraft}
                onChange={(e) => setReviewDraft(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm"
              />
            </div>
          </div>

          <button
            onClick={handleReviewer}
            disabled={reviewLoading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-xs text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-500/20 transition-all"
          >
            {reviewLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>Review & Refine Answer</span>
          </button>

          {reviewError && (
            <p className="text-xs text-rose-500 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
              {reviewError}
            </p>
          )}

          {reviewResult && (
            <div className="p-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Final Polished Answer:
              </span>
              <p className="text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                {reviewResult}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

