---
order: 0
nav_order: 40
---

# Agent Engineering

## Overview

**Agent Engineering** is the practice of designing LLMs not as simple text generators but as **systems that autonomously pursue goals**. Lilian Weng (OpenAI, 2023) defined agents by three pillars — Planning, Memory, and Tools — and Google's [[en/AI/sources/Introduction_to_Agents|Introduction to Agents]] whitepaper adds **Deployment** as a fourth element. This layer covers how agents think and collaborate.

```mermaid
flowchart LR
    subgraph simple["Simple LLM — single call"]
        Q[Question] --> A[Answer]
    end
    subgraph agent["LLM Agent"]
        G[Goal] --> P[Plan] --> T[Tool execution] --> O[Observation] --> RP[Re-plan]
        RP -->|repeat| T
        RP --> DA[Goal achieved]
    end
    DEPLOY["Deployment infrastructure<br/>sustains the entire cycle in production"] -.-> agent
```

## Documents

Knowledge of agent design falls into four groups. **Foundations** are the components of an agent and the choice of architecture, **techniques and patterns** are building blocks reusable in any agent, **frameworks** are the libraries and SDKs that implement them, and **applications** are system types combining them in particular domains. The scaffold that executes agents is covered by [[en/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]], and deployment and operations infrastructure by [[en/AI/Engineering/Operations_Engineering/Operations_Engineering|Operations Engineering]].

### Foundations

| Document                                                                         | Content                                                                 |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [[en/AI/Engineering/Agent_Engineering/Agent_Core_Pillars\|Agent Core Pillars]]   | Planning/Memory/Tools/**Deployment** 4 pillars (Weng 2023 + Deployment) |
| [[en/AI/Engineering/Agent_Engineering/Agent_Architectures\|Agent Architectures]] | Single/Orchestrator/Router/Multi-Agent/**Long-running**                 |

### Techniques/Patterns

| Document                                                                                                        | Content                                                                                             |
| --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Techniques\|Agent_Techniques]]                     | Category Overview                                                                                   |
| [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns\|Workflow_Patterns]]                   | 5 Workflow Patterns (chaining/routing/parallelization/orchestrator-workers/evaluator-optimizer)     |
| [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/ReAct_Pattern\|ReAct Pattern]]                           | Thought-Action-Observation loop (Yao, 2022)                                                         |
| [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Planning_and_Reflection\|Planning_and_Reflection]]       | Plan-and-Solve, Reflexion (NeurIPS 2023)                                                            |
| [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory\|Agent_Memory]]                             | Memory Extraction/Update/Conflict/Deletion lifecycle, provenance and user isolation                 |
| [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination\|Multi_Agent_Coordination]]     | Coordination Patterns, Communication Protocols, Failure Modes (MASFT/MAST/Groupthink)               |
| [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Topology\|Multi-Agent Topology]]             | Node and edge types, dynamic routing, organizational graph governance                               |
| [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols\|Agent_Skills_and_Protocols]] | Agent Skills(SKILL.md·progressive disclosure), MCP, A2A, AG-UI, A2UI, Agentic Commerce(ACP·UCP·AP2) |

### Frameworks

| Document                                                                                    | Contents                                                                                                                             |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks\|Agent Frameworks]] | Framework comparison and selection — Deep Agents, Microsoft Agent Framework, CrewAI, OpenAI/Claude Agent SDK, Pydantic AI and others |
| [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangChain\|LangChain]]               | LCEL, v1 create_agent and Middleware                                                                                                 |
| [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph\|LangGraph]]               | StateGraph, checkpoint and resume                                                                                                    |
| [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LlamaIndex\|LlamaIndex]]             | Indexing-query pipeline, Workflows                                                                                                   |

### Applications

| Document                                                                                              | Content                                                                                                                                          |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Agent_Applications\|Agent_Applications]]     | Category overview                                                                                                                                |
| [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents\|Coding Agents]]               | Context files (AGENTS.md), spec-driven development, Plan→Edit→Verify loop, parallel worktrees, ACI                                               |
| [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Deep_Research_Agents\|Deep Research Agents]] | Planner/Researcher/Synthesizer structure, bounded sub-agents, citation verification, BrowseComp                                                  |
| [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents\|Computer Use Agents]]   | Claude/OpenAI CUA/Gemini screen & browser control, Vision vs. DOM hybrid, sandbox safety                                                         |
| [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Voice_Agents\|Voice Agents]]                 | Pipecat/LiveKit WebRTC, turn-taking & VAD, Cascaded vs. Native S2S low-latency voice agents                                                      |
| [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems\|Autonomous Systems]]     | METR Time Horizon, STaR/AlphaEvolve/Darwin Gödel Machine, kill switch/HITL, stop/interrupt compliance                                            |
| [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents\|Background Agents]]       | Delegated, parallel, and proactive agents; triggers, approval gates, notifications; GPT-6 Pro parallel agents, Claude Duet                       |
| [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce\|Agentic Commerce]]         | UCP·ACP (checkout), AP2 (Mandate), x402·MPP (settlement) layers, AgentCore Payments, infrastructure-enforced spending limits                     |
| [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Security_Agents\|Security Agents]]           | Autonomous vulnerability discovery and patching with AIxCC, Big Sleep, Codex Security; GTIG 2026-11 automated attack report; dual-use governance |

## When to Use an Agent

```mermaid
flowchart LR
    subgraph no["Agent not needed"]
        N1["Simple Q&A<br/>RAG is enough"]
        N2["Fixed transformation task<br/>Linear Flow is enough"]
    end
    subgraph yes["Agent needed"]
        Y1["Multiple steps until task completion"]
        Y2["Dynamically decide when to use tools"]
        Y3["Revise the plan based on intermediate results"]
        Y4["Integrate multiple systems<br/>code execution, search, email, etc."]
    end
```

## Complexity vs Reliability Trade-off

```mermaid
flowchart LR
    subgraph reliability["Higher reliability →"]
        LF1[Linear Flow] --> SA1[Single Agent] --> MA1[Multi-Agent]
    end
    subgraph capability["Stronger capability →"]
        MA2[Multi-Agent] --> SA2[Single Agent] --> LF2[Linear Flow]
    end
    reliability & capability --> RULE["Choose the minimum complexity you need"]
```

## Role in AI Engineering

Agent Engineering is the **frontier of AI automation**. It builds systems that autonomously handle repetitive knowledge work (research, code writing, data analysis), serving as the "brain" of the AI Engineering stack.

## Related Concepts

[[en/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Assurance_Engineering/Guardrail_Engineering]] · [[en/AI/Engineering/Loop_Engineering/Data_Flywheel|Loop_Engineering/Data_Flywheel]] · [[en/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]]
