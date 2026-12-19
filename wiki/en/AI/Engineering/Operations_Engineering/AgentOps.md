---
order: 4
aliases: ["en/ai/engineering/agent_engineering/agent_infrastructure/agentops"]
---

# AgentOps

## Overview

**AgentOps** operates the deployment, observation, evaluation and improvement of AI agents. Alongside the models, cost and deployments managed in LLMOps, it tracks dynamic tool selection, multistep execution trajectories, session state and side effects in external systems.

## Agent-specific Operational Challenges

| Challenge                  | Operational considerations                                                        |
| -------------------------- | --------------------------------------------------------------------------------- |
| Dynamic tool orchestration | Permissions and version of each call, arguments and results, failures and retries |
| State and memory           | Thread and tenant isolation, checkpoint recovery, retention and deletion          |
| Execution trajectory       | Trace tool selection and order and intermediate state, not just the final answer  |
| Cost and latency           | Budget for repeated calls and long runs, timeouts and termination conditions      |
| External side effects      | Approval, idempotency, compensating actions and audit trails                      |

Trajectory evaluation can use exact match, in-order or any-order match, precision and recall. When there is more than one valid path, check that legitimate alternatives are not penalized. See [[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability and Tracing]] for instrumentation standards and tool comparisons, and [[en/AI/Engineering/Operations_Engineering/Production_Operations|Production Operations]] for general deployment, SRE and FinOps.

## Observe → Act → Evolve

1. **Observe:** identify failures from traces, metrics and user feedback.
2. **Act:** stop execution, request approval or roll back when risk arises.
3. **Evolve:** add reviewed failures to regression evaluations and validate and deploy updated model, prompt and tool configurations.

Automatic evaluation alone cannot guarantee correctness; protect access and personal information when moving sensitive traces into evaluation data.

## Prototype → Production Checklist

- Build an evaluation set from representative tasks and failures and connect it to CI gates.
- Version code, models, prompts, tool schemas, memory structure and evaluation data.
- Verify tool-level least privilege, sandboxes and human approval paths.
- Correlate execution traces, cost, latency and failures; set retention policies.
- Test staged rollout and rollback, budgets, iteration limits and timeouts.
- Review production failures before incorporating them into regression evaluations.

## Boundaries

| Area                                                                                                        | Responsibilities                                             |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| [[en/AI/Engineering/Operations_Engineering/Production_Operations\|Production Operations]]                   | Deployment strategies, gateways, SRE and organizational cost |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing\|Observability and Tracing]] | Trace instrumentation, standards and observability platforms |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval-Driven Development]]     | Development-time evaluations and regression gates            |
| [[en/AI/Engineering/Operations_Engineering/Agent_Deployment\|Agent Deployment]]                             | Execution platforms, identity and deployment infrastructure  |

## Related Concepts

[[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]] · [[en/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]]

## Sources

- [[en/AI/sources/Prototype_to_Production|Prototype_to_Production]] (Google)
- [[en/AI/sources/Agents_Companion_v2|Agents_Companion_v2]] (Google Kaggle, 2025)
