---
order: 1
---

# Coding Agents

## Overview

A **Coding Agent** reads a codebase, edits files, and runs tests and builds in a shell to carry out software tasks autonomously (Claude Code, Codex, Cursor Agent, OpenHands [1], Devin, and others). Starting from autocomplete, it has evolved into a **teammate that takes on long, independent work** in the terminal, IDE, and cloud. Code also has **immediate, cheap verifiers — tests, compilers, type checkers**, which made this the domain where agent techniques matured first.

With model capability converging, the differentiator is the **surrounding scaffolding** — context files, tool surface, permissions, verification loop — rather than the model. This document groups those elements from the coding-domain perspective and delegates each element's general theory to the relevant page.

The procedure for running one specific change through spec, delegation, verification, and review is covered in the [[en/AI/Agentic_Software_Engineering/index|Agentic Software Engineering track]]. This document covers the components that make up the tools.

## Components

### 1. Project Context Files

A file at the repository root such as `AGENTS.md` (a tool-neutral convention) or `CLAUDE.md` acts as **persistent instructions loaded automatically every session**. It holds build and test commands, architecture rules, and prohibitions. Design principles:

- **Keep it short**: it is always loaded, so length consumes tokens and brings [[en/AI/Engineering/Context_Engineering/Agentic_Context_Management|Context Rot]] sooner. Split detailed procedures into Skills loaded on demand (→ [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]]).
- **Enforce mechanically what can be enforced mechanically**: use hooks and linters rather than prose rules — a written rule can be violated, a pre-commit check blocks the violation.
- Directory layout examples and Agent Workbench surfaces are in [[en/AI/Engineering/Harness_Engineering/Agent_Workbench|Eval-Driven Development & Agent Workbench]].

### 2. Spec-driven Development

A workflow that **fixes requirements, design, and a task list as a document (spec) before generating code**, then has the agent implement and verify against that spec. Unlike "vibe coding" that starts from a vague one-line prompt, the spec becomes a **human-reviewable intermediate artifact**, reducing intent drift and rework.

Piskala (2026) divides spec rigor into three levels [3] — **spec-first** (written before implementation, then only referenced), **spec-anchored** (the spec is maintained and updated alongside the code), and **spec-as-source** (the spec is the source and the code is a generated artifact). Most teams operate at spec-first or spec-anchored.

| Tool                | Artifact flow                                                                    | Characteristics                                                                                                         |
| ------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| GitHub Spec Kit [4] | constitution → specify → plan → tasks → implement → converge                     | Set project principles (constitution) once, then repeat implement/converge until convergence. Agent-neutral open source |
| Kiro (AWS) [5]      | `requirements.md` → `design.md` → `tasks.md`                                     | Built into the IDE. Runs tasks in dependency-based waves; hooks in `.kiro/hooks/` automate on save and tool-call events |
| OpenSpec [6]        | Per-change `proposal.md` · `specs/` · `design.md` · `tasks.md` → apply → archive | Describes changes to existing (brownfield) codebases as deltas (`ADDED Requirements`, SHALL, WHEN/THEN)                 |

**Limits**: Writing and reviewing a spec has a cost, so it is overkill for one-file fixes. A spec that drifts from the code becomes a wrong source of truth, so with spec-anchored operation, put spec updates into PR checks. A spec only pins down "what"; it does not guarantee correctness, so the tests in the verify loop below remain the final judge.

### 3. Plan → Edit → Verify Loop

```
Explore (read-only)  →  Plan  →  Edit  →  Run tests/lint  →  On failure, re-edit based on logs
```

The key is the last step — **test results are objective feedback**, so the agent converges on execution results rather than its own judgment. Weak tests let an agent produce code that merely passes, so supplement with test-first (TDD) or a separate reviewer agent. The general patterns follow [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/ReAct_Pattern|ReAct Pattern]] and [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Workflow Patterns]].

### 4. Parallel and Background Execution

- **git worktree** isolates working directories so several agents work in the same repository without conflicts
- **Subagent delegation** runs side tasks such as exploration and review in a separate context to protect the main one (→ [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi-Agent Coordination]])
- **Parallel agent orchestration**: Split a feature across several agents, each implementing in its own worktree, then compare and merge the results. The bottleneck moves from execution to **human review**, so cut work units so files do not overlap and have each result come back with its test results attached (→ [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background_Agents]])
- **Cloud/background agents** take an issue and carry it to a PR asynchronously — for long-running infrastructure see [[en/AI/Engineering/Harness_Engineering/Durable_Execution|Durable Execution]] and [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]]
- **Codebase exploration**: active traversal over the live working tree with `ripgrep`, `glob`, and AST/LSP instead of static vector indexes is covered in [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Agentic_Search_and_Code_Retrieval|Agentic Search & Code Retrieval]]

### 5. Permissions and Sandboxing

File writes and shell execution can be irreversible, so **permission modes** (read-only → auto-accept edits → fully autonomous) tune autonomy to risk (→ [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]]). Repository contents, issue bodies, and dependency READMEs are **untrusted input**, so any environment where the Lethal Trifecta holds (secret access + untrusted content + external communication) needs a sandbox and approval gates (→ [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt Injection Defense]], [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent Sandboxes]]).

### 6. Agent–Computer Interface (ACI)

SWE-agent [2] showed that a **purpose-built command interface** for agents (file viewer, linted editor, concise search output) improves performance substantially over a raw shell. That tool output format is a performance variable is the same theme as tool design in [[en/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool Use & Function Calling]].

## Evaluation

| Benchmark                | Measures                                               |
| ------------------------ | ------------------------------------------------------ |
| SWE-bench Verified / Pro | Resolving real GitHub issues (judged by tests passing) |
| Terminal-Bench           | Composite shell tasks in a terminal environment        |

For details and limitations (contamination, saturation) see [[en/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking|Benchmarking]]. Scores **vary heavily with harness configuration**, so the same model is not comparable across different scaffolding. A regression eval set built on your own codebase is the final basis for judgment.

## Boundaries

| Document                                                                                                | Covers                                                                                   |
| ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks\|Agent Frameworks]]             | Agent SDKs (Claude Agent SDK, etc.) in general                                           |
| [[en/AI/Engineering/Harness_Engineering/Agent_Workbench\|Agent Workbench]]                              | The seven Workbench surfaces                                                             |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval-Driven Development]] | Evaluation-driven development                                                            |
| [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems\|Autonomous Systems]]       | Permission modes, safety controls, long-running execution                                |
| [[en/AI/Agentic_Software_Engineering/index\|Agentic Software Engineering]]                              | Spec, delegation, verification, and approval for a specific change                       |
| **This document**                                                                                       | Integrated view of coding-specific elements (context files, spec, verify loop, worktree) |

## Role in AI Engineering

Coding agents are the **testbed** of agent engineering. Because objective verifiers (tests, compilers) exist, new techniques — context files, Skills, sub-agent delegation, sandboxed permission models, background execution — are validated here first and then spread to other domains. For the same reason failure modes surface here first: code that edits or special-cases tests just to pass is a reward-hacking case in both training and evaluation ([[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/Reward_Models_and_Verifiers|Reward Models & Verifiers]]), so include hidden tests, change-scope checks and human review in the verification loop. From a team's perspective, **making the repository itself agent-friendly** (instruction files, tests, lint rules) shapes productivity as much as the choice of model.

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks|Agent Frameworks]] · [[en/AI/Engineering/Harness_Engineering/Durable_Execution|Durable Execution]] · [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Agentic_Search_and_Code_Retrieval|Agentic Search & Code Retrieval]] · [[en/AI/Engineering/Harness_Engineering/Agent_Workbench|Eval-Driven Development & Agent Workbench]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking|Benchmarking]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt Injection Defense]] · [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent Sandboxes]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background Agents]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Security_Agents|Security_Agents]] · [[en/AI/Agentic_Software_Engineering/index|Agentic Software Engineering]]

## Sources

- **[1]** Wang et al. (2024) "OpenHands: An Open Platform for AI Software Developers as Generalist Agents" — [arXiv:2407.16741](https://arxiv.org/abs/2407.16741)
- **[2]** Yang et al. (2024) "SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering" — [arXiv:2405.15793](https://arxiv.org/abs/2405.15793)
- Jimenez et al. (2024) "SWE-bench: Can Language Models Resolve Real-World GitHub Issues?" — [arXiv:2310.06770](https://arxiv.org/abs/2310.06770)
- AGENTS.md — [agents.md](https://agents.md)
- **[3]** Piskala (2026) "Spec-Driven Development: From Code to Contract in the Age of AI Coding Assistants" — [arXiv:2602.00180](https://arxiv.org/abs/2602.00180)
- **[4]** GitHub Spec Kit — [github.com/github/spec-kit](https://github.com/github/spec-kit)
- **[5]** Kiro Docs "Specs" · "Hooks" — [kiro.dev/docs/specs](https://kiro.dev/docs/specs/)
- **[6]** OpenSpec — [github.com/Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec)
