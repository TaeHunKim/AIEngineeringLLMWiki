---
order: 2
aliases: ["en/ai/engineering/loop_engineering/runtime_optimization"]
---

# Runtime Optimization

## Overview

**Runtime Optimization** is the strategy for optimizing cost and latency by **reducing the number and size of API calls the application itself makes** while an AI system runs in production. It covers ways to increase operational efficiency without retraining the model. How to maximize GPU resource utilization inside a self-hosted serving engine (PagedAttention, RadixAttention, Speculative Decoding, distributed serving, etc.) is covered in the separate [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving Engineering]] chapter — the two chapters optimize different layers: the **API-calling side** versus **inside the serving engine**.

## Why It's Needed

```
Monthly cost ≈ requests × (input tokens × input price + output tokens × output price)

→ Reducible terms: requests (caching), input tokens (caching, compression), price (routing, Batch API), output tokens (format constraints)
```

As traffic grows, even a few percent of savings becomes a large sum, and latency improvements are user experience. The techniques below each reduce a different term of this formula.

## Prompt Caching

A provider API feature that reuses computation for repeated prompt prefixes (system prompt, tool definitions, long documents) and applies a discounted price to cached input tokens. It is the lever with the least application code change and a large effect — prompt layout alone, with static content first and variable content last, determines the hit rate. Design is covered in [[en/AI/Engineering/Context_Engineering/Prompt_Caching|Prompt Caching]].

## Semantic Cache

A traditional cache reuses only exact string matches, while a **Semantic Cache** reuses cached responses for semantically similar queries, skipping the LLM call entirely. False positives (the same answer to a different question) and cross-tenant isolation are the key risks → [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Semantic_Cache|Semantic Cache]]

## Model Routing

Split calls between cheap and expensive models by query complexity. Sophistication ranges from simple heuristics to routers trained on preference data (RouteLLM, etc.); implementation details and a dynamic version that keeps updating the routing policy from production logs are covered in [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity-Aware Model Routing]].

## Batch Processing

Distinguish two things.

- **Batch API**: send bulk work that needs no immediate response (evaluation, data labeling, re-embedding) to asynchronous batch endpoints such as the OpenAI Batch API or Anthropic Message Batches. In exchange for processing within up to 24 hours, about 50% of the standard price applies.
- **Concurrent execution**: sending real-time requests in parallel to raise throughput optimizes latency and throughput, not cost. Limit concurrency within rate limits.

```python
import asyncio

async def run_concurrently(queries: list[str], max_concurrency: int = 10) -> list:
    sem = asyncio.Semaphore(max_concurrency)  # protect against rate limits

    async def one(q: str):
        async with sem:
            return await llm.ainvoke(q)

    return await asyncio.gather(*(one(q) for q in queries))
```

## Streaming

Minimize Time-to-First-Token to improve perceived speed:

```python
# LangChain streaming
for chunk in llm.stream("Write a long analysis report"):
    print(chunk.content, end="", flush=True)
    # → First token delivered to user in 0.5 seconds
    # (total completion 10s vs TTFB 0.5s)
```

## Cost Control Loop

Measure per-request cost and budget burn, then adjust policies against quality and cost constraints. See [[en/AI/Engineering/Operations_Engineering/Production_Operations|Production Operations]] for organizational budgets and FinOps, and [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity-Aware Model Routing]] for routing policies.

## Optimization Strategy Summary (Application Layer)

| Strategy            | What it reduces   | Most effective when                                   | Caveat                                              |
| ------------------- | ----------------- | ----------------------------------------------------- | --------------------------------------------------- |
| Prompt Caching      | Input price, TTFT | Long fixed prefixes (system prompt, tools, documents) | Changing the prefix invalidates the cache           |
| Semantic Cache      | Number of calls   | FAQ-like traffic with many repeated questions         | False positives; never reuse personalized responses |
| Model Routing       | Price             | Traffic with a wide difficulty distribution           | Quality drops on routing errors                     |
| Batch API           | Price             | Latency-tolerant bulk work                            | Unsuitable for real-time paths                      |
| Context Compression | Input tokens      | Long retrieval results and conversation history       | Loss of key information                             |
| Streaming           | Perceived latency | Long responses                                        | Cost unchanged                                      |

Effect sizes vary greatly with traffic characteristics, so measure per-request cost, p95 latency and quality metrics before and after adoption. Optimizations inside the serving engine (PagedAttention, RadixAttention, Speculative Decoding, Disaggregated Serving) are covered in [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving Engineering]].

## Role in AI Engineering

Runtime Optimization is the engineering that **makes AI services economically sustainable**. API-side optimizations (caching, routing, batching) and self-hosting serving engine internal optimizations ([[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving Engineering]]) are different layers, and both must be considered together to minimize Total Cost of Ownership (TCO). For gateway and deployment strategy organizational-level production operations, see [[en/AI/Engineering/Operations_Engineering/Production_Operations|Production Operations]].

## Related Concepts

[[en/AI/Engineering/Context_Engineering/Prompt_Caching|Prompt Caching]] · [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Semantic_Cache|Semantic Cache]] · [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity-Aware Model Routing]] · [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving Engineering]] · [[en/AI/Engineering/Context_Engineering/Context_Compression|Context Compression]] · [[en/AI/Engineering/Loop_Engineering/Continuous_Optimization|Continuous Optimization]] · [[en/AI/Engineering/Operations_Engineering/Production_Operations|Production Operations]] · [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Cost_Engineering|Cost Engineering]]

## Sources

- Ong et al. (ICLR 2025) "RouteLLM: Learning to Route LLMs with Preference Data" — [arxiv.org/abs/2406.18665](https://arxiv.org/abs/2406.18665)
- LangChain Caching docs — [python.langchain.com](https://python.langchain.com/docs/how_to/llm_caching/)
- Anthropic "Reducing LLM API Costs" — [anthropic.com/docs](https://docs.anthropic.com/en/docs/build-with-claude/caching)
- OpenAI "Batch API" — [platform.openai.com](https://platform.openai.com/docs/guides/batch)
- Anthropic "Batch processing" — [docs.anthropic.com](https://docs.anthropic.com/en/docs/build-with-claude/batch-processing)
