---
order: 0
nav_order: 50
---

# Harness Engineering

> Safety, evaluation, and governance are covered by [[en/AI/Engineering/Assurance_Engineering/Assurance_Engineering|Assurance Engineering]].

## Overview

A **harness** is all the code, configuration, and execution logic that wraps a model and turns it into a working agent. LangChain summarizes this as `Agent = Model + Harness` — everything that is not the model is harness. A model only takes input and produces output; keeping state, executing code, reaching current information, and setting up an environment are provided by the harness. **Harness Engineering** is the work of designing that scaffold and, each time an agent fails, finding what was missing and adding it to the environment.

Three primary sources outline the area.

- **Anthropic** "Effective harnesses for long-running agents" (2025-11-26): for work spanning multiple context windows, roles are split between an initializer agent that builds the environment in the first session (init script, progress file, initial commit, feature list) and a coding agent that advances one feature per later session and leaves artifacts the next session can read.
- **OpenAI** "Harness engineering" (2026-02-11): the experience of building an internal product with Codex alone, without humans writing code directly. By OpenAI's own report, about a million lines and roughly 1,500 PRs were produced over five months. The human job shifts to designing environments, specifying intent, and building feedback loops. A short `AGENTS.md` serves as a table of contents rather than an encyclopedia, the repository's `docs/` is the system of record, and architectural invariants are enforced mechanically with custom linters and structural tests.
- **LangChain** "The Anatomy of an Agent Harness" (2026-03-10): lists as components the system prompt, tools, Skills and MCPs with their descriptions, bundled infrastructure (filesystem, sandbox, browser), orchestration logic (subagent spawning, handoffs, model routing), and hooks and middleware for deterministic execution (compaction, continuation, lint checks).

```mermaid
flowchart TD
    M["Model"] <--> LOOP["Agent loop"]
    subgraph H["Harness"]
        LOOP --> CTX["Context injection and compaction"]
        LOOP --> TOOL["Tool execution contract"]
        TOOL --> PERM["Permissions, hooks, approval"]
        PERM --> SBX["Sandbox"]
        LOOP --> STATE["State files and durable execution"]
        SBX --> VERIFY["Verification and feedback"]
        VERIFY --> LOOP
    end
```

## Components and Documents

| Component                 | Question it answers                                                | Document                                                                                                                                                                                                     |
| ------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tool execution contract   | How is a model's request validated and executed                    | [[en/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling\|Tool Use & Function Calling]]                                                                                                         |
| Permissions and hooks     | How is tool execution controlled and validated?                    | [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks\|Permissions and Hooks]]                                                                                                                       |
| Approval and intervention | Where does a human stop and check                                  | [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human-in-the-Loop]]                                                                                                                               |
| Sandbox                   | Where does generated code run, and what can it access              | [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes\|Agent Sandboxes]]                                                                                                                                   |
| Durable execution         | How does work continue after failures, restarts, and long waits    | [[en/AI/Engineering/Harness_Engineering/Durable_Execution\|Durable Execution]]                                                                                                                               |
| Workbench                 | What records instructions, state, scope, verification, and handoff | [[en/AI/Engineering/Harness_Engineering/Agent_Workbench\|Agent Workbench]]                                                                                                                                   |
| Context management        | What stays in the window during long tasks                         | [[en/AI/Engineering/Context_Engineering/Agentic_Context_Management\|Agentic Context Management]]                                                                                                             |
| Capability surface        | Which knowledge and tools are exposed, and how                     | [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols\|Agent Skills & Protocols]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP\|MCP]] |
| Harness improvement       | How is the harness changed from failure traces                     | [[en/AI/Engineering/Loop_Engineering/Self_Evolving_Harnesses\|Self-Evolving Harnesses]]                                                                                                                      |

## Managed Harnesses

Instead of building the agent loop and execution environment yourself, you can call a harness that a vendor operates.

| Product                                              | Description                                                                                                                                                                                        | Status (as of 2026-12)                                                  |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **Claude Managed Agents** (Anthropic)                | Configurable agent harness running in managed infrastructure. Agent, Environment, Session, and Events concepts; Anthropic-managed or self-hosted sandbox                                           | Beta                                                                    |
| **OpenAI Agents API**                                | Gives access to the Codex harness through an OpenAI-managed API. OpenAI handles sessions, orchestration, context compaction, and recovery; the application chooses tools and execution environment | Public beta, 2026-09-10                                                 |
| **Amazon Bedrock Managed Agents, powered by OpenAI** | The Agents API adapted for AWS. The OpenAI harness and inference run in Bedrock; commands and tools run on AgentCore Runtime or self-hosted compute                                                | Limited preview announced 2026-04-28; the AWS product page says Preview |
| **Codex** (open source)                              | The harness code is public in the Codex CLI repository (Apache-2.0), and other clients can drive the same agent loop through the App Server's JSON-RPC                                             | Open source                                                             |

A managed harness reduces the burden of implementing the loop, compaction, and recovery, but the range of behavior you can change and where data is processed are bound by the vendor contract. The option of building your own graph is compared in [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks|Agent Frameworks]].

## When the Harness Matters More Than the Model

The same model can produce very different results under different harnesses. LangChain reports that its coding agent went from the top 30 to the top 5 on Terminal Bench 2.0 by changing only the harness, and notes that the same model can score far higher in another harness than in its maker's (self-reported). Failures on long tasks often show up as execution-environment problems — lost state, premature declarations of completion, missing verification — rather than as limits of reasoning; the surfaces that prevent them are covered in [[en/AI/Engineering/Harness_Engineering/Agent_Workbench|Agent Workbench]]. A benchmark score should therefore be read as a value for the model-plus-harness combination, not the model alone.

Conversely, as models improve, parts of the harness get absorbed into the model. It is worth re-measuring, with each model generation, whether the devices for planning and self-verification are still needed.

## Boundaries

| Adjacent area                                                                               | What it covers                                                                                                                                                                                                                                                                                                                            | What the harness covers                                                                 |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Agent_Engineering/Agent_Engineering\|Agent Engineering]]                | Goal-seeking patterns, multi-agent collaboration, framework choice                                                                                                                                                                                                                                                                        | The environment and contracts in which those patterns actually run                      |
| [[en/AI/Engineering/Context_Engineering/Context_Engineering\|Context Engineering]]          | Selecting, compressing, and caching what goes in the window                                                                                                                                                                                                                                                                               | The loop that decides when to apply those choices                                       |
| [[en/AI/Engineering/Assurance_Engineering/Assurance_Engineering\|Assurance Engineering]]    | Safety defenses, evaluation, alignment, governance — judging whether to trust                                                                                                                                                                                                                                                             | Mechanisms enforced on the execution path, such as permissions, sandboxes, and approval |
| [[en/AI/Engineering/Operations_Engineering/Operations_Engineering\|Operations Engineering]] | Serving, deployment platforms, cost, operations                                                                                                                                                                                                                                                                                           | The agent execution logic that handles one request                                      |
| [[en/AI/Agentic_Software_Engineering/index\|Agentic Software Engineering]]                  | Verification and approval of a specific change: [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality\|Patch Verification and Test Quality]] · [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows\|Code Review and Approval Workflows]] | The permission and approval gates that enforce that procedure on the execution path     |

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval-Driven Development]]

## Sources

- Anthropic "Effective harnesses for long-running agents" (2025-11-26) — [anthropic.com](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- OpenAI "Harness engineering: leveraging Codex in an agent-first world" (2026-02-11) — [openai.com](https://openai.com/index/harness-engineering/)
- LangChain "The Anatomy of an Agent Harness" (2026-03-10) — [langchain.com](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness)
- Anthropic "Claude Managed Agents overview" — [platform.claude.com](https://platform.claude.com/docs/en/managed-agents/overview)
- OpenAI "Agents API" documentation — [developers.openai.com](https://developers.openai.com/api/docs/guides/agents-api/overview)
- OpenAI "Introducing the Agents API" (2026-09-10) — [openai.com](https://openai.com/index/introducing-the-agents-api/)
- OpenAI "Bedrock Managed Agents" documentation — [developers.openai.com](https://developers.openai.com/api/docs/guides/agents-api/bedrock-managed-agents)
- AWS "Amazon Bedrock now offers OpenAI models, Codex, and Managed Agents" (2026-04) — [aws.amazon.com](https://aws.amazon.com/about-aws/whats-new/2026/04/bedrock-openai-models-codex-managed-agents/)
- OpenAI "Unlocking the Codex harness: how we built the App Server" (2026-02-04) — [openai.com](https://openai.com/index/unlocking-the-codex-harness/)
- OpenAI Codex repository — [github.com](https://github.com/openai/codex)
