export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  route: string;
  answer: string;
  trace: string[];
}

export interface HealthResponse {
  status: string;
  version: string;
  groq_api_key_configured: boolean;
  model: string;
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

