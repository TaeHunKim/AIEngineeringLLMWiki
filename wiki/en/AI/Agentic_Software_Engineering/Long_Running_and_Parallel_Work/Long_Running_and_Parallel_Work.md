---
order: 6
---

# Long-Running and Parallel Work

## Overview

Work that does not finish in one session, repositories that several agents change at the same time, and runs that proceed while no one is present all raise the same questions. Where does agent state live, how are conflicts merged, when does a run stop, and who approves it? This chapter splits those questions across three documents. The main topics are the record format for handing off long-running work, how parallel work is isolated and merged, and how the permissions of remote runs are limited.

## Document Structure

- [[en/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Session_Handoff_and_Long_Horizon_Tasks|Session_Handoff_and_Long_Horizon_Tasks]]: Initialization artifacts, one feature at a time, resume procedure, done criteria, and stop limits
- [[en/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Parallel_Worktrees_and_Integration|Parallel_Worktrees_and_Integration]]: Isolation units, splitting shared failures, contract conflicts after files are separated, merge order and re-verification, concurrent review limits, and shared host paths
- [[en/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Async_CI_and_Remote_Agents|Async_CI_and_Remote_Agents]]: Asynchronous issue-to-PR flows, trigger limits, checks on the automatic execution scope and credentials of remote runs, and waiting for plan approval

## Core Question

> What fixes the state, conflicts, stops, and approvals of agents that span sessions, split into several branches, and run without a person present?

The three documents share one principle: state is fixed in files and records, conflicts are managed through shared contracts and merge order, and the scope of execution is limited by triggers and permissions. Product-specific defaults and settings are checked in [[en/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool_Reference]].

## Related Concepts

[[en/AI/Agentic_Software_Engineering/index|Agentic Software Engineering]] · [[en/AI/Engineering/Harness_Engineering/Durable_Execution|Durable_Execution]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background_Agents]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi_Agent_Coordination]]

## Sources

- **[1]** Anthropic, "Effective harnesses for long-running agents", 2025-11-26 — https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents (Accessed 2026-12-21)
- **[2]** OpenAI, "Harness engineering: leveraging Codex in an agent-first world", 2026-02-11 — https://openai.com/index/harness-engineering/ (Accessed 2026-12-21)
- **[3]** Stripe, "Minions: Stripe's one-shot, end-to-end coding agents", 2026-02-09 — https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents (Accessed 2026-12-21)
- **[4]** Anthropic, "Building a C compiler with a team of parallel Claudes", 2026-02-05 — https://www.anthropic.com/engineering/building-c-compiler (Accessed 2026-12-21)
- **[5]** OpenHands Docs, "Run Each Conversation in Its Own Docker Container" — https://docs.openhands.dev/openhands/usage/agent-canvas/backend-setup/docker-execution (Accessed 2026-12-21)
- **[6]** GitHub, "GitHub Copilot cloud agent", GitHub Docs — https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent (Accessed 2026-12-21)
- **[7]** OpenHands, "Getting started with OpenHands Cloud", OpenHands Docs — https://docs.openhands.dev/openhands/usage/cloud/openhands-cloud (Accessed 2026-12-21)
- **[8]** Google, "Remote Agents", Antigravity Docs — https://antigravity.google/docs/remote-agents/ (Accessed 2026-12-21)
- **[9]** OpenAI, "An open-source spec for Codex orchestration: Symphony", 2026-04-27 — https://openai.com/index/open-source-codex-orchestration-symphony/ (Accessed 2026-12-21)
- **[10]** openai/symphony, GitHub repository (Apache-2.0 label) — https://github.com/openai/symphony (Accessed 2026-12-21)
