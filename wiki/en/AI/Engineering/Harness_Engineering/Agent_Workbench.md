---
order: 6
aliases:
  [
    "en/ai/engineering/agent_engineering/agent_infrastructure/eval_driven_development_and_agent_workbench",
  ]
---

# Agent Workbench

## Overview

An **Agent Workbench** is an execution environment with the seven surfaces (instructions, state, scope, feedback, verification, review, handoff) that an agent needs to work reliably. Without these surfaces around the model, even a capable model guesses what "done" means and restarts from zero every session. Among the components of [[en/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]], it is the part that defines and records "the task".

## Agent Workbench: Why Capable Models Still Fail

Ask a frontier model to add input validation code in a real repository — it writes plausible code, declares "done," and stops. But running the tests reveals 2 failures, files unrelated to validation have been touched, and there's no record of what the agent assumed, what it tried first, or what remains.

**The model doesn't misunderstand Python. It misunderstands the "task."** This isn't a model bug — it's a **workbench bug**: the "surfaces around the model" that transform one-shot generation into reliable, resumable engineering are missing.

### 7 Workbench Surfaces

| Surface          | What it holds                                            | Failure without it                   |
| ---------------- | -------------------------------------------------------- | ------------------------------------ |
| **Instructions** | Starting rules, prohibited actions, definition of "done" | Agent guesses what "shippable" means |
| **State**        | Current task, touched files, blockers, next action       | Every session restarts from zero     |
| **Scope**        | Allowed/forbidden files, acceptance criteria             | Changes leak into unrelated code     |
| **Feedback**     | Actual command output captured in the loop               | Declares "success" on a 400 error    |
| **Verification** | Tests, lint, smoke runs, scope checks                    | "Looks fine" goes straight to main   |
| **Review**       | Secondary review from a different role                   | Builder grades their own homework    |
| **Handoff**      | What changed, why, what remains                          | Next session re-discovers everything |

```mermaid
flowchart LR
  Task["Task"] --> Scope["Scope Contract"]
  Scope --> State["Repo Memory"]
  State --> Agent["Agent Loop"]
  Agent --> Feedback["Runtime Feedback"]
  Feedback --> Verify["Verification Gate"]
  Verify --> Review["Reviewer"]
  Review --> Handoff["Handoff"]
  Handoff --> State
```

The loop **closes on a state file, not on conversation history.** Conversation is volatile; the repository is the system of record.

**Workbench vs Prompt Engineering**: Prompting tells "what you want this turn." Workbench tells "how to work across multiple turns and sessions." Most agent failure cases are workbench failures wearing the clothes of prompt engineering.

**Workbench vs Framework**: Frameworks ([[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks|Agent Frameworks]]) provide the runtime (LangGraph, AutoGen, Agents SDK). Workbench provides the space for agents to work _inside_ that runtime. Both are needed.

### Reduction to Distributed System Primitives

Multiple vendors (LangChain, OpenAI, Anthropic, Martin Fowler) are describing the same thing in different vocabularies under the label "harness engineering." But the 7 surfaces reduce to 8 primitives that distributed backend systems have needed for years:

| Primitive            | Identity                                 | Corresponding agent element                                       |
| -------------------- | ---------------------------------------- | ----------------------------------------------------------------- |
| Function             | Typed handler                            | Tool call, rule check, verification step, model call              |
| Worker               | Long-running process                     | Builder, reviewer, verifier, MCP server                           |
| Trigger              | Event source that calls a function       | Agent loop tick, HTTP request, queue message, cron, hook          |
| Runtime              | Boundary deciding what runs where        | Claude Code process, LangGraph runtime                            |
| HTTP/RPC             | Communication line between caller-worker | Tool call protocol, MCP request                                   |
| Queue                | Durable buffer between trigger-worker    | Task board, feedback log, review inbox                            |
| Session Persistence  | State surviving crash/restart            | `agent_state.json`, checkpoints, the repository itself            |
| Authorization Policy | Who can call what function in what scope | Allowed/forbidden files, approval boundaries, MCP capability list |

With this reduction, the "Ralph Loop" (re-injecting original intent into new context when an agent tries to stop early) is simply a requeue trigger with session persistence, and "Plan/Execute/Verify" is just 3 workers communicating via state and a queue. The vocabulary differs by vendor; the engineering is identical.

### Empirical Data — Cases Where Harness Beats Model

```
Terminal Bench 2.0: Same model, only harness changed → coding agent moved from outside top 30 to #5
Vercel: Deleted 80% of agent tools → success rate increased from 80% to 100%
Harvey: Harness optimization alone doubled legal agent accuracy
88% of enterprise AI agent projects fail to reach production
  — failures concentrated in "runtime" not "reasoning"
2025 benchmarks: WebAgent completion rates collapsed from 40~50% to under 10% in long context conditions
  — mostly infinite loops and goal abandonment
```

### Workbench Pack

The 7 surfaces packaged as an installable directory:

```
agent-workbench-pack/
├── AGENTS.md                    # Instructions
├── docs/
│   ├── agent-rules.md
│   ├── reliability-policy.md
│   ├── handoff-protocol.md
│   └── reviewer-rubric.md
├── schemas/
│   ├── agent_state.schema.json  # State
│   ├── task_board.schema.json
│   └── scope_contract.schema.json  # Scope
├── scripts/
│   ├── init_agent.py
│   ├── run_with_feedback.py     # Feedback
│   ├── verify_agent.py          # Verification
│   └── generate_handoff.py      # Handoff
└── bin/install.sh
```

## Relationship Between Eval-Driven Development and Workbench

The two methodologies are complementary. [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval-Driven Development]] decides what success is, and the Workbench's Verification Gate enforces that measurement inside the actual execution loop. Every workbench surface generates a corresponding eval case — for example, Reflexion (→ [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Planning_and_Reflection|Planning & Reflection]]) produces an eval case "does the learned reflection actually apply on retry?", and failure modes ([[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi-Agent Coordination]]) produce a case "does the detector tag known failures?"

## Boundaries

| Document                                                                                                                                                                                                                                                                                  | What it covers                                                                                                                             |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality\|Patch Verification and Test Quality]] · [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows\|Code Review and Approval Workflows]] | Verification and approval of a specific change. How the evidence the Verification Gate collects during a run becomes that change's verdict |

## Role in AI Engineering

Agent Workbench represents the 2026 shift from "how smart is the model" to "how reliable is the system." As the Terminal Bench/Vercel/Harvey cases demonstrate, the same model's success rate changes dramatically based solely on harness (workbench) design. The 7 surfaces in this document are also concrete engineering countermeasures that prevent the failure modes (MASFT/MAST) from [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi-Agent Coordination]] — for example, Verification Gate structurally reduces "Verification Gap" failures, and Handoff reduces "Coordination Failure."

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi-Agent Coordination]] · [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks|Agent Frameworks]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Planning_and_Reflection|Planning & Reflection]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability & Tracing]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking|Benchmarking]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]]

## Sources

- LangChain "The Anatomy of an Agent Harness" — [blog.langchain.com](https://blog.langchain.com/the-anatomy-of-an-agent-harness/)
- MongoDB "The Agent Harness: Why the LLM Is the Smallest Part of Your Agent System" — [mongodb.com](https://www.mongodb.com/company/blog/technical/agent-harness-why-llm-is-smallest-part-of-your-agent-system)
- Anthropic "Effective harnesses for long-running agents" — [anthropic.com](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- Martin Fowler / Böckeler, B. "Harness engineering for coding agent users" — [martinfowler.com](https://martinfowler.com/articles/harness-engineering.html)
- AI Engineering from Scratch, Phase 14 · Lessons 31-42 (Agent Workbench series) — [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch/tree/main/phases/14-agent-engineering)
