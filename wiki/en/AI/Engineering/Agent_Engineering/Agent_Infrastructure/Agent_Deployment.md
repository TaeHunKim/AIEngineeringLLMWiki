---
order: 2
---

# Agent Deployment

## Overview

**Agent Deployment** is the 4th core component of agents — the "body and legs." If Planning, Memory, and Tools are the agent's brain, Deployment is the runtime and infrastructure layer that makes that brain actually operate and persist in production. Added as an essential element of agent design in the May 2026 update.

```mermaid
flowchart LR
    subgraph proto["Local Prototype"]
        PC[Agent code] --> PD[Verify it works] --> PE[Done]
    end
    subgraph prod["Enterprise Production"]
        EC[Agent code] --> AR["Agent Runtime<br/>Execution environment, state management, long-term operation"]
        AR --> MB["Memory Bank<br/>Persist context and state across sessions"]
        MB --> GW["Agent Gateway<br/>Traffic control, security, authentication"]
        GW --> REG["Agent Registry<br/>Version management, access control, catalog"]
        REG --> ID["Agent Identity<br/>Cryptographic identity, audit trail"]
        ID --> OBS["Agent Observability<br/>Telemetry, execution tracing, quality metrics"]
        OBS --> SIM["Agent Simulation<br/>Pre-deployment stress testing"]
    end
```

## Agent Runtime

Core execution environment for agents. Agent-specific design distinct from traditional serverless (Lambda, etc.):

### Key Characteristics

```
Sub-second cold start:
  Traditional container: seconds~tens of seconds to initialize
  Agent Runtime: nearly instant — no user experience degradation

Up to 7-day multi-day operation:
  Traditional serverless: minutes~tens of minutes timeout
  Agent Runtime: hours~up to 7 days for long-running tasks (managed)

Auto-resume:
  Suspend agent while waiting for external events (webhooks, human approval, API responses)
  Fully restore context and state automatically when event arrives
  Async waiting without wasting resources
```

### Implementation Pattern

```python
from google.adk.runtime import AgentRuntime

runtime = AgentRuntime()

async def document_review_agent(documents: list[str]):
    """Agent reviewing documents over several days and awaiting external expert approval"""
    
    session = await runtime.create_session(
        agent_id="doc-review-agent-v2",
        max_duration_days=3
    )
    
    # Phase 1: Document analysis (minutes)
    analysis = await session.run(analyze_documents, documents)
    
    # Request external expert review then wait — agent suspends
    # (Runtime saves state, releases resources)
    expert_review = await session.wait_for_webhook(
        webhook_url="/api/expert-review",
        timeout_hours=48
    )
    
    # Auto-resume after expert response (state fully restored)
    # Phase 2: Incorporate feedback + write final report
    final_report = await session.run(
        compile_report,
        analysis=analysis,
        expert_feedback=expert_review
    )
    
    return final_report
```

### Comparison vs Existing Infrastructure

| Characteristic | Cloud Functions/Lambda | GKE/Cloud Run | Agent Runtime |
|----------------|----------------------|---------------|---------------|
| Cold start | 1~10 seconds | Several seconds | Sub-second |
| Max execution time | 15 min~1 hour | Unlimited (self-managed) | 7 days (managed) |
| State management | Implement yourself | Implement yourself | Built-in |
| Auto-resume | Implement yourself | Implement yourself | Built-in |
| Agent-specific | ✗ | ✗ | ✓ |

## Memory Bank

Storage that persists agent context and state across session boundaries.

```python
from google.adk.memory import MemoryBank

memory_bank = MemoryBank(agent_id="customer-support-agent")

class CustomerSupportAgent:
    async def handle_session(self, user_id: str, query: str):
        # Automatically load previous session context
        context = await memory_bank.load_context(
            user_id=user_id,
            keys=["user_profile", "open_tickets", "interaction_history"]
        )
        
        # Generate agent response (referencing full history)
        response = await self.agent.run(query=query, context=context)
        
        # Automatically save context after session ends
        await memory_bank.save_context(
            user_id=user_id,
            updates={
                "last_interaction": datetime.now().isoformat(),
                "resolved_count": context["resolved_count"] + 1
            }
        )
        return response
```

**Memory Bank vs direct Vector DB implementation**:
- Memory Bank: Native integration with Agent Runtime, Agent Identity audit trail automatic, no separate setup
- Direct Vector DB: Platform-independent, finer-grained control, higher management burden

## Agent Gateway

Single control entry point for all agent traffic.

```mermaid
flowchart LR
    UI[User UI requests] --> GW
    MCP[MCP calls] --> GW
    A2A["A2A<br/>Inter-agent communication"] --> GW
    LLMC[Direct LLM calls] --> GW
    MA["Model Armor<br/>Natively applied to all traffic"] -.-> GW
    GW["Agent Gateway"] --> AG[Agent]
```

**Agent Gateway roles:**
- Authentication/authorization integration (resolves OAuth, IAM conflicts)
- Model Armor natively applied (no separate config)
- Traffic routing (agent versions, A/B testing)
- Rate limiting
- Audit logging (records all traffic)

### Tool Gateway — A Dedicated Gate for Tool Calls

Where Agent Gateway handles traffic coming **into** agents, a Tool Gateway consolidates the calls agents make **out** to external tools. If every agent holds its own OAuth tokens per SaaS, credentials scatter and policy and audit differ per agent. A Tool Gateway moves credential storage, delegated user auth, allow/deny policies, approval requests, and tracing into a managed layer.

- **LangSmith Tool Gateway** (2026-11-19 public beta): Agents call a single kit URL, admins attach per-tool deny and approval policies, and every call is traced. It ships built-in servers for Google, Microsoft, Salesforce, GitHub, Linear, and others [4].
- **AgentCore Gateway**: Exposes APIs and Lambdas as MCP tools, and also serves as the path for connecting a catalog of paid x402 endpoints (→ [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic_Commerce]]).

Injecting credentials outside the model context follows the same principle as the egress proxy pattern in [[en/AI/Engineering/Agent_Engineering/Agent_Infrastructure/Agent_Sandboxes|Agent_Sandboxes]].

## Agent Registry

Central catalog of agents, tools, and skills in the organization.

```python
from google.adk.registry import AgentRegistry

registry = AgentRegistry()

# Register agent (after security review)
await registry.register(
    agent_id="invoice-processor-v3",
    description="Automate invoice processing and approval",
    version="3.0.1",
    owner_team="finance-automation",
    security_review_status="approved",
    allowed_teams=["finance", "accounting"],
    tools=["read_invoice", "validate_amount", "submit_for_approval"],
    tags=["finance", "automation", "approved"]
)

# Query available agents for a team
available_agents = await registry.list(
    team="finance",
    tags=["approved"],
    status="active"
)
```

**Agent Registry value**:
- Security team pre-reviews agents before catalog registration → blocks unreviewed agent execution
- Version control → rollback and gradual rollout possible
- Team-based access control → sensitive agents only accessible to authorized teams

## Agent Identity

System that gives agents a cryptographically verifiable identity.

```
Before (identity ambiguous):
  Agent accesses DB → "Who accessed it?" unknown
  Agent calls API → shared service account makes accountability tracking impossible

Agent Identity (SPIFFE-based):
  Cryptographic ID automatically issued when agent starts
  (3rd principal type distinct from Service Account and User OAuth)

  ID attached to every action:
    "invoice-processor-v3 (ID: spiffe://company.com/agent/inv-proc-v3)
     read invoice #4521 at 2026-06-17T09:23:11Z"
  
  Audit trail automatically generated:
    Who (which agent) → What → When → With what result
    Used for compliance audits
```

### From Identity to Authorization

Giving an agent an identity is just the starting point. The focus of agent security discussions in 2026 has shifted to **what an agent that has passed authentication is allowed to do**, which is authorization. This is because the fact that authentication has passed can easily be used as a justification for excessive permissions.

```
Authorization design principles:
  Explicit delegation: record the agent's own identity + on whose behalf it acts (on-behalf-of)
                      → no actions beyond the user's permissions; audits trace both the human and the agent
  Zero Standing Privileges / Just-in-Time:
                      no standing permissions; issue short-lived credentials scoped to the task's needs and duration at task start
  Intent-based scope: restrict which tools may be called, and with which scopes, to match the task's intent
                      (managed as a layer separate from execution isolation)
  Context-aware policy: decide allow / deny / request approval dynamically from runtime context (data sensitivity, cost, time of day)
  Revocability:       procedures to issue, renew, and revoke credentials, and immediate per-agent cutoff
```

In terms of standardization, NIST NCCoE released the concept paper "Accelerating the Adoption of Software and AI Agent Identity and Authorization" on 2026-02-05 (feedback deadline 04-02). The goal is to demonstrate **applying existing ID standards such as OAuth, OpenID Connect, SCIM, and SPIFFE to agents**, rather than creating a new framework. The premise is that agents should be treated as identifiable entities within enterprise ID systems, not as anonymous automation running on shared credentials. Credential lifecycle, real-time context-based authorization, auditing/non-repudiation, and prompt injection mitigation controls were presented as open questions.

On the enterprise identity product side, **Microsoft Entra Agent ID** implements this direction. It extends Entra's identity and security capabilities to agents with agent identities and the **agent identity blueprints** (parent-child templates) that stamp them out, using these identities in OAuth 2.0, MCP, and A2A flows. Third-party agents can connect via the Entra ID Auth SDK (sidecar) or workload identity federation [5]. The key point is treating agents as subjects of conditional access and lifecycle management in the same directory as human accounts.

The OAuth 2.1 section of [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] addresses authorization for MCP server access, and [[en/AI/Engineering/Agent_Engineering/Agent_Infrastructure/Agent_Sandboxes|Agent_Sandboxes]] covers execution isolation to contain damage when authorization is breached.

## Agent Simulation

Pre-deployment stress testing tool that validates agents with synthetic traffic before release.

```
Agent Simulation flow:

1. Generate synthetic interactions
   Automatically generate diverse scenarios without real user data:
   - Normal cases (majority)
   - Edge cases (boundary conditions)
   - Adversarial inputs (simulate malicious users)
   - Load testing (thousands of concurrent requests)

2. Persona-based evaluation
   Test agent responses with diverse user types:
   - "Impatient user": short, incomplete requests
   - "Non-technical user": ambiguous phrasing
   - "Malicious user": policy violation attempts

3. Critic Agent automatic evaluation
   Critic Agent evaluates execution trace of each simulation run:
   - Goal achievement
   - Execution path efficiency
   - Policy compliance
   - Reasoning Drift detection

4. Result analysis
   Cluster failure patterns → prioritize core vulnerabilities
   → Fix before deployment then re-validate
```

```python
from google.adk.simulation import AgentSimulation

simulation = AgentSimulation(
    agent=my_agent,
    critic_agent=critic_llm
)

results = await simulation.run(
    num_scenarios=1000,
    personas=["normal", "impatient", "technical", "adversarial"],
    include_edge_cases=True,
    stress_test_concurrency=100
)

print(f"Overall success rate: {results.success_rate:.1%}")
print(f"Policy violations detected: {results.policy_violations}")
print(f"Reasoning Drift cases: {results.drift_cases}")
```

## Agent Optimizer

Automated tool that analyzes failure patterns from production and improves system prompts. Core component of the **Optimize layer** in Gemini Enterprise Agent Platform.

```mermaid
flowchart LR
    subgraph manual["Traditional prompt improvement (manual)"]
        M1[Agent failure] --> M2["Manually analyze logs<br/>hundreds~thousands"] --> M3["Identify failure patterns<br/>time-consuming"] --> M4[Modify system prompt] --> M5["Redeploy → confirm effect"]
    end
    subgraph auto["Agent Optimizer (automated)"]
        A1[Agent failure] --> A2["Auto-cluster failures<br/>group similar failures"] --> A3["Auto-generate system prompt<br/>improvement candidates"] --> A4["Auto-run evaluation loop<br/>compare before/after"] --> A5[Apply after validating performance improvement]
    end
```

### Key Features

**Auto-cluster Failures**:
- Automatically collect failure cases from production execution traces
- Group similar failures to identify patterns — replaces manual log analysis
- Classify the root cause ("why it fails") for each cluster

**Automated Prompt Suggestion**:
- Auto-generate system instruction or tool description modifications based on cluster analysis
- Similar to DSPy/MIPROv2-style meta-optimization but agent-specific
- Suggestions are auto-validated in the evaluation loop, then a human gives final approval

**Iterative Optimization**:
- Automates the loop of apply improvement → rerun evaluation → measure performance → re-improve
- Repeats until improvement converges against target metrics (goal completion rate, tool-call accuracy, etc.)

### Position: Connection to Loop Engineering

Agent Optimizer is part of the post-deployment continuous improvement loop:

```mermaid
flowchart TD
    OBS["Agent Observability<br/>trace execution, collect metrics"] --> OPT
    OPT["Agent Optimizer<br/>failure clustering + prompt improvement suggestions"] --> VAL
    VAL["Evaluation validation<br/>verify improvement with Agent Simulation"] --> DEP
    DEP["Redeploy<br/>register new version in Agent Registry"] --> OBS
```

This loop can be seen as an agent-specific implementation of [[en/AI/Engineering/Loop_Engineering/Continuous_Optimization|Continuous Optimization]].

## Agent Deployment Platforms on Other Clouds

Everything covered above — Agent Runtime/Memory Bank/Gateway/Registry/Identity/Simulation/Optimizer — is based on Google's Gemini Enterprise Agent Platform. AWS and Azure launched similarly capable managed agent runtimes to general availability around the same period.

### AWS Bedrock AgentCore

- **Timeline**: Preview July 2025 → GA October 13, 2025; Policy and Evaluations previews added December 2025
- **Characteristics**: Framework- and model-agnostic — hosts agents built with LangChain, LlamaIndex, or custom code as-is, and can call not just Bedrock-hosted models but external API models too. Positions itself more as a "runtime not tied to a specific framework" than Google or Azure
- **Adoption**: SDK downloads exceeded 2 million within 5 months of preview

### Azure AI Foundry Agent Service

- **Timeline**: GA, with 10,000+ customers already on the platform
- **Characteristics**: Strongest one-click deployment integration with Microsoft 365 and Teams — low adoption friction for organizations already running the Microsoft ecosystem (Office, Teams, Copilot)

### Three-Way Comparison

| Criterion | Google Gemini Enterprise | AWS Bedrock AgentCore | Azure AI Foundry Agent Service |
|-----------|---------------------------|-------------------------|-----------------------------------|
| GA timing | 2026-05 | 2025-10 | GA (late 2025 – early 2026) |
| Framework lock-in | Centered on Google ADK | Framework/model-agnostic (most open) | Centered on Azure AI ecosystem |
| Strength | Feature completeness — Memory Bank, Identity, Simulation | Hosts agents built on any framework | One-click Microsoft 365/Teams integration |
| Best fit | Organizations on Google Cloud, greenfield agent design | Organizations using multiple frameworks/models | Enterprises already on the Microsoft ecosystem |

All three platforms are converging on the same set of problems covered in this document — long-running Agent Runtime (auto-resume), Memory, Gateway, and governance — which makes comparing platforms along these five functional axes (Runtime/Memory/Gateway/Registry-Governance/Observability) more useful in practice than comparing vendor-specific API details.

## Deployment Checklist

```
Pre-deployment:
  □ Run Agent Simulation — success rate threshold met?
  □ Agent Registry registration — security review complete?
  □ Confirm Agent Identity issuance
  □ Set Agent Gateway routing rules
  □ Memory Bank schema migration (if needed)

Post-deployment:
  □ Check Agent Observability dashboard (operational)
  □ Establish quality dashboard baseline
  □ Set alert thresholds (error rate, latency, quality degradation)
  □ Intensive monitoring for first 24 hours

Continuous improvement loop:
  □ Run Agent Optimizer periodically — review failure clustering + prompt improvement candidates
  □ Re-validate with Agent Simulation before deploying accepted improvements
```

## Role in AI Engineering

Agent Deployment is the **layer that elevates agents from prototype to enterprise system**. No matter how excellent an agent's Planning, Memory, and Tools, long-term operation, security, auditing, and scale expansion are impossible without proper deployment infrastructure. Especially in regulated industries (finance, healthcare, legal), the combination of Agent Identity + Agent Gateway + Agent Registry is becoming a prerequisite for AI automation adoption.

## Related Concepts
[[en/AI/Engineering/Agent_Engineering/Agent_Core_Pillars|Agent Core Pillars]] · [[en/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory|Agent Memory]] · [[en/AI/Engineering/Harness_Engineering/Harness_Safety/Guardrail_Engineering|Guardrail Engineering]] · [[en/AI/Engineering/Harness_Engineering/Harness_Evaluation/Observability_and_Tracing|Observability & Tracing]] · [[en/AI/Engineering/Harness_Engineering/Harness_Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]] · [[en/AI/Engineering/Agent_Engineering/Agent_Infrastructure/AgentOps|AgentOps]] · [[en/AI/Engineering/Agent_Engineering/Agent_Infrastructure/Agent_Sandboxes|Agent Sandboxes]]

## Sources
- [[en/AI/sources/Introduction_to_Agents|Introduction_to_Agents]] (existing wiki source, first published Nov 2025 → updated May 2026)
- [[en/AI/sources/Prototype_to_Production|Prototype_to_Production]] (existing wiki source, first published Nov 2025 → updated May 2026)
- [[en/AI/sources/Agent_Quality|Agent_Quality]] (existing wiki source, first published Nov 2025 → updated May 2026)
- Google Cloud "Optimize your agents" — [docs.cloud.google.com](https://docs.cloud.google.com/gemini-enterprise-agent-platform/optimize) [1]
- Google Cloud "Optimize agent prompts" — [docs.cloud.google.com](https://docs.cloud.google.com/gemini-enterprise-agent-platform/optimize/evaluation/optimize-agent) [2]
- Google Cloud Blog "Introducing Gemini Enterprise Agent Platform" — [cloud.google.com](https://cloud.google.com/blog/products/ai-machine-learning/introducing-gemini-enterprise-agent-platform) [3]
- AWS "Amazon Bedrock AgentCore" official docs — [aws.amazon.com](https://aws.amazon.com/bedrock/agentcore/)
- Microsoft "Azure AI Foundry Agent Service" official docs — [learn.microsoft.com](https://learn.microsoft.com/azure/ai-foundry/)
- LangChain (2026-11-19) "LangSmith Tool Gateway: Secure, governed tool use for agents" — [langchain.com](https://www.langchain.com/blog/langsmith-tool-gateway) [4]
- Microsoft Learn "What is Microsoft Entra Agent ID?" — [learn.microsoft.com](https://learn.microsoft.com/en-us/entra/agent-id/what-is-microsoft-entra-agent-id) [5]
- NIST NCCoE "Accelerating the Adoption of Software and AI Agent Identity and Authorization" (concept paper, 2026-02-05) — [nccoe.nist.gov](https://www.nccoe.nist.gov/sites/default/files/2026-02/accelerating-the-adoption-of-software-and-ai-agent-identity-and-authorization-concept-paper.pdf)

### References
[1] https://docs.cloud.google.com/gemini-enterprise-agent-platform/optimize
[2] https://docs.cloud.google.com/gemini-enterprise-agent-platform/optimize/evaluation/optimize-agent
[3] https://cloud.google.com/blog/products/ai-machine-learning/introducing-gemini-enterprise-agent-platform
[4] https://www.langchain.com/blog/langsmith-tool-gateway
[5] https://learn.microsoft.com/en-us/entra/agent-id/what-is-microsoft-entra-agent-id
