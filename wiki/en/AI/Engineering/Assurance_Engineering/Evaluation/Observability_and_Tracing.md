---
order: 5
aliases: ["en/ai/engineering/harness_engineering/harness_evaluation/observability_and_tracing"]
---

# Observability & Tracing

## Overview

**LLM Observability** is the practice of monitoring, tracing and analyzing the behavior of LLM-based applications in real time. It adds LLM-specific metrics (token usage, hallucination rate, response quality, etc.) to traditional APM (Application Performance Monitoring).

## Why It's Needed

```
Limits of traditional APM:
  Server CPU 100% → "overloaded"
  Response time 5 s → "slow"

Why LLM Observability is needed:
  "Is the model hallucinating?"
  "Which prompts are expensive?"
  "At which step does it fail?"
  "Do users find the responses useful?"
```

## Core Tracking Metrics

| Category | Metrics                                                                                  | How to collect                                                                                                                 |
| -------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Cost     | Input, output and cached tokens; cost per request and per user                           | `usage` field of API responses × per-model price table                                                                         |
| Latency  | TTFT (Time to First Token), TPOT (time per output token), end-to-end latency P50/P95/P99 | Time of first streamed chunk, span duration                                                                                    |
| Quality  | Faithfulness, relevance and hallucination scores; user feedback                          | Online evaluation with [[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge\|LLM-as-a-Judge]] on sampled traces |
| Agent    | Tool-call success rate, step count, retries, task completion rate                        | Tool span attributes, trajectory evaluation                                                                                    |

```python
# Cost calculation — read prices from config instead of hard-coding (models and prices change often)
PRICES = load_price_table()  # {"model-id": {"input": USD per 1M, "output": USD per 1M}}

def record_cost(model: str, usage) -> float:
    p = PRICES[model]
    cost = (usage.input_tokens * p["input"] + usage.output_tokens * p["output"]) / 1_000_000
    metrics.record({"model": model, "cost_usd": cost,
                    "input_tokens": usage.input_tokens, "output_tokens": usage.output_tokens})
    return cost
```

## Instrumentation Standards: OpenTelemetry GenAI & OpenInference

To avoid lock-in to a particular platform SDK, instrument with **vendor-neutral OpenTelemetry standard attributes**. Then you can switch backends (LangSmith, Langfuse, Phoenix, Datadog, etc.) without changing instrumentation code.

- **OTel GenAI Semantic Conventions (`gen_ai.*`)**: standard attributes defined by the official OpenTelemetry working group. Starting with v1.42.0, GenAI, OpenAI, and MCP definitions moved out of the core repository into a dedicated `semantic-conventions-genai` repository. It defines `gen_ai.provider.name` (formerly `gen_ai.system`), `gen_ai.request.model`, `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`, `gen_ai.operation.name` (`chat`, `execute_tool`, `invoke_agent`) and more; they remain in Development status so attribute names can change, so pin instrumentation library versions.
- **OpenInference (Arize)**: an open spec extending OTel to express RAG and agent workflows in detail (retriever document lists, tool schemas, reranker scores, etc.). Many tools including Phoenix and Langfuse support it as an ingestion format.

## Distributed Tracing

For multi-step systems such as agents, the whole flow is tracked as a span tree under a single trace:

```mermaid
flowchart TD
    REQ[User request] --> ORC["Span: orchestrator (2.3 s)"]
    ORC --> RA["Span: research_agent (1.1 s)"]
    ORC --> AA["Span: analysis_agent (0.9 s)"]
    ORC --> FR["Span: final_response (0.3 s) ✓"]
    RA --> WS["Span: web_search (0.8 s) ✓"]
    RA --> RP["Span: result_processing (0.3 s) ✓"]
    AA --> LC["Span: llm_call (0.7 s) ✓"]
    AA --> OP["Span: output_parse (0.2 s) ✓"]
```

The [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] 2026-07-28 spec pins `traceparent` in `_meta` to W3C Trace Context, so a single trace continues across the agent → MCP Server boundary.

## Major Platforms

### LangSmith (LangChain)

The tightest integration with LangChain/LangGraph. Setting environment variables is enough for subsequent runs to be traced automatically.

```bash
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY=lsv2_...
export LANGSMITH_PROJECT=my-rag-project
```

It provides prompt versioning, dataset-based offline evaluation and online evaluation on traces in one place.

### Langfuse (Open-source)

Open source and self-hostable; from Python SDK v3 it is built on OpenTelemetry. Acquired by ClickHouse in 2026-01.

```python
from langfuse import observe, get_client  # uses LANGFUSE_PUBLIC_KEY / SECRET_KEY / HOST env vars

@observe()  # creates a span per function automatically; nested calls become child spans
def retrieve(query: str) -> list[str]:
    return retriever.invoke(query)

@observe()
def answer(query: str) -> str:
    docs = retrieve(query)
    return llm.invoke(build_prompt(query, docs)).content

answer("What is an LLM?")
get_client().flush()  # short-lived scripts should flush before exit
```

Its strengths are cost analysis, prompt management and self-hosting.

### Arize Phoenix (Open-source)

Built on OpenInference and strong at RAG and agent evaluation. `register()` sets up the OTel tracer and automatically applies installed OpenInference instrumentors.

```python
from phoenix.otel import register

register(project_name="my-llm-app", auto_instrument=True)
# Subsequent OpenAI, LangChain, etc. calls are collected as OpenInference spans
```

## Platform Selection Guide

| Criterion                     | Recommendation                                                        |
| ----------------------------- | --------------------------------------------------------------------- |
| LangChain ecosystem           | LangSmith                                                             |
| Self-hosting required         | Langfuse                                                              |
| RAG-evaluation focus          | Arize Phoenix                                                         |
| Experiments / prompt research | W&B Weave                                                             |
| Consolidate into existing APM | OTel GenAI instrumentation + existing backend such as Datadog/Grafana |

## Agent Observability

In agent systems, multi-step execution, tool calls and inter-agent communication are all things to trace. The logs/traces/metrics axes and the agent operations view are covered in [[en/AI/Engineering/Operations_Engineering/AgentOps|AgentOps]], and the built-in observability of managed platforms (OTel-compatible automatic instrumentation, Agent Identity integration) in [[en/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]].

### Dynamic Sampling Strategy

Storing and evaluating every run equally blows up cost. Importance-based differential sampling:

```python
import random

def should_keep_trace(execution: dict) -> bool:
    if execution.get("has_error"):                  # keep 100% of errors
        return True
    if execution.get("tool_retry_count", 0) > 2:    # keep 100% of anomalies
        return True
    if execution.get("latency_ms", 0) > 30_000:
        return True
    return random.random() < 0.10                   # sample 10% of normal runs
```

### Dual Operational vs Quality Dashboard System

Agent monitoring serves two different purposes, so separating the dashboards is best practice:

```mermaid
flowchart LR
    subgraph op["Operational Dashboard (for ops team)"]
        O1[System availability / uptime]
        O2[Agent run success rate]
        O3["Average run time (P50/P95/P99)"]
        O4["Cost (token usage, API call cost)"]
        O5[Error rate and alarms]
    end
    subgraph qa["Quality Dashboard (for AI/ML team)"]
        Q1["Task completion rate (auto-evaluated)"]
        Q2[Tool selection accuracy]
        Q3["Execution path efficiency (share of unnecessary steps)"]
        Q4[Reasoning Drift indicators]
        Q5["User satisfaction signals (thumbs up/down, etc.)"]
    end
```

### Alert Criteria

| Alert               | Example condition                                   | Channel    |
| ------------------- | --------------------------------------------------- | ---------- |
| Latency spike       | P99 latency > 10 s                                  | Slack      |
| Error rate          | error rate > 5%                                     | PagerDuty  |
| Quality degradation | Mean online evaluation score < baseline − tolerance | Team email |
| Cost spike          | Hourly cost > budget cap                            | Slack      |

Set the quality-alert baseline from the first 1–2 weeks of data after deployment, and reset it whenever the model or prompt version changes.

## Role in AI Engineering

Observability is **the nervous system of production AI systems**. It lets you answer with data questions like "why are user complaints rising?", "which queries cost the most?" and "did performance improve after fine-tuning?" In agent systems, standard instrumentation + Dynamic Sampling + dual dashboards are needed to observe agent quality, not just LLM calls. Without it you operate a black box that can't be improved.

## Related Concepts

[[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking|Benchmarking]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]] · [[en/AI/Engineering/Loop_Engineering/Data_Flywheel|Data Flywheel]] · [[en/AI/Engineering/Operations_Engineering/AgentOps|AgentOps]]

## Sources

- MLflow "Top 5 LLM and Agent Observability Tools in 2026" — [mlflow.org](https://mlflow.org/top-5-agent-observability-tools/)
- LangSmith docs — [docs.langchain.com](https://docs.langchain.com/langsmith/home)
- Langfuse official docs — [langfuse.com](https://langfuse.com)
- Arize Phoenix docs — [docs.arize.com/phoenix](https://docs.arize.com/phoenix)
- OpenTelemetry "Semantic Conventions for Generative AI" — [opentelemetry.io](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- "LLMOps Observability: LangSmith vs Arize vs Langfuse" — [Medium](https://medium.com/@kanerika/llmops-observability-langsmith-vs-arize-vs-langfuse-vs-w-b-f1baeabd1bbf)
- [[en/AI/sources/Agent_Quality|Agent_Quality]] (existing wiki source, first published Nov 2025 → updated May 2026)
