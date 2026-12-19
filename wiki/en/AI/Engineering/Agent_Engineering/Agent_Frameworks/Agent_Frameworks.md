---
order: 0
aliases:
  [
    "en/ai/engineering/agent_engineering/agent_infrastructure/agent_frameworks",
    "en/ai/engineering/agent_engineering/agent_infrastructure/agent_infrastructure",
  ]
---

# Agent Frameworks

## Overview

While [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Workflow Patterns]] provides criteria for "when a framework is needed," this document addresses "which framework to choose." Production-grade agent frameworks matured rapidly between 2024~2026. Each framework starts from a different design philosophy (state graphs, actor model, role crews, SDK-native).

## Documents

| Document                                                                        | Contents                                                                |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangChain\|LangChain]]   | LCEL, v1 create_agent and Middleware, legacy API distinction            |
| [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph\|LangGraph]]   | StateGraph, conditional termination, checkpoint/resume and side effects |
| [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LlamaIndex\|LlamaIndex]] | Indexing-query pipeline, event-driven Workflows                         |

## LangGraph — State Graph

Covered in detail in the [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|LangGraph]] document. Explicitly defines nodes and edges based on StateGraph, with cyclic flow and durable execution (checkpoint-based resumption) as strengths. Deep integration with the LangChain ecosystem.

## LangChain Deep Agents — Agent Harness

If LangGraph is the low-level execution runtime, **Deep Agents** (`pip install deepagents`) is a "batteries-included agent harness" built on top of it. It provides planning, context management, sub-delegation, and safety mechanisms that each team previously had to implement themselves for long-horizon tasks.

```python
from deepagents import DeepAgent

agent = DeepAgent(
    model="claude-sonnet-4-6",
    system_prompt="Agent performing large-scale codebase refactoring",
)

# Structure tasks with write_todos → parallel delegation to subagents
result = await agent.run("Migrate the entire src/ directory to async/await patterns")
```

**4-layer architecture**:

| Layer                 | Role                       | Key features                                                                      |
| --------------------- | -------------------------- | --------------------------------------------------------------------------------- |
| Execution Environment | Tool execution environment | MCP server integration, sandboxed code execution, type-safe event streaming       |
| Context Management    | Context optimization       | Automatic summarization/offloading, AGENTS.md-based skill loading, prompt caching |
| Delegation            | Sub-delegation             | Task planning with `write_todos`, subagent spawning (independent context window)  |
| Steering              | Control/safety             | Human-in-the-Loop interrupts, declarative filesystem access control               |

**Relationship with LangGraph**: LangGraph = low-level graph runtime (maximum control over custom workflows), Deep Agents = opinionated harness layer for production agents (provides defaults, fast startup). Both layers coexist in the stack.

## Microsoft Agent Framework (Consolidating AutoGen & Semantic Kernel)

**Microsoft Agent Framework 1.0** (GA 2026-04-03) unifies Microsoft's **AutoGen** (actor-model asynchronous multi-agent orchestration) and **Semantic Kernel** (enterprise state management, type safety, filters, and connector ecosystem) into a single **.NET + Python SDK**.

- **Core features**: Declarative YAML agent definitions, native MCP and A2A support, and built-in Azure AI Foundry governance and OpenTelemetry tracing.
- **Legacy status**: AutoGen v0.4 (actor runtime) and Semantic Kernel have moved to maintenance mode (bug/security fixes only); new .NET/Azure and multi-agent projects should adopt Microsoft Agent Framework directly → selection criteria in [[en/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]].

## CrewAI — Role-Based Crews and Flows

**Role-based** crew composition is the core metaphor. Each agent is given a Role, Goal, and Backstory, then grouped into a "Crew" for sequential or hierarchical execution.

```python
from crewai import Agent, Task, Crew, Process

researcher = Agent(
    role="Market Researcher",
    goal="Research latest competitor trends",
    backstory="10-year veteran market analyst",
)
writer = Agent(role="Report Writer", goal="Organize research findings into a report")

crew = Crew(
    agents=[researcher, writer],
    tasks=[Task(description="Analyze Competitor A", agent=researcher),
           Task(description="Write analysis report", agent=writer)],
    process=Process.sequential,
)
crew.kickoff()
```

**Flows** is CrewAI's deterministic orchestration layer that combines Crew (autonomous) + explicit control flow (deterministic) — corresponding to the middle point in the Workflow/Agent spectrum from [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Anthropic Workflow Patterns]].

## OpenAI Agents SDK — Handoffs, Guardrails, Tracing

A production-grade evolution of OpenAI's experimental Swarm framework. Three first-class concepts are central.

```python
from agents import Agent, handoff, Runner

billing_agent = Agent(name="Billing", instructions="Handle payment inquiries")
support_agent = Agent(
    name="Triage",
    instructions="Classify inquiries and route to appropriate agent",
    handoffs=[handoff(billing_agent)],
)

result = Runner.run_sync(support_agent, "How do I get a refund?")
```

**Core concepts**:

- **Handoffs**: One agent transfers full conversation control to another (unlike CrewAI's role division, conversation context transfers intact)
- **Guardrails**: Parallel check functions on inputs/outputs — stop execution when conditions are violated → [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]]
- **Tracing**: Built-in execution tracing — visualize directly in OpenAI dashboard

## Claude Agent SDK — Subagents and Session Store

A general-purpose SDK that exposes Claude Code's internal harness. Allows embedding the **same agent loop as Claude Code** (filesystem access, code execution, sub-agent delegation) into your own applications.

```python
import asyncio

from claude_agent_sdk import (
    AgentDefinition,
    ClaudeAgentOptions,
    ClaudeSDKClient,
    ResultMessage,
    query,
)

options = ClaudeAgentOptions(
    system_prompt="Agent performing code review",
    allowed_tools=["Read", "Grep", "Glob", "Agent"],  # Agent: the subagent delegation tool
    agents={
        "security-reviewer": AgentDefinition(
            description="Dedicated security vulnerability review",
            prompt="Review for security vulnerabilities.",
            tools=["Read", "Grep", "Glob"],
        ),
        "style-reviewer": AgentDefinition(
            description="Dedicated code style review",
            prompt="Review the code style.",
            tools=["Read", "Grep", "Glob"],
        ),
    },
)


async def main():
    # query(): one-shot task
    async for message in query(prompt="Review the src/ directory", options=options):
        if isinstance(message, ResultMessage):
            print(message.result)

    # ClaudeSDKClient: multi-turn
    async with ClaudeSDKClient(options=options) as client:
        await client.query("Review the src/ directory")
        async for message in client.receive_response():
            print(message)
        await client.query("List the most severe issues first")
        async for message in client.receive_response():
            print(message)


asyncio.run(main())
```

**Features**:

- **Subagents**: Sub-agents delegated with separated context — don't contaminate the main agent's context window
- **Session**: the conversation transcript is saved locally automatically and continued with `resume`, `continue_conversation` or `fork_session`. To resume on another host, mirror it to external storage with a `session_store` adapter (→ same concern as durable execution in [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]])
- Reusable "harness" design validated in Claude Code's real-world usage

## Lightweight, Type-Safe & Distributed Runtime Ecosystem

- **Pydantic AI**: Type-safe Python agent framework from the Pydantic team offering dependency injection, strict output schema validation, OpenTelemetry (Logfire) instrumentation, and clean Temporal/DBOS durable-execution integrations.
- **Agno** (formerly Phidata): Python-based runtime focused on ultra-low instantiation overhead with built-in memory, knowledge bases, and multimodal support.
- **Vercel AI SDK & Mastra**: The TypeScript/Node.js fullstack axis—Vercel AI SDK provides model abstraction, streaming, and tool loops, while **Mastra** builds workflow graphs, agents, and RAG on top.
- **Spring AI & Dapr Agents**: Designed for JVM and microservice enterprises that embed agents directly into existing distributed state stores, pub/sub messaging, and workload identities.

When production workloads require crash recovery and multi-day waits, layer a dedicated durable engine (Temporal, Restate, DBOS) underneath these frameworks → [[en/AI/Engineering/Harness_Engineering/Durable_Execution|Durable Execution]].

## Framework Selection Guide

| Framework                 | Core metaphor             | Strengths                                                 | Best fit                                                  |
| ------------------------- | ------------------------- | --------------------------------------------------------- | --------------------------------------------------------- |
| LangGraph                 | State graph               | Checkpointers, cyclic flow, fine-grained state control    | Complex conditional branching and HITL graphs             |
| Deep Agents               | Agent harness             | Long-task planning, subagent spawning, context offloading | Fast production agent building on LangGraph               |
| Microsoft Agent Framework | Unified enterprise SDK    | .NET+Python, native MCP/A2A, Azure governance             | Enterprise .NET/Azure and large-scale multi-agent systems |
| CrewAI                    | Role crews + Flows        | Fast prototyping, intuitive role division                 | Tasks clearly divisible (research→write→review)           |
| OpenAI Agents SDK         | Handoff                   | Built-in Guardrails/Tracing                               | OpenAI ecosystem, customer support branching              |
| Claude Agent SDK          | Subagent + Session        | Reuse Claude Code harness                                 | Coding agents, long session resumption                    |
| Pydantic AI               | Type-safe DI              | Strict Pydantic validation, low abstraction overhead      | Strongly typed Python backend services                    |
| Agno                      | Lightweight runtime       | Low overhead, multimodal                                  | Latency-sensitive Python production deployments           |
| Vercel AI SDK / Mastra    | TS streaming & workflow   | JS/TS web ecosystem integration                           | Fullstack Node.js / Next.js teams                         |
| Spring AI / Dapr Agents   | Distributed microservices | JVM & sidecar state/pub-sub/identity integration          | Existing Java/Kubernetes distributed backends             |

## Agent Framework Tradeoffs

Introducing frameworks is not free. As [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Anthropic Workflow Patterns]] points out, frameworks hide prompts and control flow behind additional layers.

```
Framework adoption costs:
  - Increased debugging difficulty (must understand framework internals)
  - API change risk with every version upgrade
  - Vendor/ecosystem lock-in

Framework adoption benefits:
  - No need to implement durable state, checkpoints, retry logic yourself
  - Observability integration often included by default
  - Team standardization — multiple engineers working with same patterns
```

**Practical recommendation**: First implement Anthropic Workflow Patterns' 5 patterns directly with API calls, and only migrate to a framework with the relevant strengths when actual gaps appear in state management, concurrency, or role division.

## Role in AI Engineering

Agent Frameworks represent the shift from "language of agent design" to "products." Framework selection should be an implementation detail made after architecture and workflow pattern decisions, not the other way around.

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Anthropic Workflow Patterns]] · [[en/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]] · [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|LangGraph]] · [[en/AI/Engineering/Harness_Engineering/Durable_Execution|Durable Execution]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi-Agent Coordination]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]]

## Sources

- Microsoft Research "AutoGen v0.4: A New Foundation" — [microsoft.com/research](https://www.microsoft.com/en-us/research/blog/autogen-v0-4-reimagining-the-foundation-agentic-ai-frameworks/)
- Microsoft "Microsoft Agent Framework" 1.0 GA announcement (2026-04-03) — [microsoft.com](https://www.microsoft.com)
- CrewAI official documentation — [docs.crewai.com](https://docs.crewai.com)
- OpenAI "New tools for building agents" — [openai.com](https://openai.com/index/new-tools-for-building-agents/)
- OpenAI Agents SDK docs — [openai.github.io/openai-agents-python](https://openai.github.io/openai-agents-python/)
- Anthropic "Claude Agent SDK" — [docs.claude.com](https://docs.claude.com/en/api/agent-sdk/overview)
- Anthropic "Subagents in the SDK" — [code.claude.com](https://code.claude.com/docs/en/agent-sdk/subagents)
- Anthropic "Work with sessions" — [code.claude.com](https://code.claude.com/docs/en/agent-sdk/sessions)
- Pydantic AI official documentation — [ai.pydantic.dev](https://ai.pydantic.dev)
- Agno official documentation — [docs.agno.com](https://docs.agno.com)
- Mastra official documentation — [mastra.ai/docs](https://mastra.ai/docs)
- Spring AI official documentation — [docs.spring.io/spring-ai/reference](https://docs.spring.io/spring-ai/reference/)
- Dapr Agents official documentation — [docs.dapr.io](https://docs.dapr.io)
- AI Engineering from Scratch, Phase 14 · Lessons 14-18 (AutoGen, CrewAI, OpenAI Agents SDK, Claude Agent SDK, Agno/Mastra) — [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch/tree/main/phases/14-agent-engineering)
