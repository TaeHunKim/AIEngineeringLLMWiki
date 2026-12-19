---
order: 2
aliases: ["en/ai/engineering/flow_engineering/flow_engineering", "en/ai/engineering/flow_engineering/linear_flow/linear_flow", "en/ai/engineering/flow_engineering/graph_flow/graph_flow"]
---

# Agent Architectures

## Overview

How an agent system is structured greatly affects its performance, cost and stability. This page is an **architecture selection guide** — it summarizes the structure and selection criteria for Single Agent, Orchestrator & Sub-Agents, Router, Multi-Agent and Long-running Agent, and leaves detailed implementation of each pattern to [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Anthropic Workflow Patterns]] (workflow patterns), [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/ReAct_Pattern|ReAct Pattern]] (single-agent loop) and [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi-Agent Coordination]] (collaboration and failure modes).

## Choosing Workflow or Agent

Before choosing an architecture, first decide **who determines the next step**. Fix the segments whose steps can be enumerated in advance as **deterministic workflows** (linear/DAG) where code owns the flow, and place conditional graphs or agent loops only in segments where the next step is known only at run time. Mixing both in one system is common.

```mermaid
flowchart TD
    T{Nature of the task segment} -->|"Fixed steps and order"| WF["Deterministic workflow<br/>linear · DAG"]
    T -->|"Branching or retry on results"| CG["Conditional graph<br/>explicit state transitions"]
    T -->|"Next step decided at run time"| AG["Agent loop"]
    CG --> R{Additional requirements}
    AG --> R
    R -->|"Resume after interruption, long waits"| DE["Checkpoint · Durable Execution"]
    R -->|"Irreversible actions"| HITL["Human-in-the-Loop approval"]
```

| Aspect | Deterministic workflow | Graph / agent |
|------|------|------|
| Flow | Fixed order | Branches and cycles |
| Debugging and cost prediction | Easy | Hard |
| Typical cases | RAG QA, summarization, extraction and transformation | Verify-then-retry, approval steps, dynamic tool choice |

The vocabulary of patterns is in [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Workflow Patterns]], expressing state transitions in code in [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|LangGraph]], and failure recovery and long waits in [[en/AI/Engineering/Harness_Engineering/Durable_Execution|Durable Execution]].

## 1. Single Agent

The simplest form. One LLM calls tools and handles all decisions and execution.

```mermaid
flowchart LR
    U[User] --> AG["Single Agent<br/>LLM + tools"] --> R[Response]
```

**Good fit**: Tasks with a clear domain and limited scope. Current models handle dozens of tools and long contexts, so before moving to another pattern, check whether a single agent with good tool design is enough.
**Limitation**: As work gets longer, context accumulates and quality drops ([[en/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic Context Management]]).

## 2. Orchestrator & Sub-Agents

A top-level **Orchestrator** plans and delegates work to specialized **Sub-Agents**. Each Sub-Agent starts from a clean context and returns only a summarized result, so the Orchestrator's context stays uncluttered.

```mermaid
flowchart TD
    U[User] --> ORC["Orchestrator<br/>Planning + Distribution"]
    ORC --> RS[Research Sub-Agent]
    ORC --> CD[Coding Sub-Agent]
    ORC --> WR[Writing Sub-Agent]
    RS & CD & WR --> RES[Aggregate results → Final response]
```

The simplest implementation **wraps each Sub-Agent as a tool** and gives it to the Orchestrator.

```python
import os
from langchain.agents import create_agent
from langchain.tools import tool

model = os.environ["LANGCHAIN_MODEL"]  # "provider:model"
research_agent = create_agent(model, tools=[web_search])

@tool
def research(question: str) -> str:
    """Delegate a research question to the research sub-agent."""
    result = research_agent.invoke({"messages": [{"role": "user", "content": question}]})
    return result["messages"][-1].content  # return only the final summary

orchestrator = create_agent(
    model,
    tools=[research, run_code, write_file],
    system_prompt="Delegate the work needed to reach the goal to the appropriate tools (sub-agents).",
)
```

**Pros**: Specialization, context isolation, parallelization of independent work.
**Cons**: The Orchestrator is a bottleneck, and vague delegation instructions lead Sub-Agents to duplicate or miss work. According to Anthropic's report on its multi-agent research system, this structure uses several times more tokens than a single agent, so reserve it for high-value, broad exploration tasks.

## 3. Router

Classifies input and sends it to the appropriate specialized agent or pipeline.

```mermaid
flowchart TD
    Q[User Query] --> R[Router]
    R --> FA[FAQ]
    R --> SR[Search]
    R --> DB[DB Lookup]
    R --> EX[Expert Agent]
    FA & SR & DB & EX --> RES[Integrated Response]
```

Implement classification with a small LLM, [[en/AI/Engineering/Model_Engineering/Model_Types/Decision_Models|Decision Models]] or embedding similarity, and receive the result as an enum via [[en/AI/Engineering/Prompt_Engineering/Structured_Output|Structured Output]]. Routing from a cost perspective (choosing model size) is covered in [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity-Aware Model Routing]].

**Pros**: Simple, fast, low cost.
**Cons**: A routing error runs the wrong pipeline — a fallback that sends low-confidence classifications to a default path is needed.

## 4. Multi-Agent (Parallel/Collaborative Agents)

Several agents **work in parallel** or **collaborate with each other**.

```mermaid
flowchart TD
    G["Goal: Comprehensive analysis report"] --> A["Agent A<br/>Market analysis"] & B["Agent B<br/>Competitor analysis"] & C["Agent C<br/>Financial analysis"]
    A & B & C -->|After all complete| D["Agent D<br/>Write comprehensive report"]
```

```python
import asyncio

async def parallel_research(topic: str):
    results = await asyncio.gather(
        market_agent.ainvoke({"messages": [{"role": "user", "content": f"Market analysis: {topic}"}]}),
        competitor_agent.ainvoke({"messages": [{"role": "user", "content": f"Competitor analysis: {topic}"}]}),
        financial_agent.ainvoke({"messages": [{"role": "user", "content": f"Financial analysis: {topic}"}]}),
    )
    return await synthesis_agent.ainvoke({"messages": [{"role": "user", "content": str(results)}]})
```

Collaboration protocols such as Debate, Voting and Blackboard, and the typical failure modes of multi-agent systems, are covered in [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi-Agent Coordination]]; topology from an organizational-structure perspective is covered in [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Topology|Multi-Agent Topology]].

## 5. Long-running Agent

A pattern that runs for minutes to days, waiting for events such as webhooks, human approval or completion of external jobs and then resuming. Large-scale refactoring, compliance reviews with approval steps, and research spanning several days are typical cases.

The key to implementation is the runtime, not the model — it needs **state persistence (checkpoints)**, resumption after interruption (durable execution), and context compression for long sessions. Typical options are LangGraph's checkpointer + `interrupt()`, a managed Agent Runtime ([[en/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]]), and LangChain Deep Agents, which builds in planning, sub-agents and file-based context offloading ([[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks#LangChain Deep Agents — Agent Harness|Agent Frameworks]]). Usage where the user hands off work and walks away is covered in [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background Agents]].

## Architecture Selection Guide

```mermaid
flowchart TD
    T{Task Type} -->|Simple FAQ/classification| RT[Router]
    T -->|Single specialized task| SA[Single Agent]
    T -->|Complex multi-step| OS["Orchestrator + Sub-Agents"]
    T -->|Parallel broad analysis| MA[Multi-Agent]
    T -->|High reliability needed| HITL["All patterns + HITL"]
    T -->|External events / long tasks| LRA[Long-running Agent]
```

| Architecture | LLM call count | Cost | Speed | Execution time |
|-------------|---------------|------|-------|----------------|
| Single | Low | Low | Fast | Seconds–minutes |
| Router | Low | Low | Fast | Seconds–minutes |
| Orchestrator+Sub | Medium–High | Medium–High | Medium | Minutes |
| Multi-Agent Parallel | High | High | Fast (parallel) | Minutes |
| Long-running | Variable | Variable | Async | Hours–days |

## Role in AI Engineering

Choosing an agent architecture is a **core architectural decision** in AI system design. Best practice is to start simple (Single Agent) and expand to Orchestrator or Multi-Agent only when evaluation confirms the limits. Complex architectures can raise performance, but debugging, cost and failure modes grow along with them.

## Related Concepts
[[en/AI/Engineering/Agent_Engineering/Agent_Core_Pillars|Agent Core Pillars]] · [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|LangGraph]] · [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human-in-the-Loop]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Anthropic Workflow Patterns]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi-Agent Coordination]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background Agents]]

## Sources
- Anthropic "Building Effective Agents" — [anthropic.com](https://www.anthropic.com/engineering/building-effective-agents)
- Anthropic "How we built our multi-agent research system" — [anthropic.com](https://www.anthropic.com/engineering/multi-agent-research-system)
- LangChain Multi-agent docs — [docs.langchain.com](https://docs.langchain.com/oss/python/langchain/multi-agent)
- [[en/AI/sources/Introduction_to_Agents|Introduction_to_Agents]] (an existing source in this wiki, first published Nov 2025 → updated May 2026)
