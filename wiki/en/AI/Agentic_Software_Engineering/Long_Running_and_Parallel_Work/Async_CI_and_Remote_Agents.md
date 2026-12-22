---
order: 3
---

# Async CI and Remote Agents

## Overview

Products now exist in which an agent picks up an issue while no one is at the terminal, creates a branch, and opens a PR. This flow separates the working time of the agent from the waiting time of people. However, execution happens outside human supervision, so before approving it you must first confirm what starts automatically and which credentials and repository permissions the execution environment can reach. This document covers the structure of asynchronous flows, trigger limits, checks on the automatic execution scope and credentials of remote runs, and waiting for plan approval. Product-specific defaults and settings are checked in the tool reference.

## Core Concepts and Decision Criteria

### 1. Structure of Asynchronous Flows

The flow has four stages: a work request, agent execution in a cloud or remote environment, creation of a branch and PR, and human review and merge. Human intervention is concentrated at the start and the end. The way public product documentation describes these flows is as follows.

| Product                    | How it starts                                                                               | Execution and result                                                                                     | Source   |
| -------------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | -------- |
| GitHub Copilot cloud agent | Issues, PR comments, Agents UI, API, CLI, MCP, automations (schedules or repository events) | Researches the repository, changes code, and creates a pull request for review                           | [1]      |
| OpenHands Cloud            | Starts a conversation after connecting a repository such as GitHub in the web UI            | Works in a hosted OpenHands environment                                                                  | [2]      |
| Antigravity Remote Agents  | Starts from the web, the App, or the CLI                                                    | Runs in a Google-managed cloud environment and keeps running after the browser is closed                 | [3]      |
| Symphony                   | Open tasks on an issue board such as Linear                                                 | Assigns an agent to each open task, and humans review the results. It is an Apache-2.0 public repository | [4], [5] |

### 2. Trigger Limits

Automatic triggers determine the scope of execution. Copilot's automations can start the cloud agent on a schedule, in response to repository events, or through the API [1]. The more such paths exist, the more important it is to list who can start a run, with what input, and in which repository. The principles are as follows. Limit automatic starts to trusted authors and explicit labels, and distinguish in the records between runs started by a person and runs started automatically. These principles are this document's recommendations, not claims made in the product documentation.

### 3. Automatic Execution Scope and Credential Exposure

Before approving a remote run, check the following.

- Who can start a run: whether issue authors, comment authors, and external contributors are included
- The repositories the execution environment can access and their permissions: read, write, push, and whether workflow files can be modified
- At which stage secrets and environment variables are injected
- The network egress scope: whether a firewall or allow list is configured. Copilot's documentation includes settings for firewalls and private network connections [1]
- Whether results can be merged without human approval

The Antigravity Remote Agents documentation states that private repositories connected to one project must belong to the same GitHub user or organization owner. It also states that on work accounts, GitHub repository connections are not available for Remote Agents [3]. The range of connectable repositories depends on account type and ownership structure, so the range should be confirmed on the actual account before adoption.

### 4. Waiting for Plan Approval

This investigation did not confirm whether a remote run waiting for plan approval has a time limit, or whether the run is cancelled when that time elapses. This document does not state a time limit value. Before adoption, check the product's approval-waiting policy directly.

## Failure Cases and Counterexamples

### 1. External Input Starts an Automatic Run

Hypothetical example. Assume anyone can open an issue in a public repository and every issue has an automatic trigger attached. If an outsider puts an instruction to change a specific file into the issue body, the agent may accept that instruction as a work request. The remedy is to limit triggers to trusted authors and labels, and to place defenses against instruction injection from external input before execution ([[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]]).

### 2. Permission Inheritance in Remote Runs

Hypothetical example. Assume a remote run receives a personal token as is and runs with repository write permission and deployment secrets together. If the PR the agent creates is combined with automatic merge settings, the change can reach deployment without human approval. The remedy is to issue a separate token for each task to narrow write scope, and not to inject deployment secrets into the remote execution environment.

### 3. Counterexample: Work That Suits a Synchronous Session

Exploratory research and work that requires design decisions do not suit asynchronous execution, because a person must change direction midway. Asynchronous execution fits work with clear completion conditions that is easy to roll back when it fails.

## Deliverable Example

A hypothetical draft of a team policy. The values are examples and were not verified in an actual product.

```text
remote-run-policy (hypothetical example)
trigger:      Start only for issues by authors with repository write permission that carry the label "agent-ok"
scope:        One target repository. Only branch creation and PR creation are allowed. Merging and modifying workflow files are prohibited
credentials:  Exclude deployment keys. Inject only test tokens. Issue per task
network:      Allow only the package registry and the internal test endpoint
review:       Label the PR "agent-generated". Merge only after at least one human approval
stop:         Stop after two CI failures and leave the failure log as a PR comment
```

## Boundary Definition

| Document                                                                                                                                | Subject                                                                  | Relationship to this document                                                                              |
| --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents\|Background_Agents]]                                         | The concept of background agents                                         | This document covers the operational checks for the flow from issue to PR                                  |
| [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes\|Agent_Sandboxes]]                                                              | Execution isolation mechanisms                                           | The isolation model of remote environments is covered there; the check on permission scope is covered here |
| [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks\|Permissions_and_Hooks]]                                                  | Permission rules and hooks                                               | How to express remote-run policy as rules is covered there                                                 |
| [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense\|Prompt_Injection_Defense]]                                   | Attacks in which external input changes instructions, and their defenses | The defense against untrusted issue input is covered there                                                 |
| [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human_in_the_Loop]]                                                          | Human approval points                                                    | Referenced when deciding where plan approval and merge approval belong                                     |
| [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows\|Code_Review_and_Approval_Workflows]] | PR review and approval                                                   | The procedure for reviewing a PR created by a remote run is covered there                                  |
| [[en/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference\|Tool_Reference]]                                                    | Product-specific defaults and settings                                   | Product default settings are checked there                                                                 |

## Related Concepts

[[en/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Session_Handoff_and_Long_Horizon_Tasks|Session_Handoff_and_Long_Horizon_Tasks]] · [[en/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Parallel_Worktrees_and_Integration|Parallel_Worktrees_and_Integration]] · [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions_and_Hooks]] · [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]]

## Sources

- **[1]** GitHub, "GitHub Copilot cloud agent", GitHub Docs — https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent (Accessed 2026-12-21)
- **[2]** OpenHands, "Getting started with OpenHands Cloud", OpenHands Docs — https://docs.openhands.dev/openhands/usage/cloud/openhands-cloud (Accessed 2026-12-21)
- **[3]** Google, "Remote Agents", Antigravity Docs — https://antigravity.google/docs/remote-agents/ (Accessed 2026-12-21)
- **[4]** OpenAI, "An open-source spec for Codex orchestration: Symphony", 2026-04-27 — https://openai.com/index/open-source-codex-orchestration-symphony/ (Accessed 2026-12-21)
- **[5]** openai/symphony, GitHub repository (Apache-2.0 label) — https://github.com/openai/symphony (Accessed 2026-12-21)
