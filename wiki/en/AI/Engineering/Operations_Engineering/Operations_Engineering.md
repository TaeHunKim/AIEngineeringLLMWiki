---
order: 0
nav_order: 70
---

# Operations Engineering

## Overview

**Operations Engineering** covers the serving, deployment, operations, and cost infrastructure that runs models and agents cheaply, quickly, and reliably. The industry usually calls this area **LLMOps**, and the term **AgentOps** is also used when the subject is agents.

The lineage runs MLOps → LLMOps → AgentOps. Google's [[en/AI/sources/22365_14_Operationalizing_Generative_AI_on_Vertex_AI_v7_(1)|Vertex AI]] whitepaper explains that in generative AI the development unit of MLOps changes from the model alone to the **prompted model component** (model + prompt), and that evaluation and versioning extend to prompt templates and chain definitions, distinguishing this as LLMOps. Agents add subjects such as tool registries, trajectory observation, and approval ([[en/AI/Engineering/Operations_Engineering/AgentOps|AgentOps]]). This chapter includes not only LLMOps operating procedures but also serving engines, inference on hardware, and FinOps, so it uses the broader name "Operations".

## Layers

```mermaid
flowchart BT
    ENG["Serving engine<br/>vLLM · SGLang · TensorRT-LLM"] --> ORCH["Serving orchestration<br/>Dynamo · llm-d"]
    ORCH --> GW["Gateway · deployment platform<br/>routing · rollout · observation"]
    GW --> COST["Cost<br/>FinOps · routing · cache auditing"]
```

The bottom layer processes requests on one GPU (or one pool), and orchestration handles prefill/decode disaggregation and placement of replicas. The gateway and deployment platform above receive application requests and handle routing, rollout, and observation; cost is the combined result of decisions at every layer.

## Documents

| Document                                                                                                  | Contents                                                                                   |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering\|Serving Engineering]] | Inside the serving engine — KV cache, speculative decoding, distributed serving, on-device |
| [[en/AI/Engineering/Operations_Engineering/Agent_Deployment\|Agent Deployment]]                           | Agent Runtime, Memory Bank, Gateway, Registry, Identity                                    |
| [[en/AI/Engineering/Operations_Engineering/Production_Operations\|Production Operations]]                 | AI gateway, rollout strategies, A/B, SRE, FinOps                                           |
| [[en/AI/Engineering/Operations_Engineering/AgentOps\|AgentOps]]                                           | Agent operations methodology and tools                                                     |
| [[en/AI/Engineering/Operations_Engineering/Runtime_Optimization\|Runtime Optimization]]                   | Call-side optimization — caching, routing, batching, streaming                             |
| [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Cost_Engineering\|Cost Engineering]]          | Watcher pattern that decides on and carries out cost reduction                             |

## Boundaries

| Adjacent area                                                                            | What it covers                                                                            |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Harness_Engineering/Harness_Engineering\|Harness Engineering]]       | The agent execution logic that handles one request — tools, sandbox, approval             |
| [[en/AI/Engineering/Assurance_Engineering/Assurance_Engineering\|Assurance Engineering]] | Safety, evaluation, governance, including instrumentation standards and tracing platforms |
| [[en/AI/Engineering/Loop_Engineering/Loop_Engineering\|Loop Engineering]]                | Loops that improve the system using signals gathered in operation                         |

## Related Concepts

[[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]] · [[en/AI/Engineering/Context_Engineering/Prompt_Caching|Prompt Caching]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability & Tracing]]

## Sources

- [[en/AI/sources/22365_14_Operationalizing_Generative_AI_on_Vertex_AI_v7_(1)|Vertex AI]] — Google, "Operationalizing Generative AI on Vertex AI using MLOps" (2025-02)
