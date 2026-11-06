import {
  ChatRequest,
  ChatResponse,
  HealthResponse,
  GuardrailRequest,
  GuardrailResponse,
  RouterRequest,
  RouterResponse,
  AgentDirectRequest,
  AgentDirectResponse,
  ReviewerRequest,
  ReviewerResponse,
  FeedbackRequest,
  FeedbackResponse,
  ObservabilityStatusResponse,
} from "../types";

const getBaseUrl = (): string => {
  // If running in browser, preference is to use /backend-api rewrite to avoid CORS
  if (typeof window !== "undefined") {
    // If a custom NEXT_PUBLIC_API_URL is provided, we can use it, else use proxy rewrite
    return process.env.NEXT_PUBLIC_API_URL || "/backend-api";
  }
  // Server-side default
  const serverUrl =
    process.env.FASTAPI_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:8080/api";
  return serverUrl.endsWith("/api") ? serverUrl : `${serverUrl.replace(/\/+$/, "")}/api`;
};

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let errorMessage = `API request failed with status ${res.status}`;
    try {
      const errorJson = await res.json();
      if (errorJson && errorJson.detail) {
        errorMessage = errorJson.detail;
      }
    } catch {
      // ignore json parse error
    }
    throw new Error(errorMessage);
  }
  return res.json() as Promise<T>;
}

export const api = {
  async getHealth(): Promise<HealthResponse> {
    const base = getBaseUrl();
    const res = await fetch(`${base}/health`, {
      method: "GET",
      cache: "no-store",
    });
    return handleResponse<HealthResponse>(res);
  },

  async sendChat(message: string, sessionId?: string): Promise<ChatResponse> {
    const base = getBaseUrl();
    const payload: ChatRequest = { message, session_id: sessionId };
    const res = await fetch(`${base}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return handleResponse<ChatResponse>(res);
  },

  async checkGuardrail(question: string): Promise<GuardrailResponse> {
    const base = getBaseUrl();
    const payload: GuardrailRequest = { question };
    const res = await fetch(`${base}/guardrail/check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return handleResponse<GuardrailResponse>(res);
  },

  async classifyRoute(question: string): Promise<RouterResponse> {
    const base = getBaseUrl();
    const payload: RouterRequest = { question };
    const res = await fetch(`${base}/router/classify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return handleResponse<RouterResponse>(res);
  },

  async queryAgent(
    agentType: "technical" | "billing" | "general",
    question: string
  ): Promise<AgentDirectResponse> {
    const base = getBaseUrl();
    const payload: AgentDirectRequest = { question };
    const res = await fetch(`${base}/agents/${agentType}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return handleResponse<AgentDirectResponse>(res);
  },

  async reviewDraft(
    question: string,
    draft: string
  ): Promise<ReviewerResponse> {
    const base = getBaseUrl();
    const payload: ReviewerRequest = { question, draft };
    const res = await fetch(`${base}/agents/reviewer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return handleResponse<ReviewerResponse>(res);
  },

  async sendFeedback(payload: FeedbackRequest): Promise<FeedbackResponse> {
    const base = getBaseUrl();
    const res = await fetch(`${base}/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return handleResponse<FeedbackResponse>(res);
  },

  async getObservabilityStatus(): Promise<ObservabilityStatusResponse> {
    const base = getBaseUrl();
    const res = await fetch(`${base}/observability/status`, {
      method: "GET",
      cache: "no-store",
    });
    return handleResponse<ObservabilityStatusResponse>(res);
  },
};

