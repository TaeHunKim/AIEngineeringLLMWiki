---
order: 0
aliases: ["en/ai/engineering/harness_engineering/harness_safety/harness_safety"]
---

# Safety

## Overview

**Safety** is a defense layer that prevents AI systems from emitting harmful or ungrounded outputs. This includes guardrails that filter inputs and outputs in real-time, prompt injection defense that blocks hidden instructions in external data, red teaming that proactively finds vulnerabilities from an attacker's perspective, and grounding verification that detects unfounded generation. The first two are runtime defenses, red teaming is a method to verify defenses before deployment, and hallucination handling stands apart because it deals with non-malicious failures.

## Sub-documents

| Document                                                                                                    | Content                                                                                       |
| ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering\|Guardrail_Engineering]]             | NeMo Guardrails, Guardrails AI, LlamaGuard                                                    |
| [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense\|Prompt_Injection_Defense]]       | Lethal Trifecta, Rule of Two, CaMeL, Dual-LLM, Spotlighting                                   |
| [[en/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming\|Red_Teaming]]                                 | HarmBench, PAIR, Jailbreaking Detection, OWASP LLM Top 10, Garak/PyRIT                        |
| [[en/AI/Engineering/Assurance_Engineering/Safety/Hallucination_and_Grounding\|Hallucination_and_Grounding]] | Hallucination Detection/Groundedness Verification, Semantic Entropy, claim-level groundedness |

## Related Concepts

[[en/AI/Engineering/Assurance_Engineering/Assurance_Engineering|Assurance Engineering]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Evaluation|Evaluation]] · [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_and_Governance|Alignment and Governance]]
