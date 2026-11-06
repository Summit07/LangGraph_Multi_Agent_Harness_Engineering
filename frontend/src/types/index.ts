export interface ChatRequest {
  message: string;
  session_id?: string;
}

export interface ChatResponse {
  route: string;
  answer: string;
  trace: string[];
  run_id?: string | null;
  trace_url?: string | null;
}

export interface HealthResponse {
  status: string;
  version: string;
  groq_api_key_configured: boolean;
  model: string;
  langsmith_configured?: boolean;
  langsmith_tracing?: boolean;
  langsmith_project?: string;
}

export interface FeedbackRequest {
  run_id: string;
  score: number;
  key?: string;
  comment?: string;
}

export interface FeedbackResponse {
  success: boolean;
  run_id: string;
  feedback_id?: string | null;
  key: string;
  score: number;
  error?: string | null;
}

export interface ObservabilityStatusResponse {
  configured: boolean;
  tracing_enabled: boolean;
  project: string;
  endpoint: string;
  environment: string;
}

export interface GuardrailRequest {
  question: string;
}

export interface GuardrailResponse {
  blocked: boolean;
  final_answer: string | null;
  trace: string[];
}

export interface RouterRequest {
  question: string;
}

export interface RouterResponse {
  route: string;
  trace: string[];
}

export interface AgentDirectRequest {
  question: string;
}

export interface AgentDirectResponse {
  agent: string;
  answer: string;
}

export interface ReviewerRequest {
  question: string;
  draft: string;
}

export interface ReviewerResponse {
  final_answer: string;
}

export interface ApiError {
  detail: string;
}

