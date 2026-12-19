---
order: 0
---

# Linear Flow

## Overview

**Linear Flow** is an LLM pipeline in the form of a **Directed Acyclic Graph (DAG)** where input passes through steps in a fixed order and output comes out. It flows in only one direction without conditional branches or loops.

```mermaid
flowchart TD
    IN[User input] --> S1[Step 1: Input preprocessing] --> S2[Step 2: Document retrieval] --> S3[Step 3: Prompt construction] --> S4[Step 4: LLM call] --> S5[Step 5: Output formatting] --> OUT[Final response]
```

## Sub-documents

| Document | Content |
|------|------|
| [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangChain\|LangChain]] | LCEL, v1 create_agent·Middleware, legacy API distinction |
| [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LlamaIndex\|LlamaIndex]] | 5-stage indexing-query pipeline (Jerry Liu, 2022) |
| [[en/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling\|Tool_Use_and_Function_Calling]] | Tool calling·result contract, authorization verification, retry·idempotency |

## Linear vs Graph Flow

| Comparison | Linear Flow | Graph Flow |
|------------|------------|-----------|
| Structure | Sequential steps | Nodes and edges |
| Loops | None | Possible |
| Conditional branches | Limited | Flexible |
| Debugging | Easy | Complex |
| Best for | RAG QA, summarization | Agents, HITL |

## When to Choose Linear Flow

```
✅ Linear Flow is suitable:
  - Fixed RAG pipeline (retrieve → generate)
  - Document summarization/transformation
  - Simple Q&A
  - Services where cost predictability matters

❌ When Graph Flow is needed:
  - Retry after quality validation
  - Human approval required
  - Dynamically decide next steps
  - Multi-agent collaboration
```

## Role in AI Engineering

Linear Flow is the **simplest and most reliable deterministic workflow pattern**. Predictable behavior, easy debugging, and low latency make it the foundation of production RAG, extraction, and transformation pipelines. Note that LangChain v1 (`create_agent`) and LlamaIndex (`Workflows 1.0`) evolved from linear chains to cover event- and state-driven agent orchestration as well; see [[en/AI/Engineering/Flow_Engineering/Graph_Flow/Graph_Flow|Graph Flow]] for cyclic execution patterns.

## Related Concepts
[[en/AI/Engineering/Flow_Engineering/Graph_Flow/Graph_Flow|Graph Flow]] · [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG|RAG]]
