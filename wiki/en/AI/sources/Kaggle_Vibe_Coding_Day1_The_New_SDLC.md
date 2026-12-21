---
aliases:
  - ai/sources/kaggle_vibe_coding_day1_the_new_sdlc
---

# Kaggle Vibe Coding Day 1: The New SDLC with Vibe Coding

## Metadata

- **File Name**: `Day_1_v3.pdf`
- **Authors**: Addy Osmani, Shubham Saboo, Sokratis Kartakis — Contributors Elia Secchi, Julia Wiesinger, Anant Nawalgaria
- **Published**: May 2026
- **Length**: 51 pages
- **Document Type**: White Paper
- **Related Fields**: AI Engineering, Agentic Software Engineering
- **Subject**: The spectrum from vibe coding to [[en/AI/Engineering/Agent_Engineering/Agent_Engineering|Agentic Engineering]] and the corresponding restructuring of the SDLC — Factory Model, Harness, Conductor/Orchestrator, and Economics
- **Source (URL)**: https://kaggle.com/whitepaper-the-new-SDLC-with-vibe-coding
- **Date Accessed**: 2026-12-21

## Summary

This white paper argues that the core activity of a developer is shifting from "writing code" to "designing systems that express intent and translate that intent into working software." A single sentence in the conclusion encapsulates the entire thesis: **"Structure scales, vibes don't."** While vibe coding may be effective for exploration or personal projects, software that organizations rely on requires specifications, tests, guardrails, and human architectural oversight (p.47).

## The Spectrum of Vibe Coding and Agentic Engineering (p.12)

The white paper views these two approaches not as a dichotomy, but as endpoints. The differentiator is not whether AI is used, but **how thick the structure, verification, and human judgment surrounding the output are**. We compare them across six dimensions—specification method, verification method, codebase understanding, error handling, scope of application, and risk profile—with the three representative points as follows:

| Dimension     | Vibe Coding                                  | Structured AI-Assisted      | Agentic Engineering                                    |
| ------------- | -------------------------------------------- | --------------------------- | ------------------------------------------------------ |
| Specification | Natural language prompts                     | Detailed prompts + examples | Formal specifications, architecture docs, memory files |
| Verification  | Manual check ("Does it look like it works?") | Selective testing           | Automated test suites, CI/CD gates                     |
| Scope         | Prototypes, scripts, hackathons              | Feature units               | Production-scale teams                                 |

## Context Engineering (p.15)

The white paper divides the context provided to an agent into six types: Instructions, Knowledge, Memory, Examples, Tools, and Guardrails. The core technique lies in deciding whether to place each type in static context, provided in advance, or dynamic context, retrieved when needed. This perspective aligns with the framework of [[en/AI/Engineering/Context_Engineering/Context_Engineering|Context Engineering]].

## New SDLC and Factory Model (p.19–26)

This section summarizes how each stage—Requirements Definition, Design, Implementation, Testing, Review/Deployment, and Maintenance—is transformed by AI (p.21–24). The unifying concept is the **Factory Model** (p.24). The developer's primary deliverable is no longer code, but a **system that produces code**. This system consists of specifications and context, agents that transform specifications into implementation, testing and quality gates, feedback loops that return failures to the agents, and guardrails that define the safety boundaries. Just as a factory manager does not assemble parts by hand, developers provide success criteria and let agents iterate.

## Harness Engineering (p.26–30)

The whitepaper refers to the entire execution environment surrounding a model as the Harness. There are six components (p.28).

1. **Instructions and Rule Files**: AGENTS.md, CLAUDE.md, GEMINI.md, skill files, and sub-agent prompts
2. **Tools**: Functions, MCP servers, APIs, and the prose explaining when to use them
3. **Sandboxes and Execution Environments**: Where code actually runs and what it cannot access
4. **Orchestration Logic**: Sub-agent creation, model routing, and handoffs between specialized agents
5. **Guardrails or Hooks**: Deterministic code executed before tool calls, after file edits, or before commits
6. **Observability**: Logs, traces, evaluations, and cost/latency measurements

The whitepaper emphasizes that this surface area is "the team's surface area, not the model provider's." In terms of SDLC stages, Requirements·Planning·Architecture corresponds to Harness configuration, Implementation to Harness execution, Testing·QA to the feedback loop, and Review·Deployment·Maintenance to Harness observability (p.29–30). For related implementation concepts, refer to [[en/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]], [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions and Hooks]], and [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent Sandboxes]].

## The Developer's Role: Conductor and Orchestrator (p.31–34)

- **Conductor Mode**(p.32): The developer works in real-time with an AI pair programmer in the IDE, directly directing every change. This is suitable for complex logic, debugging, and unfamiliar codebases. However, if the developer directs every keystroke, throughput improvements are limited.
- **Orchestrator Mode**(p.33): The developer defines goals, assigns them to agents, and reviews the results. Agents work in parallel in the background. This is suitable for bug fixes, implementing features with established patterns, migrations, and test generation. The required competencies are specification, decomposition, and evaluation.

The **80% Problem**(p.34) is also addressed. Agents can quickly generate about 80% of the functional code, but the remaining 20%—edge cases, error handling, integration points, and subtle accuracy requirements—demands deep contextual knowledge that current models often lack. AI errors have shifted from simple syntax mistakes to conceptual failures, such as incorrect assumptions about business logic or missing requests for clarification; because the code "looks correct," detection is more difficult. The whitepaper recommends letting AI handle rapid implementation while humans focus on ambiguous requirements, architectural trade-offs, and accuracy verification.

## Economics (p.39–42)

The white paper adopts a **TCO (Total Cost of Ownership)** perspective rather than focusing solely on speed. It divides investment into CapEx for initial deployment and OpEx for operation, modification, and maintenance, noting that in the AI era, OpEx is heavily driven by token economics.

- **Vibe Coding**: Low CapEx but high OpEx ("Hidden Debt"). Token consumption for every interaction accumulates, increasing operational costs.
- **Agentic Engineering**: High CapEx (design, specification, test construction) but low OpEx.
- **Context Engineering** is presented as a financial lever that controls costs (p.41); scalability is improved through dynamic context and skills (p.42), and costs can be reduced through model routing tailored to task difficulty (p.42).

Since this section does not provide specific unit prices or figures, the comparison should be understood only in terms of qualitative structure.

## Introduction Guide and Conclusion (p.43–47)

The white paper provides starting points categorized by individual developers, engineering leaders, and organizational units (p.43–45). In the conclusion, the shift in roles from ambient, workflow, and autonomous agents, the Factory Model, and from Conductor to Orchestrator is summarized as the "unchanging mental model" (p.47).

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Engineering|Agent Engineering]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]] · [[en/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]] · [[en/AI/Engineering/Context_Engineering/Context_Engineering|Context Engineering]] · [[en/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval-Driven Development]] · [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Cost_Engineering|Cost Engineering]] · [[en/AI/Engineering/Loop_Engineering/Loop_Engineering|Loop Engineering]]
