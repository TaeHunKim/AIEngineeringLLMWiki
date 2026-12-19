---
order: 3
aliases: ["en/ai/engineering/agent_engineering/agent_infrastructure/agent_deployment"]
---

# Agent Deployment

## Overview

**Agent Deployment** is the 4th core component of agents — the "body and legs." If Planning, Memory, and Tools are the agent's brain, Deployment is the runtime and infrastructure layer that makes that brain actually operate and persist in production. A local prototype is "run it once and you're done," but a production agent must carry on multi-day tasks, remember across sessions, and be auditable for who did what.

```mermaid
flowchart LR
    subgraph proto["Local prototype"]
        PC[Agent code] --> PD[Verify it works] --> PE[Done]
    end
    subgraph prod["Enterprise production"]
        EC[Agent code] --> AR["Agent Runtime<br/>Execution environment, state management, long-running operation"]
        AR --> MB["Memory<br/>Persist context/state across sessions"]
        MB --> GW["Agent Gateway<br/>Traffic control, security, authentication"]
        GW --> REG["Agent Registry<br/>Versioning, access control, catalog"]
        REG --> ID["Agent Identity<br/>Cryptographic identity, audit trail"]
        ID --> OBS["Observability<br/>Telemetry, execution traces, quality metrics"]
        OBS --> SIM["Simulation<br/>Pre-deployment stress testing"]
    end
```

## Components of a Production Agent Platform

Managed platforms such as Google Gemini Enterprise Agent Platform, AWS Bedrock AgentCore and Azure AI Foundry Agent Service use different names but provide the same functional axes. When comparing platforms or building your own, use these axes rather than vendor APIs as the reference.

| Component                  | Role                                                                                                                      | Build-it-yourself alternative                                                                                                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Agent Runtime**          | Long-running execution, state checkpoints, automatic resume after waiting on events                                       | LangGraph checkpointer + durable workflow engine (Temporal, etc.)                                                                                       |
| **Memory**                 | User and task memory across session boundaries                                                                            | Vector DB/KV store + memory policy ([[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory\|Agent Memory]])                                |
| **Agent Gateway**          | Single entry point for all agent traffic (UI, MCP, A2A, LLM calls); authentication, rate limiting, guardrails, audit logs | API Gateway + MCP Gateway (LiteLLM, Kong, etc.)                                                                                                         |
| **Agent Registry**         | Catalog of approved agents, tools and MCP Servers; versioning and per-team access control                                 | Internal catalog + CI approval process                                                                                                                  |
| **Agent Identity**         | Verifiable per-agent identity, delegation relationships, audit trail                                                      | SPIFFE/SPIRE, OAuth token exchange                                                                                                                      |
| **Observability**          | Execution traces, cost and quality metrics                                                                                | OpenTelemetry GenAI + observability backend ([[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing\|Observability & Tracing]]) |
| **Simulation / Optimizer** | Pre-deployment synthetic-scenario validation; post-deployment failure clustering and prompt improvement                   | Evaluation harness + automatic prompt optimization                                                                                                      |

## Agent Runtime

Conventional serverless (Lambda, etc.) assumes short request–response cycles, but agents run for hours to days and wait on human approval or external events along the way. The Agent Runtime is the execution environment that bridges this gap.

| Property                                 | Serverless functions | Self-managed containers  | Managed Agent Runtime                 |
| ---------------------------------------- | -------------------- | ------------------------ | ------------------------------------- |
| Cold start                               | 1–10 s               | Several seconds          | Sub-second range                      |
| Max execution time                       | 15 min–1 h           | Unlimited (self-managed) | Hours to days (platform-specific cap) |
| State checkpoints                        | Build yourself       | Build yourself           | Built in                              |
| Automatic resume after waiting on events | Build yourself       | Build yourself           | Built in                              |
| Session isolation                        | Per function         | Build yourself           | Per-session microVM/sandbox           |

The key is **auto-resume** — while the agent waits on a webhook, human approval or API response, it pauses without consuming resources, then restores context and state and continues when the event arrives. If you build it yourself, LangGraph's checkpointer and `interrupt()`, or a durable execution engine, produce the same behavior. Code execution isolation is covered in [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent Sandboxes]].

## Memory

Managed memory services (e.g., Memory Bank, AgentCore Memory) extract facts and preferences from conversations, store them under a user scope and retrieve them in the next session. They integrate natively with Runtime and Identity and need little configuration, but extraction policy and storage format are hard to control in detail. A self-built Vector DB implementation is platform-independent and gives more control, but you must operate the extraction, consolidation and deletion lifecycle yourself. Policy design is covered in [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory|Agent Memory]].

## Agent Gateway and Registry

```mermaid
flowchart LR
    UI[User UI requests] --> GW
    MCP[MCP calls] --> GW
    A2A["A2A<br/>Agent-to-agent communication"] --> GW
    LLMC[Direct LLM calls] --> GW
    GR["Guardrails<br/>Input/output filters"] -.-> GW
    GW["Agent Gateway"] --> AG[Agent]
```

The **Gateway** is the single control point for all agent traffic — unified authentication/authorization (resolving conflicts between MCP OAuth and enterprise IAM), uniform guardrail enforcement ([[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]]), version-based routing and A/B tests, rate limiting, and audit logs.

The **Registry** is the central catalog of agents, tools, skills and MCP Servers in the organization. Registering only items pre-reviewed by the security team blocks execution of unreviewed agents and tools; versioning enables rollback and gradual rollout; and per-team access control limits who can use sensitive agents. Gateways and Registries from the MCP perspective are covered in [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]].

### Tool Gateway — A Dedicated Gate for Tool Calls

Where Agent Gateway handles traffic coming **into** agents, a Tool Gateway consolidates the calls agents make **out** to external tools. If every agent holds its own OAuth tokens per SaaS, credentials scatter and policy and audit differ per agent. A Tool Gateway moves credential storage, delegated user auth, allow/deny policies, approval requests, and tracing into a managed layer.

- **LangSmith Tool Gateway** (2026-11-19 public beta): Agents call a single kit URL, admins attach per-tool deny and approval policies, and every call is traced. It ships built-in servers for Google, Microsoft, Salesforce, GitHub, Linear, and others.
- **AgentCore Gateway**: Exposes APIs and Lambdas as MCP tools, and also serves as the path for connecting a catalog of paid x402 endpoints (→ [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic_Commerce]]).

Injecting credentials outside the model context follows the same principle as the egress proxy pattern in [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]].

## Agent Identity

A system that gives agents cryptographically verifiable identities. When several agents share a service account, you can't answer "who read this DB?"

```
Before (ambiguous identity):
  Agent accesses DB → shared service account → no accountability

Agent Identity (e.g., SPIFFE-based):
  Short-lived cryptographic ID issued when the agent starts
  (a principal type distinct from Service Accounts and User OAuth)

  ID attached to every action:
    "invoice-processor-v3 (spiffe://company.com/agent/inv-proc-v3)
     read invoice #4521 on behalf of user kim at 2026-06-17T09:23:11Z"
```

### From Identity to Authorization

Giving an agent an identity is only the starting point. The center of agent security discussion has moved to **what an authenticated agent is allowed to do** — authorization — because passing authentication easily becomes the justification for excessive privileges (OWASP ASI03 Identity and Privilege Abuse).

```
Authorization design principles:
  Explicit delegation:  record the agent's own identity + on whose behalf it acts (on-behalf-of)
                        → cannot exceed the user's permissions; both human and agent traceable in audits
  Zero Standing Privileges / Just-in-Time:
                        no standing permissions; issue short-lived credentials scoped to the task's needs and duration
  Intent-based scope:   restrict which tools, with which scopes, to the task's intent
  Context-based policy: dynamically allow, deny or request approval based on runtime context
                        (data sensitivity, cost, time of day)
  Revocability:         credential issuance, rotation and revocation procedures, plus immediate per-agent blocking
```

### Standardization Trends

Work is converging on **composing existing identity standards for agents** rather than inventing new protocols.

| Body          | Output                                                  | Content                                                                                                                                                                                                                                                                    |
| ------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NIST NCCoE    | Concept paper (2026-02-05)                              | Demonstration project applying OAuth, OpenID Connect, SCIM and SPIFFE to agents; raises credential lifecycle, real-time context-based authorization, and audit/non-repudiation as open questions                                                                           |
| IETF WIMSE WG | `draft-ietf-wimse-aims` (AI Identity Management System) | An individual draft (`draft-klrc-aiagent-auth`) adopted as a WG document. Best practices composing WIMSE identifiers, SPIFFE credentials, OAuth token exchange (RFC 8693), transaction tokens and more for agent authentication and authorization. Still an Internet-Draft |
| FIDO Alliance | Agentic Authentication TWG (2026-04~)                   | Phishing-resistant authentication when users delegate actions to agents                                                                                                                                                                                                    |

Current OAuth alone struggles to express **multi-hop delegation chains** (user → agent A → sub-agent B → tool), and scopes don't map 1:1 to an agent's actual capabilities. In practice this is compensated by issuing a new, narrower-scoped token at each hop via token exchange and recording the delegation path in audit logs. When the delegated intent itself must be proven, as in payments, see the Mandate approach in [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic Commerce]].

On the enterprise identity product side, **Microsoft Entra Agent ID** implements this direction. It extends Entra's identity and security capabilities to agents with agent identities and the **agent identity blueprints** (parent-child templates) that stamp them out, using these identities in OAuth 2.0, MCP, and A2A flows. Third-party agents can connect via the Entra ID Auth SDK (sidecar) or workload identity federation. The key point is treating agents as subjects of conditional access and lifecycle management in the same directory as human accounts.

## Pre- and Post-Deployment Validation: Simulation and Optimizer

**Simulation** generates hundreds to thousands of conversations with persona-based synthetic users before deployment, runs the agent through them, and scores goal completion, tool-call accuracy and policy violations with a critic model. Because it evaluates the whole execution trajectory rather than only the final response, it is an automated form of [[en/AI/Engineering/Assurance_Engineering/Evaluation/Agent_as_a_Judge|Agent-as-a-Judge]]; run with adversarial personas, it becomes [[en/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red Teaming]].

The **Optimizer** collects failure cases from production traces after deployment, clusters similar failures, generates system prompt and tool description improvements per cluster, validates them in an evaluation loop, and applies them after human approval.

```mermaid
flowchart TD
    OBS["Observability<br/>Collect execution traces and metrics"] --> OPT
    OPT["Optimizer<br/>Failure clustering + prompt improvements"] --> VAL
    VAL["Validate improvement<br/>with Simulation"] --> DEP
    DEP["Redeploy<br/>Register new version in Registry"] --> OBS
```

This loop is an agent-specific implementation of [[en/AI/Engineering/Loop_Engineering/Continuous_Optimization|Continuous Optimization]], and the prompt improvement algorithms themselves belong to the same family as [[en/AI/Engineering/Prompt_Engineering/Automatic_Prompt_Optimization|Automatic Prompt Optimization]].

## Comparing Managed Cloud Platforms

| Criterion         | Google Gemini Enterprise Agent Platform                                 | AWS Bedrock AgentCore                     | Azure AI Foundry Agent Service             |
| ----------------- | ----------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------ |
| GA                | 2026-05                                                                 | 2025-10                                   | GA                                         |
| Framework lock-in | Centered on Google ADK                                                  | Framework- and model-agnostic (most open) | Centered on the Azure AI ecosystem         |
| Strength          | Feature completeness through Memory, Identity, Simulation and Optimizer | Hosts agents built with any framework     | Microsoft 365/Teams deployment integration |
| Best fit          | Google Cloud–based orgs, new agent designs                              | Orgs using multiple frameworks and models | Enterprises in the Microsoft ecosystem     |

All three platforms are converging on the same functional axes (Runtime/Memory/Gateway/Registry·Governance/Observability), so comparing them along these axes is more useful in practice than comparing vendor-specific APIs.

## Deployment Checklist

```
Pre-deployment:
  □ Run Simulation — success rate threshold met?
  □ Register in Registry — security review complete?
  □ Agent Identity issued, delegated scope minimized
  □ Gateway routing and guardrail rules configured
  □ Memory schema migration (if needed)

Post-deployment:
  □ Check Observability dashboard (Operational)
  □ Set quality metric baseline
  □ Set alarm thresholds (error rate, latency, quality degradation, cost)
  □ Intensive monitoring for the first 24 hours

Continuous improvement loop:
  □ Periodically review failure clustering + prompt improvements
  □ On accepting an improvement, re-validate with Simulation before deploying
```

## Role in AI Engineering

Agent Deployment is **the layer that elevates an agent from prototype to enterprise system**. No matter how good an agent's Planning, Memory and Tools, without proper Deployment infrastructure, long-running operation, security, auditing and scaling are impossible. Especially in regulated industries (finance, healthcare, legal), the combination of Identity + Gateway + Registry is becoming a prerequisite for adopting AI automation.

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Core_Pillars|Agent Core Pillars]] · [[en/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory|Agent Memory]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability & Tracing]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Agent_as_a_Judge|Agent-as-a-Judge]] · [[en/AI/Engineering/Operations_Engineering/AgentOps|AgentOps]] · [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent Sandboxes]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic Commerce]]

## Sources

- [[en/AI/sources/Introduction_to_Agents|Introduction_to_Agents]] (existing wiki source, first published Nov 2025 → updated May 2026)
- [[en/AI/sources/Prototype_to_Production|Prototype_to_Production]] (existing wiki source, first published Nov 2025 → updated May 2026)
- [[en/AI/sources/Agent_Quality|Agent_Quality]] (existing wiki source, first published Nov 2025 → updated May 2026)
- Google Cloud Blog "Introducing Gemini Enterprise Agent Platform" — [cloud.google.com](https://cloud.google.com/blog/products/ai-machine-learning/introducing-gemini-enterprise-agent-platform)
- Google Cloud "Optimize your agents" — [docs.cloud.google.com](https://docs.cloud.google.com/gemini-enterprise-agent-platform/optimize)
- Google Cloud "Optimize agent prompts" — [docs.cloud.google.com](https://docs.cloud.google.com/gemini-enterprise-agent-platform/optimize/evaluation/optimize-agent)
- AWS "Amazon Bedrock AgentCore" official docs — [aws.amazon.com](https://aws.amazon.com/bedrock/agentcore/)
- Microsoft "Azure AI Foundry Agent Service" official docs — [learn.microsoft.com](https://learn.microsoft.com/azure/ai-foundry/)
- NIST NCCoE "Accelerating the Adoption of Software and AI Agent Identity and Authorization" (concept paper, 2026-02-05) — [nccoe.nist.gov](https://www.nccoe.nist.gov/sites/default/files/2026-02/accelerating-the-adoption-of-software-and-ai-agent-identity-and-authorization-concept-paper.pdf)
- IETF "AI Identity Management System" (draft-ietf-wimse-aims) — [datatracker.ietf.org](https://datatracker.ietf.org/doc/html/draft-ietf-wimse-aims)
- FIDO Alliance "FIDO Alliance to Develop Standards for Trusted AI Agent Interactions" (2026-04-28) — [fidoalliance.org](https://fidoalliance.org/fido-alliance-to-develop-standards-for-trusted-ai-agent-interactions/)
- LangChain (2026-11-19) "LangSmith Tool Gateway: Secure, governed tool use for agents" — [langchain.com](https://www.langchain.com/blog/langsmith-tool-gateway)
- Microsoft Learn "What is Microsoft Entra Agent ID?" — [learn.microsoft.com](https://learn.microsoft.com/en-us/entra/agent-id/what-is-microsoft-entra-agent-id)
