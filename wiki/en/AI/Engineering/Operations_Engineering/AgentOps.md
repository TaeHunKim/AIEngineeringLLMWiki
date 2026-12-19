---
order: 4
aliases: ["en/ai/engineering/agent_engineering/agent_infrastructure/agentops"]
---

# AgentOps

## Overview

**AgentOps** is the methodology and tooling system for transitioning AI Agents from prototype to production and continuously operating and improving them. It extends the principles of DevOps and MLOps to match the unique complexity of agents — dynamic tool orchestration, non-deterministic execution paths, multi-turn state management.

## The Ops Evolution Chain

(Source: [[en/AI/sources/Agents_Companion_v2|Agents_Companion_v2]])

```
DevOps → MLOps → FMOps → PromptOps → RAGOps → AgentOps
```

AgentOps is a subcategory of **GenAIOps**. Additional management elements compared to previous stages:
- **Tool Management**: Version control, access control, registry for hundreds to thousands of tools
- **Agent Brain Prompt**: Agent-specific system prompt containing goals, persona, and instructions
- **Orchestration**: Inter-agent communication, task delegation, execution coordination
- **Memory**: Short-term in-session + long-term cross-session memory management
- **Task Decomposition**: Decomposing complex goals into executable subtasks

## Unique Operational Challenges of Agents

(Source: [[en/AI/sources/Prototype_to_Production|Prototype_to_Production]])

Unlike traditional software, agents have **autonomous, stateful, dynamic paths**. This is why existing MLOps falls short:

| Challenge | Description | Operational requirement |
|-----------|-------------|------------------------|
| **Dynamic Tool Orchestration** | Different tool selection paths each execution | Robust versioning, access control, granular tracing |
| **Scalable State Management** | Maintaining memory across sessions | Safe and consistent external state storage |
| **Unpredictable Cost & Latency** | Non-deterministic execution paths | Smart budgeting, dynamic caching, cost alerts |

**Real failure cases that occur without production-grade ops**:
- No guardrails → customer service agent offers products for free
- Auth misconfiguration → access to confidential internal DB
- No monitoring → massive unexpected charges accumulate over a weekend
- No continuous evaluation → agent that worked perfectly yesterday suddenly stops

> "Building an agent is easy. Trusting one is hard." — Prototype to Production (Google, 2026)

## 3 Pillars of AgentOps

(Source: [[en/AI/sources/Prototype_to_Production|Prototype_to_Production]])

### Pillar 1: Automated Evaluation

Golden dataset-based quality gate — no version can reach production without passing evaluation.

Why traditional unit tests alone are insufficient: even passing 100 tool unit tests, wrong tool selection or hallucination can still occur. Agents must evaluate the **entire reasoning trajectory**.

3 evaluation components (Source: [[en/AI/sources/Agents_Companion_v2|Agents_Companion_v2]]):
1. **Capabilities** — Does the agent have the intended capabilities?
2. **Trajectory & Tool Use** — Did it select the right tools in the right order?
3. **Final Response** — Does the final response meet expected quality?

6 trajectory evaluation metrics:
- Exact match / In-order match / Any-order match / Precision / Recall / Single-tool use

### Pillar 2: CI/CD Pipeline

```mermaid
flowchart LR
    P1["Phase 1 — Pre-Merge CI<br/>Unit test + linting<br/>Agent quality evaluation"] -->|main branch gating| P2
    P2["Phase 2 — Post-Merge CD Staging<br/>Load test + integration test<br/>Internal dogfooding"] --> P3
    P3["Phase 3 — Gated Production<br/>Product Owner approval<br/>Promote verified artifact to production"]
```

**Safe Rollout 4 strategies**:

| Strategy | Method | Best for |
|----------|--------|---------|
| **Canary** | 1% → gradual expansion | First deployment of new agent version |
| **Blue-Green** | Swap two environments | Needs immediate rollback |
| **A/B Testing** | Compare business metrics | Data-driven decision making |
| **Feature Flags** | Dynamic release after code deploy | Selective user testing |

**Prerequisite**: **Rigorous versioning** of the entire stack — code, prompts, models, tool schemas, memory structures, evaluation datasets — the "undo button" for production.

### Pillar 3: Comprehensive Observability

```mermaid
flowchart TD
    OBS["Comprehensive Observability"] --> LOG["Logs<br/>What happened<br/>Agent decisions and tool call events"]
    OBS --> TRA["Traces<br/>Why it happened<br/>Orchestrator → Sub-Agent → Tool execution trajectory"]
    OBS --> MET["Metrics<br/>How well it did<br/>Task completion rate, cost, latency"]
```

## Observe → Act → Evolve Operating Loop

(Source: [[en/AI/sources/Prototype_to_Production|Prototype_to_Production]])

```mermaid
flowchart LR
    O["Observe<br/>Understand the system via logs, traces, metrics"] --> A
    A["Act<br/>Real-time intervention<br/>circuit breaker, HITL, scaling"] --> E
    E["Evolve<br/>Production data → update evaluation dataset<br/>→ CI/CD → deploy improvements"] --> O
```

**Core value**: Virtuous cycle where every production incident makes the agent stronger = improvement cycle compressed from weeks to hours.

## Tool Selection

Agent operations tools are converging rapidly in features, so choosing by **your organization's constraints** is more practical than by ranking. Instrumenting with the OpenTelemetry GenAI standard makes it easy to switch backends → [[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability & Tracing]]

| Constraint | Candidates |
|---|---|
| LangChain/LangGraph stack | LangSmith |
| Self-hosting / data residency requirements | Langfuse, Arize Phoenix |
| Mixed frameworks, session-replay debugging | AgentOps (agentops.ai) |
| CI/CD-gate-centered evaluation | Braintrust |
| Automating production failures → eval cases | Issue-clustering tools such as Latitude |
| Real-time evaluation of all traffic | Evaluation platforms using lightweight judge models (Galileo, etc.) |

Many tool comparison articles are written by the vendors themselves, so measure instrumentation overhead, cost and retention yourself with a PoC on your own traffic.

## Prototype → Production Transition Checklist

(Source: [[en/AI/sources/Prototype_to_Production|Prototype_to_Production]])

```
□ Build golden dataset + automated evaluation harness
□ Integrate quality gate into CI/CD pipeline
□ Full version control for code, prompts, models, tool schemas
□ Apply 3-layer security (Policy / Guardrail / Continuous Assurance)
□ Choose observability stack and complete instrumentation
□ Decide on safe rollout strategy (Canary recommended)
□ Set cost alerts (hourly thresholds)
□ Define HITL escalation paths
□ Build production data → evaluation dataset update loop
```

## Role in AI Engineering

AgentOps is the operational backbone that makes the difference between an agent that works in a demo and one that can be trusted in production. The key insight: the Observe→Act→Evolve loop means every production incident should make the next version of the agent stronger. Without this closed loop, teams end up fire-fighting the same failure modes repeatedly.

## Related Concepts
[[en/AI/Engineering/Operations_Engineering/Production_Operations|Production Operations]] · [[en/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability & Tracing]] · [[en/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]]

## Sources

- [[en/AI/sources/Prototype_to_Production|Prototype_to_Production]] (Google, first published Nov 2025 → updated May 2026)
- [[en/AI/sources/Agents_Companion_v2|Agents_Companion_v2]] (Google Kaggle, 2025)
- Latitude "Best AI Agent Observability Tools in 2026" (2026-03, vendor-written comparison) — [latitude.so](https://latitude.so/blog/best-ai-agent-observability-tools-2026-comparison)
- MLflow "Top 5 LLM and Agent Observability Tools in 2026" — [mlflow.org](https://mlflow.org/top-5-agent-observability-tools/)
