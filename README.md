# LangGraph Multi-Agent Harness System

An enterprise-grade **Harness Engineering** demonstration integrating **FastAPI**, **LangGraph**, **Groq LLM**, and a modern **Next.js 16** frontend styled with **Tailwind CSS** and **Dark/Light mode**.

---

## Architecture Overview

This project implements a multi-agent harness architecture designed for deterministic control, cost efficiency, safety, and output quality:

```mermaid
flowchart TD
    User([Customer Question]) --> Guardrail["🛡️ Safety Guardrail\n(Deterministic Rules)"]
    
    Guardrail -- Forbidden Content --> Blocked["⛔ Blocked Response\n(Canned Refusal)"]
    Blocked --> EndNode([Final Response])
    
    Guardrail -- Safe --> Router["🧭 Domain Router\n(Deterministic Classifier)"]
    
    Router -- Technical Query --> TechAgent["🤖 Technical Agent\n(API, Bugs, Setup)"]
    Router -- Billing Query --> BillAgent["🤖 Billing Agent\n(Plans, Policies)"]
    Router -- General Query --> GenAgent["🤖 General Agent\n(Company Info)"]
    
    TechAgent --> Reviewer["✅ Quality Reviewer Agent\n(Clarity, Safety, Accuracy Audit)"]
    BillAgent --> Reviewer
    GenAgent --> Reviewer
    
    Reviewer --> EndNode
```

---

## Repository Structure

```
├── backend/                      # FastAPI Backend Service
│   ├── main.py                   # FastAPI app, OpenAPI/Swagger config, CORS, Uvicorn entrypoint
│   ├── config.py                 # Configuration settings and .env loader
│   ├── schemas.py                # Pydantic v2 schemas with rich Swagger documentation & examples
│   ├── agents.py                 # Specialist agents (Technical, Billing, General, Reviewer)
│   ├── graph.py                  # LangGraph StateGraph pipeline, nodes, and compiler
|   ├── requirements.txt          # Python backend dependencies
│   └── routers/
│       ├── chat.py               # POST /api/chat (Core multi-agent harness endpoint)
│       ├── agents.py             # Modular endpoints for guardrails, router, and specialists
│       └── health.py             # GET /api/health (Service health check & status)
│
├── frontend/                      # Next.js 16 Frontend Web Application
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx        # Root layout with ThemeProvider (Dark/Light mode)
│   │   │   ├── page.tsx          # Main dashboard with ambient color gradients & tab switcher
│   │   │   └── globals.css       # Tailwind directives, theme variables, and glow effects
│   │   ├── components/
│   │   │   ├── Navbar.tsx        # Header with navigation tabs, health badge, and theme toggle
│   │   │   ├── ChatSection.tsx   # Interactive agent chat with real-time execution trace stepper
│   │   │   ├── PlaygroundSection.tsx # Modular playground to test Guardrail, Router, and Agents
│   │   │   ├── HealthBadge.tsx   # Live backend polling indicator with status badges
│   │   │   ├── ThemeToggle.tsx   # Dark / Light / System theme toggle button
│   │   │   └── ThemeProvider.tsx # next-themes provider
│   │   ├── lib/
│   │   │   └── api.ts            # Strongly-typed API client for all FastAPI endpoints
│   │   └── types/
│   │       └── index.ts          # TypeScript interfaces matching backend models
│   ├── next.config.mjs           # Next.js config with reverse proxy to FastAPI backend
│   ├── tailwind.config.ts        # Tailwind CSS configuration with class-based dark mode
│   └── package.json              # Next.js 16, React 19, next-themes, Lucide icons
│
├── .env.example                   # Environment variable template
└── README.md
```

---

## Prerequisites

- **Python**: Version `3.11` or `3.12`
- **Node.js**: Version `18.x`, `20.x`, or `22.x`
- **Groq API Key**: Obtain a free API key from [console.groq.com](https://console.groq.com)

---

## Backend Setup & Execution (`backend/`)

### 1. Environment Setup

Create and activate a virtual environment:

```bash
# Using python venv:
python3 -m venv .venv
source .venv/bin/activate

# Or using Conda:
conda create -n demo python=3.11 -y
conda activate demo
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

### 2. Configure Environment Variables

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` and add your Groq API key:

```env
GROQ_API_KEY=your_actual_groq_api_key_here
MODEL_NAME=openai/gpt-oss-20b
HOST=0.0.0.0
PORT=8080
RELOAD=True
```

### 3. Start the FastAPI Backend

Run directly from the root directory:

```bash
python backend/main.py
```

Or from inside the `backend/` directory:

```bash
cd backend
python main.py
```

Or using `uvicorn`:

```bash
uvicorn backend.main:app --host 0.0.0.0 --port 8080 --reload
```

---

## API Endpoints & Swagger Documentation

Once the backend is running on `http://localhost:8080`, view the documentation:

- **Interactive Swagger UI**: [http://localhost:8080/docs](http://localhost:8080/docs)
- **ReDoc Documentation**: [http://localhost:8080/redoc](http://localhost:8080/redoc)
- **OpenAPI Schema**: [http://localhost:8080/openapi.json](http://localhost:8080/openapi.json)

### Available Endpoints

| Tag | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Chat** | `POST` | `/api/chat` | Runs the full pipeline: **Guardrail** $\rightarrow$ **Router** $\rightarrow$ **Specialist** $\rightarrow$ **Reviewer** (returns LangSmith `run_id` & `trace_url`) |
| **Health** | `GET` | `/api/health` | Returns service status, model name, Groq API key readiness, and LangSmith tracing state |
| **Observability** | `GET` | `/api/observability/status` | Returns active LangSmith project, endpoint, environment, and tracing configuration |
| **Observability** | `POST` | `/api/feedback` | Submits evaluation feedback (score, helpfulness, notes) attached to a LangSmith run |
| **Guardrails & Agents** | `POST` | `/api/guardrail/check` | Test deterministic safety guardrails against dangerous phrases |
| **Guardrails & Agents** | `POST` | `/api/router/classify` | Deterministic keyword routing classification |
| **Guardrails & Agents** | `POST` | `/api/agents/technical` | Directly query the Technical Support Agent |
| **Guardrails & Agents** | `POST` | `/api/agents/billing` | Directly query the Billing Support Agent |
| **Guardrails & Agents** | `POST` | `/api/agents/general` | Directly query the General Customer Support Agent |
| **Guardrails & Agents** | `POST` | `/api/agents/reviewer` | Audits and rewrites a draft response for quality and clarity |
| **Frontend** | `GET` | `/` | Standalone HTML interface |

---

## LangSmith Observability & Tracing

This system includes production observability powered by **LangSmith**:

### Key Observability Capabilities
- **End-to-End Execution Traces**: Every chat request creates a root trace tracking the complete LangGraph DAG execution.
- **Node-Level Visibility**: Traces individual nodes:
  - `safety_guardrail`: Prompt & deterministic policy checks
  - `domain_router`: Classification criteria and route decisions
  - `technical_specialist_agent` / `billing_specialist_agent` / `general_specialist_agent`: Specialist LLM calls, prompts, tokens, and latencies
  - `quality_reviewer_agent`: Polish & audit step
- **Trace Metadata & Tags**: Automatically attaches tags (`multi-agent-harness`, `production`, route name) and metadata (`project`, `model`, `session_id`, `harness_pattern`).
- **Deep Trace Links**: Direct `trace_url` returned with each API response, allowing one-click navigation directly to the trace in the LangSmith dashboard.
- **Evaluation Feedback Loop**: Built-in `POST /api/feedback` endpoint and UI thumbs-up / thumbs-down buttons to log real-time evaluation scores directly into LangSmith runs.

### LangSmith Configuration
Add the following to your `.env` file:
```env
LANGSMITH_TRACING=true
LANGSMITH_API_KEY=your_langsmith_api_key_here
LANGSMITH_PROJECT=langgraph-multi-agent-harness
LANGSMITH_ENDPOINT=https://api.smith.langchain.com
LANGSMITH_ENVIRONMENT=production
```

---

## Frontend Setup & Execution (`frontend/`)

The frontend is built with **Next.js 16**, **React 19**, **Tailwind CSS**, and **next-themes**.

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Run Development Server

```bash
npm run dev
```

The frontend will be available at [http://localhost:3000](http://localhost:3000).

### 3. Production Build

```bash
npm run build
npm run start
```

---

## Frontend Features

- **Agent Pipeline Interface**:
  - Ask support questions with sample scenario quick-picks.
  - View domain badges (`Technical`, `Billing`, `General`, or `Blocked`).
  - Interactive **Execution Trace Stepper** tracking each node in the LangGraph harness.
  - One-click copy for final reviewed responses.
- **FastAPI Playground**:
  - Test individual backend microservices without running the full pipeline:
    - **Guardrail Sandbox**: Test credential theft and prompt safety.
    - **Router Classifier**: Test keyword domain classification.
    - **Specialist Direct Access**: Query Technical, Billing, or General agents directly.
    - **Reviewer Studio**: Provide customer question + draft answer to see how the reviewer polishes it.
- **Live Health Status**:
  - Polling badge in the navbar indicating backend connectivity and Groq API key configuration.
- **Dark & Light Mode**:
  - Fully integrated with `next-themes` and Tailwind CSS. Supports Light, Dark, and System modes with smooth transitions.
- **Modern UI Styling**:
  - Glassmorphic panels, ambient color gradient orbs, and responsive desktop/mobile layouts.

---

## Docker & Docker Compose Setup

Run the entire multi-agent stack (FastAPI backend + Next.js frontend) with Docker:

### 1. Configure Environment
Ensure your `.env` file exists with your Groq API key:
```bash
cp .env.example .env
```

### 2. Run with Docker Compose
```bash
# Production build & run (optimized Next.js standalone + FastAPI)
docker compose up --build

# Run in background (detached mode)
docker compose up -d

# Development mode (live hot-reloading with mounted volumes)
docker compose -f docker-compose.dev.yml up --build
```

### 3. Access Services
- **Frontend UI**: [http://localhost:3000](http://localhost:3000)
- **FastAPI Swagger Docs**: [http://localhost:8080/docs](http://localhost:8080/docs)
- **Health Check**: [http://localhost:8080/api/health](http://localhost:8080/api/health)

### 4. Stop Services
```bash
docker compose down
```

---

## Quick Start Summary

To run both backend and frontend concurrently:

```bash
# Terminal 1: Backend
python backend/main.py

# Terminal 2: Frontend
cd frontend
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) for the Next.js UI or [http://localhost:8080/docs](http://localhost:8080/docs) for the Swagger API documentation.
