---
order: 2
---

# Parallel Worktrees and Integration

## Overview

Running several agents at once raises throughput, but they compete for the same files, the same execution environment, and the same base branch. The difficulty of parallelization lies less in the number of agents than in three questions. What does each task touch? In what order and by whom are the results merged? What is re-verified after merging? This document covers isolation units, splitting shared failures, semantic conflicts that remain after files are separated, merging and re-verification, limits on concurrent reviews, and shared host paths.

Git worktree is a feature that creates multiple branch-specific working directories in one repository. OpenAI describes booting the app per worktree so that Codex can launch an independent instance for each change [1]. Anthropic's C compiler experiment gave each agent its own container and clone instead of a worktree [2]. Both approaches share the property that no two agents share one working directory.

## Core Concepts and Decision Criteria

### 1. Isolation Units

| Unit                 | What is isolated                         | What remains shared                                           | Suitable when                                                      |
| -------------------- | ---------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------ |
| Worktree             | Working directory and branch             | The git object store, ports, caches, and other host resources | Short parallel tasks on the same machine                           |
| Clone and container  | Files, processes, and most runtime state | The remote upstream and mounted host paths                    | Long-running tasks, or tasks whose runtime state must not mix      |
| Remote cloud session | The entire execution environment         | Repository connection permissions and secrets                 | Work done while no one is present (see Async_CI_and_Remote_Agents) |

### 2. Splitting Shared Failures

When Anthropic built a C compiler that could compile the Linux kernel using 16 agents, the bottleneck was not file conflicts but **every agent trying to fix the same failure at the same time**. Compiling the kernel is one large task, not hundreds of independent tests. Every agent hit the same bug, made the same fix, and overwrote the others' changes. Adding agents did not help [2]. The remedy was to use GCC as a known-good oracle. Most kernel files were compiled randomly with GCC, and only the remaining files were handled by Claude's compiler. When a failure appeared, the set of files handled by GCC was narrowed to locate the responsible file. This structure let each agent fix different bugs in different files in parallel [2].

Conflicts in task selection were prevented with lock files. Each agent locked a task by creating a text file named after it under `current_tasks/`. When two agents tried to create the same lock, git synchronization made the second agent choose a different task [2].

### 3. API Semantic Conflicts Despite Separate Files

A merge tool reporting no conflict does not mean the meaning is correct. Hypothetical example. Agent A changes the unit of `calculateFee` from an integer in won to an integer in cents. Agent B writes a settlement module in a new file that calls the same function assuming won. The two changes merge cleanly because the files do not overlap, yet the fee differs by a factor of 100. The remedy is to fix the shared contract (unit, rounding, error format) first as an output of one task, and to make the other tasks depend on that contract. Run contract tests after integration.

### 4. Merge Order, Integration Owner, and Re-verification

- **Merge order**: Merge shared dependencies such as contracts and schemas first, then the features built on them.
- **Integration owner**: Assign one party (one person or one session) to decide the merge order and resolve conflicts. When each agent pulls, merges, and pushes to main directly, merge conflicts occur often and coordination cost grows, as in Anthropic's experiment [2].
- **Re-verification**: A verification is valid only for the base it was run against. If the target base has changed, run the integration tests again on the latest base.

Worktrees isolate files and branches, not shell permissions or network access. Configure those boundaries separately in the execution environment.

### 5. Limiting Concurrent Reviews

Parallel generation enlarges the review queue. Decide how many PRs a reviewer can examine at once, and stop creating new tasks when that number is reached. The appropriate number depends on the team's review capacity, so this document does not recommend a specific figure. The review process itself is covered in [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code_Review_and_Approval_Workflows]].

### 6. Shared Host Paths

Even an isolated container makes a host directory a shared resource once that directory is bind-mounted. OpenHands' per-conversation Docker mode documentation describes running each conversation in a separate container with the workspace and persistence directories bind-mounted [3]. If two conversations mount the same host path, files and persistence state can change together. This is an inference from the mount structure described in the documentation; the actual collision was not reproduced.

## Failure Cases and Counterexamples

### 1. Shared Failures in the 16-Agent C Compiler Experiment

This summarizes Anthropic's account [2]. Nearly 2,000 Claude Code sessions ran over two weeks, consuming 2 billion input tokens and 140 million output tokens, for a total API cost just under $20,000. The output was a Rust-based C compiler of about 100,000 lines that builds Linux 6.9 for x86, ARM, and RISC-V. The author stated that the project was designed as a capability benchmark. These figures apply to the specific conditions of Opus 4.6, minimal supervision, and a kernel build. They should not be used to predict the cost of other tasks.

The experiment built two constraints into its design. First, the author noted that agents have no sense of time and can spend hours running tests without progress, so the harness printed progress infrequently and offered a default option that runs a random 1% or 10% sample. Second, to keep thousands of bytes of useless output from polluting the context window, the harness printed only the key results and wrote the rest to files [2]. Both constraints treat the volume of tool output as a design target in long-running work.

### 2. Contract Conflicts After Files Are Separated

Hypothetical example. This is the fee-unit case from Section 3. A clean merge is not evidence that the integration is correct. If a task is marked complete on the basis of zero merge conflicts alone, without contract tests, the failure surfaces only in operation.

### 3. Shared Bind Mount

Hypothetical example. Two agents mount the same host directory at `/workspace` in their containers and each works on a different branch. Even with separate containers, writing to the same files means one agent's build artifacts can leak into the other's tests. The remedy is to separate the host-side path for each task.

### 4. Counterexample: Parallelizing Entangled Work

If tasks change the internal structure of the same module together, parallelization only adds merge cost and rework. Before parallelizing, check the overlap of files and contracts between tasks, and run overlapping tasks sequentially.

## Deliverable Example

A hypothetical integration plan. It has not been execution-verified.

```text
integration-plan (hypothetical example)
base: main @ 7f3e9a0 (verified 2026-12-20 18:00)
1. contract/fee-unit        add unit contract test             owner: session A
2. feature/settlement       depends on contract 1              owner: session B (starts after 1 is merged)
3. feature/invoice-export   independent. No file overlap with 2 owner: session C
Integration owner: session D (decides merge order, resolves conflicts, runs final tests)
Before merge: full suite and contract tests on candidate integrated with latest base
After merge: separately observe deployment and production
Concurrent review limit: 2 PRs (hypothetical value)
```

## Boundary Definition

| Document                                                                                                                                | Subject                                               | Relationship to this document                                                                              |
| --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Harness_Engineering/Agent_Workbench\|Agent_Workbench]]                                                              | Composition of the working environment used by agents | Environment composition is covered there; merge rules for parallel work are covered here                   |
| [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes\|Agent_Sandboxes]]                                                              | Execution isolation mechanisms                        | Criteria for choosing an isolation unit are covered here; the security model of sandboxes is covered there |
| [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination\|Multi_Agent_Coordination]]                             | Role and communication design for multiple agents     | This document covers conflicts and merges over the same repository                                         |
| [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Topology\|Multi_Agent_Topology]]                                     | Connection structures among agents                    | This document covers merge and re-verification procedures instead of structure choice                      |
| [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Task_Scoping_and_Delegation\|Task_Scoping_and_Delegation]]              | Task splitting and delegation criteria                | Criteria for identifying independent tasks are covered there; the merge stage is covered here              |
| [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows\|Code_Review_and_Approval_Workflows]] | PR review and approval                                | Concurrent review limits are covered here; the review procedure itself is covered there                    |

## Related Concepts

[[en/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Session_Handoff_and_Long_Horizon_Tasks|Session_Handoff_and_Long_Horizon_Tasks]] · [[en/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Async_CI_and_Remote_Agents|Async_CI_and_Remote_Agents]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background_Agents]] · [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]]

## Sources

- **[1]** OpenAI, "Harness engineering: leveraging Codex in an agent-first world", 2026-02-11 — https://openai.com/index/harness-engineering/ (Accessed 2026-12-21)
- **[2]** Anthropic, "Building a C compiler with a team of parallel Claudes", Nicholas Carlini, 2026-02-05 — https://www.anthropic.com/engineering/building-c-compiler (Accessed 2026-12-21)
- **[3]** OpenHands Docs, "Run Each Conversation in Its Own Docker Container" (latest page version, version not stated) — https://docs.openhands.dev/openhands/usage/agent-canvas/backend-setup/docker-execution (Accessed 2026-12-21)
