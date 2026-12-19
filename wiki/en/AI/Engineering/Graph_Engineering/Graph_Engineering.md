---
order: 0
nav_order: 90
---

# Graph Engineering

## Overview

**Graph Engineering** is a term that emerged in the industry around July 2026, pointing to the next stage after [[en/AI/Engineering/Loop_Engineering/Loop_Engineering|Loop Engineering]]. While Loop Engineering made **a single agent's behavior cycle** (observe → reason → act → verify) programmable, Graph Engineering treats **an entire organization made of many loops and agents** as the object of engineering — explicitly designing which nodes exist, what each one owns, which transitions are permitted, and how different loops watch, constrain, and correct one another.

```mermaid
flowchart LR
    A["Prompt Engineering<br/>(control one response)"] --> B["Context Engineering<br/>(control what the model sees)"]
    B --> C["Harness Engineering<br/>(tools/memory/verification as a whole)"]
    C --> D["Loop Engineering<br/>(one agent's improvement cycle)"]
    D --> E["Graph Engineering<br/>(a network of loops/agents)"]
```

## Naming Lineage

Carlos E. Perez (Intuition Machine) frames this as the latest stage in a naming lineage: `prompt → context → harness → loop → graph engineering`. LangChain (Sydney Runkle) pushes back on its novelty — "composing agents as graphs is what LangGraph has done for three years" — and the concern with designing multi-agent organizations goes back to Horling & Lesser's (2005) survey of organizational paradigms. Two things are genuinely new: **each node in the graph can now hold a full agent that reasons and acts on its own**, and so you must govern **an organization that changes shape at runtime** rather than an org chart fixed at design time.

## Three Perspectives

Three camps define the same term from different angles. The sub-documents center on the TrueFoundry/Eigent perspective (organizational topology, loop-of-loops).

| Perspective | Core Claim | Focus |
|-------------|------------|-------|
| **LangChain** | Structural constraints on agent behavior via graphs (nodes/edges/state). What's new is that a node can now contain a full agent | Implementation mechanics |
| **TrueFoundry** | Explicitly designing the **topology** of a multi-agent system — which nodes exist, what each owns, which transitions are permitted | Organizational structure + governance |
| **Eigent** | Wiring multiple feedback loops (metrics, evals, audits, policies, workflows) into a network that watches, constrains, and corrects itself | Network of loops |

## Sub-documents

| Document | Content |
|----------|---------|
| [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Topology\|Multi-Agent Topology]] | Node/edge types, dynamic routing (LangGraph `Send()`), governance (identity/budget/guardrail hooks), Graph-of-Agents academic grounding |
| [[en/AI/Engineering/Loop_Engineering/Loop_Networks_and_Anchors\|Loop Networks and Anchors]] | Work Graph vs Improvement Graph, 4 structural failure modes (Goodhart's Law, etc.), Anchors (external fixed reference points) |

## Boundaries with Other Graph Concepts

| Concept | What the graph means | Question it answers |
|---|---|---|
| [[en/AI/Engineering/Flow_Engineering/Graph_Flow/Graph_Flow\|Graph Flow]] | Execution-flow graph (StateGraph, conditional edges, cycles) | How do you write the graph as code? |
| [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/GraphRAG\|GraphRAG]] / [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Knowledge_Graph\|Knowledge Graph]] | Data graph (entities and relations) | What do you retrieve? |
| Graph Engineering | Organizational graph (node authority and budgets, monitoring and vetoes between loops) | Who can do what? |

## Role in AI Engineering

Graph Engineering is the top layer that surfaces and manages failures invisible at the single-agent, single-loop level — loops that conflict with each other (Inter-loop Conflict), or one agent's optimization undermining another agent's goal. If [[en/AI/Engineering/Loop_Engineering/Loop_Engineering|Loop Engineering]] asked "does this one system improve itself?", Graph Engineering asks "do multiple improvement systems improve together without undermining each other?"

## Related Concepts
[[en/AI/Engineering/Loop_Engineering/Loop_Engineering|Loop Engineering]] · [[en/AI/Engineering/Flow_Engineering/Graph_Flow/Graph_Flow|Graph Flow]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi-Agent Coordination]] · [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance|AI Governance & Compliance]]

## Sources
- Horling, B. & Lesser, V. (2005) "A Survey of Multi-agent Organizational Paradigms" — Knowledge Engineering Review 19(4):281-316
- LangChain, ["3 Years of Graph Engineering with LangGraph"](https://www.langchain.com/blog/3-years-of-graph-engineering-with-langgraph) (2026)
- LangChain, ["The Art of Loop Engineering"](https://www.langchain.com/blog/the-art-of-loop-engineering) (2026)
- TrueFoundry, ["Graph Engineering for Multi-Agent Systems: Architecture, Governance, and Observability"](https://www.truefoundry.com/blog/graph-engineering-enterprise-guide) (2026)
- Eigent, ["Graph Engineering for AI Agents"](https://www.eigent.ai/blog/graph-engineering-ai-agents) (2026)
- Carlos E. Perez (Intuition Machine), ["Is Graph Engineering Here? LangChain Says It's Nothing New"](https://ai-engineering-trend.medium.com/is-graph-engineering-here-langchain-says-its-nothing-new-17a35a2bad37) (2026)
