---
order: 5
aliases: ["en/ai/engineering/agent_engineering/agent_infrastructure/durable_execution"]
---

# Durable Execution

## Overview

**Durable Execution** is a distributed execution model that guarantees a workflow survives process crashes, network timeouts, rolling deployments, and hours- or days-long human approval pauses without losing state or repeating completed work. As AI systems move beyond single-turn chat into multi-step tool chains and long-running background agents, durable execution has become a core production infrastructure layer.

## Why AI Agents Need Durable Execution

Running long-horizon agent loops on ordinary web servers or short-lived serverless functions exposes three recurring failure modes:

1. **Token Re-billing and Latency Spikes**: If a 10-step agent workflow crashes at step 9 due to a transient network error or container restart, running without durable state forces steps 1–8 of expensive LLM and tool calls to re-execute from scratch.
2. **Duplicate Side Effects**: Retrying non-idempotent tool calls—sending emails, charging cards, mutating database rows—without recorded execution boundaries causes real-world operational incidents.
3. **Long-Wait Resource Waste and Lost Sessions**: Holding worker memory and threads open while waiting hours or days for Human-in-the-Loop (HITL) approval or external webhooks wastes compute and breaks across deployments.

## Core Mechanisms

```mermaid
flowchart LR
    W["Agent Workflow<br/>(Deterministic Control Flow)"] --> S1["Activity 1: LLM Call"]
    S1 -->|Record Result| J[("Execution Journal<br/>(Persistent Event Log)")]
    J --> S2["Activity 2: Tool Call"]
    S2 -->|Record Result| J
    J --> WAIT["Zero-Resource Sleep<br/>(HITL Approval / Webhook Wait)"]
    WAIT -->|Replay on Signal| S3["Activity 3: Next Action"]
```

- **Execution Journaling & Deterministic Replay**: Every LLM call and tool invocation (Activity/Step) has its inputs and outputs persisted in an append-only event log. On worker recovery, the engine replays workflow code from the start, immediately returning memoized results from the journal for completed steps instead of re-invoking external APIs.
- **Determinism Boundary**: Because workflow orchestration code must follow identical branches during replay, all non-deterministic operations (LLM generation, clocks, random numbers, network I/O) are isolated inside journaled Activity boundaries.
- **Zero-Resource Suspension**: When waiting for human input, webhooks, or scheduled timers, workers suspend cleanly (scale-to-zero) and resume only when the awaited signal arrives.
- **Idempotency and Compensation**: Even though a durable engine skips already-recorded steps, a timeout right after an external API commits can still trigger a retry. External writes therefore pair durable execution with business-level idempotency keys or Saga compensation handlers (→ [[en/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool Use & Function Calling]]).

## Major Engines Comparison

| Engine                | Architectural Model                                  | State Backend                                    | Strengths                                                                                                 | Trade-offs                                                                   |
| --------------------- | ---------------------------------------------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| **Temporal**          | Central server + worker pools (Event History Replay) | Dedicated cluster (PostgreSQL / Cassandra, etc.) | Battle-tested scale, multi-language SDKs, integrations with LangGraph, OpenAI Agents SDK, and Pydantic AI | Dedicated cluster operational overhead; strict determinism rules             |
| **Restate**           | Single Rust binary + **Virtual Objects**             | Built-in distributed log                         | Per-key serialized state (maps naturally to agent threads), serverless suspension                         | Source-available BSL 1.1 license; smaller ecosystem than Temporal            |
| **DBOS**              | Embedded library (Zero-Server)                       | Existing **PostgreSQL / SQLite**                 | Checkpoints code directly via DB transactions with no extra orchestrator cluster                          | Less tailored to massive multi-node queuing than dedicated engines           |
| **Inngest / Hatchet** | Event- and queue-driven step functions               | Managed cloud / self-hosted                      | Smooth TypeScript/Python web backend integration, built-in concurrency and rate limiting                  | Optimized for event-driven pipelines over complex distributed state machines |

## Layer Separation: Combining with Agent Frameworks

Production architectures separate **reasoning and graph logic** from **state lifecycle and crash recovery**:

```
Upper Layer (Agent / Orchestration Framework):
  LangGraph, Pydantic AI, OpenAI Agents SDK, Claude Agent SDK
  → Prompts, tool routing, sub-agent delegation, conversation state schema

Lower Layer (Durable Execution Engine):
  Temporal, Restate, DBOS, Inngest
  → Crash recovery, LLM/tool memoization, exponential backoff retries, multi-day timers & signals
```

```python
# Conceptual pattern wrapping non-deterministic LLM calls in Temporal Activities
from datetime import timedelta
from temporalio import activity, workflow


@activity.defn
async def call_llm_step(prompt: str) -> str:
    # Automatically retried on failure; memoized in the event journal once complete
    return await run_model(prompt)


@workflow.defn
class ApprovalAgentWorkflow:
    def __init__(self) -> None:
        self._approved = False

    @workflow.signal
    def approve(self) -> None:
        self._approved = True

    @workflow.run
    async def run(self, task: str) -> str:
        plan = await workflow.execute_activity(
            call_llm_step,
            task,
            start_to_close_timeout=timedelta(seconds=60),
        )
        # Sleeps with zero compute footprint until the approval signal arrives
        await workflow.wait_condition(lambda: self._approved)
        return await workflow.execute_activity(
            call_llm_step,
            f"Execute approved plan: {plan}",
            start_to_close_timeout=timedelta(seconds=120),
        )
```

For single-node or short interactive sessions, [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|LangGraph]]'s built-in PostgreSQL checkpointer and `interrupt()` are often sufficient. When running thousands of long-lived sessions across distributed workers that must survive rolling restarts and upstream outages without duplicate charges, pair the agent framework with a dedicated durable execution engine underneath.

## Boundary Clarification

| Document                                                                                        | Scope                                                                              |
| ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **This document (Durable Execution)**                                                           | Journaling, replay, memoization mechanics and selecting Temporal, Restate, or DBOS |
| [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph\|LangGraph]]                   | Application-level state graphs, checkpointers, and `interrupt()` control flow      |
| [[en/AI/Engineering/Operations_Engineering/Agent_Deployment\|Agent Deployment]]                 | Enterprise deployment platform pillars (Runtime, Gateway, Registry, Identity)      |
| [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents\|Background Agents]] | Async, parallel, and proactive agent UX (triggers, approval gates, notifications)  |
| [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human-in-the-Loop]]                  | Human oversight patterns (Breakpoints, Edit & Continue, Time Travel)               |

## Role in AI Engineering

Durable Execution elevates agents from fragile scripts that restart from step one on error into **fault-tolerant distributed systems**. By shifting token-cost protection, side-effect safety, and multi-day HITL waits from ad-hoc application code into an infrastructure contract, it underpins production [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]] and [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background Agents]].

## Related Concepts

[[en/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]] · [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks|Agent Frameworks]] · [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|LangGraph]] · [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human-in-the-Loop]] · [[en/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool Use & Function Calling]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background Agents]]

## Sources

- Temporal Documentation "Durable Execution & AI Agents" — [docs.temporal.io](https://docs.temporal.io)
- Restate Documentation "Virtual Objects & Durable AI Workflows" — [docs.restate.dev](https://docs.restate.dev)
- DBOS Documentation "Lightweight Durable Execution on Postgres" — [docs.dbos.dev](https://docs.dbos.dev)
- Inngest Documentation "Durable Agent Workflows" — [inngest.com/docs](https://www.inngest.com/docs)
