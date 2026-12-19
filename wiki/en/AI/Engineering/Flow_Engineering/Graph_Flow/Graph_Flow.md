---
order: 0
---

# Graph Flow

## Overview

**Graph Flow** is a pattern that represents LLM pipelines as a **directed graph** composed of nodes (processing steps) and edges (transition conditions). It supports loops, conditional branches, and state management, enabling implementation of agent systems and complex workflows.

```mermaid
flowchart TD
    S([START]) --> TH[Think]
    TH --> AC{Act: Tool Call?}
    AC -->|Yes| OB[Observe]
    OB --> TH
    AC -->|No| FA[Final Answer]
    FA --> E([END])
```

## Sub-documents

| Document | Content |
|------|------|
| [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph\|LangGraph]] | StateGraph, Conditional Termination, Checkpoint/Resume, and Side Effects |
| [[en/AI/Engineering/Flow_Engineering/Graph_Flow/Cyclic_Flows\|Cyclic_Flows]] | Loop Patterns — Evaluate-and-Retry, Self-Correction |
| [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/ReAct_Pattern\|ReAct_Pattern]] | Thought-Action-Observation Loop (Yao et al. 2022) |
| [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human_in_the_Loop]] | Human Approval/Intervention Points — Breakpoints, Time Travel |

## Why Graph Flow Is Needed

```mermaid
flowchart TD
    subgraph linear["Linear Flow — no validation"]
        LA[Code analysis] --> LB[LLM fixes it] --> LC[Done]
    end
    subgraph graph["Graph Flow — with validation loop"]
        GA[Code analysis] --> GB[LLM fixes it] --> GT[Run tests]
        GT -->|Fail| GE[Error analysis] --> GA
        GT -->|Pass| GC[Done] --> GR[Human review] --> GD[Deploy]
    end
```

## State Management

The core of Graph Flow is the **state object shared between nodes**:

```python
from typing import TypedDict, Annotated
from langgraph.graph import StateGraph

class AgentState(TypedDict):
    messages: list          # conversation history
    tool_calls: list        # list of tools called
    iteration_count: int    # loop counter (prevent infinite loops)
    final_answer: str       # final answer
```

## Role in AI Engineering

Graph Flow is the **standard pattern for implementing agent systems**. If Linear Flow is "cooking by following a recipe," Graph Flow is "cooking while adjusting ingredients based on the situation." It is essential for complex task automation, quality assurance, and human-AI collaboration.

## Related Concepts
[[en/AI/Engineering/Flow_Engineering/Linear_Flow/Linear_Flow|Linear Flow]] · [[en/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]] · [[en/AI/Engineering/Graph_Engineering/Graph_Engineering|Graph Engineering (organizational topology, not implementation mechanics)]]
