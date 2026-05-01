# Decision Chamber

![Decision Chamber main interface](docs/main.png)

**Decision Chamber** is a full-stack AI system for visualizing multi-agent reasoning in real time.

The product takes a single user question, routes it through a fixed council of specialized agents, synthesizes the outputs through a judge, computes a council vote, and produces a final answer with visible provenance, dissent, confidence, and replayable execution state.

this project explores:

- LLM orchestration
- structured output handling
- inference provider integration
- backend workflow design
- streaming systems
- shared type-safe contracts
- product-grade frontend implementation

## AI Engineer / Full-Stack AI Engineer Summary

**Designed and built a multi-agent AI application that combines real-time orchestration, structured model outputs, streaming backend infrastructure, and an interactive 3D frontend for explainable decision-making.**

What this project demonstrates:

- Built a **multi-stage inference pipeline** with parallel specialist agents, judge synthesis, deterministic council voting, and final answer generation.
- Implemented **LLM provider integration with Ollama** supporting local and cloud targets, per-run API keys, model selection, temperature control, and thinking-mode configuration.
- Designed **shared TypeScript contracts** across client and server for runs, events, agent outputs, judge outputs, council state, and final answers.
- Built an **SSE-driven backend** that emits live run state for frontend replay and observability.
- Added **structured JSON extraction and validation-aware parsing** for model responses instead of treating LLM output as freeform text.
- Separated **render state from orchestration logic**, keeping the 3D chamber purely presentational while backend and workflow layers own business behavior.
- Created both a **deterministic simulation mode** for reliable demos and a **live model execution mode** for real inference.

## Why This Project Is Strong Engineering Signal

Most LLM demos stop at “send prompt, render answer.”

This project goes further:

- It treats AI output as a workflow, not a single completion.
- It treats explainability as a product feature, not a debug afterthought.
- It treats inference settings, provider targeting, and event delivery as part of the application contract.
- It shows the ability to build the **backend system**, the **frontend interface**, and the **product model** at the same time.

For hiring purposes, that matters because it demonstrates practical ability in both:

- **AI systems engineering**
- **shipping user-facing software around AI systems**

## System Overview

```text
User Prompt
   ↓
Run Creation API
   ↓
10 Parallel Agent Calls
   ↓
Judge Synthesis
   ↓
Deterministic Council Vote
   ↓
Final Answer Generation
   ↓
SSE Event Stream
   ↓
3D Chamber + Inspector Panels + Replay Timeline
```

## Technical Highlights

### AI and orchestration

- Fixed 10-agent council with role-specific reasoning lenses
- Judge stage that synthesizes consensus, strongest arguments, dissent, and risk
- Deterministic council vote calculation from structured agent outputs
- Final answer generation with caveats, minority report, and confidence
- Local demo path for deterministic playback
- Live Ollama execution path for real inference

### Backend engineering

- Express-based orchestration API
- In-memory run lifecycle management
- Server-Sent Events for live updates
- Shared run snapshot assembly
- Immediate error propagation for provider/model failures
- Cloud vs local Ollama targeting with explicit request configuration

### LLM integration

- Direct Ollama `chat` API integration
- Support for:
  - `http://localhost:11434/api`
  - `https://ollama.com/api`
- Bearer-token auth for cloud runs
- Per-run model selection
- Per-run temperature selection
- Per-run thinking mode control
- Structured JSON parsing from model responses for:
  - agent outputs
  - judge outputs
  - final answers

### Frontend engineering

- React 19 + TypeScript
- React Three Fiber + Drei + Three.js
- Zustand store for run state, replay state, and provider settings
- Replay timeline with stored workflow events
- Dense control surface for prompt input, inference settings, and run inspection
- 3D visualization that reflects workflow state without owning workflow logic

## Architecture Principle

The core rule in this project is simple:

**the chamber renders state, but does not decide state.**

That separation keeps the product maintainable and makes the system easier to evolve toward:

- different providers
- stronger orchestration logic
- persistent storage
- evaluation pipelines
- production-grade observability

## Stack

- React
- TypeScript
- Vite
- Three.js
- React Three Fiber
- Drei
- Zustand
- Express
- Ollama API
- Server-Sent Events

## Notable Files

- [src/lib/decision/workflow.ts](/Users/marnuscoetzee/Desktop/visual-counsel/src/lib/decision/workflow.ts)  
  Shared workflow logic, council vote calculation, deterministic scenario generation, and snapshot assembly.

- [server/index.ts](/Users/marnuscoetzee/Desktop/visual-counsel/server/index.ts)  
  Backend orchestration API, run lifecycle handling, and SSE event delivery.

- [server/ollama.ts](/Users/marnuscoetzee/Desktop/visual-counsel/server/ollama.ts)  
  Ollama integration layer, target-aware request construction, thinking-mode handling, and structured JSON parsing.

- [src/lib/state/chamberStore.ts](/Users/marnuscoetzee/Desktop/visual-counsel/src/lib/state/chamberStore.ts)  
  Frontend execution mode switching, replay state, and per-run Ollama settings.

- [src/components/scene/DecisionChamberScene.tsx](/Users/marnuscoetzee/Desktop/visual-counsel/src/components/scene/DecisionChamberScene.tsx)  
  3D chamber renderer and interaction layer.

- [src/components/layout/AppShell.tsx](/Users/marnuscoetzee/Desktop/visual-counsel/src/components/layout/AppShell.tsx)  
  Main operator UI, settings controls, inspector views, and timeline shell.

## Local Development

Install dependencies:

```bash
rtk npm install
```

Start the backend:

```bash
rtk npm run dev:server
```

Start the frontend:

```bash
rtk npm run dev:client
```

Type-check:

```bash
rtk npm run typecheck
```

Production build:

```bash
rtk npm run build
```

## Closing Note

This project is not just a visual demo.

It is a compact example of full-stack AI engineering: define the workflow, model the contracts, orchestrate the inference, stream the state, expose the reasoning, and wrap the whole thing in a product interface that makes the system legible to real users.
