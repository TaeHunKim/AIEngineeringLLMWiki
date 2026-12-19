---
order: 0
nav_order: 60
---

# Assurance Engineering

## Overview

**Assurance Engineering** is the practice of **showing, with evidence, whether an AI system can be trusted**. It blocks harmful or ungrounded behavior (Safety), measures and observes quality and real behavior (Evaluation), and researches and institutionally manages model-level risk (Alignment & Governance). A system runs without this layer, but you cannot know whether it is trustworthy.

```
Assurance = Safety (defense) + Evaluation & Observability (measurement) + Alignment & Governance (alignment and institutions)
```

## Documents

The documents fall into three groups. **Safety** is the defense layer that blocks harmful or ungrounded output, **evaluation and observability** measures quality and tracks production behavior, and **alignment and governance** researches model-level risk and manages it institutionally.

### Safety

| Document                                                                                                    | Content                                                                                                         |
| ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Assurance_Engineering/Safety/Safety\|Safety]]                                           | Category Overview                                                                                               |
| [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering\|Guardrail_Engineering]]             | NeMo Guardrails, Guardrails AI, LlamaGuard                                                                      |
| [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense\|Prompt_Injection_Defense]]       | Lethal Trifecta, Rule of Two, CaMeL, Dual-LLM, Spotlighting                                                     |
| [[en/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming\|Red_Teaming]]                                 | HarmBench, PAIR, Jailbreaking Detection, OWASP LLM Top 10, Garak/PyRIT                                          |
| [[en/AI/Engineering/Assurance_Engineering/Safety/Hallucination_and_Grounding\|Hallucination_and_Grounding]] | Hallucination Detection/Groundedness Verification, Semantic Entropy, claim-level groundedness, Production Stack |

### Evaluation & Observability

| Document                                                                                                    | Content                                                                         |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Evaluation\|Evaluation]]                               | Category Overview                                                               |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge\|LLM_as_a_Judge]]                       | Automated Quality Evaluation — MT-Bench, RAGAS, G-Eval, Prometheus              |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Agent_as_a_Judge\|Agent_as_a_Judge]]                   | Agent Execution Trajectory Evaluation, Critic Agent, Agent Simulation           |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking\|Benchmarking]]                           | MMLU/HumanEval/SWE-bench, pass@k                                                |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval-Driven Development]]     | Writing evals inside the development loop, three evaluation layers, merge gates |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Human_Evaluation\|Human_Evaluation]]                   | Preference Annotation, IAA, Chatbot Arena                                       |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing\|Observability_and_Tracing]] | LangSmith/Langfuse/Arize Phoenix                                                |

### Alignment & Governance

| Document                                                                                                                        | Content                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_and_Governance\|Alignment_and_Governance]]         | Category Overview                                                                  |
| [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_Research\|Alignment_Research]]                     | Reward Hacking, Sleeper Agents, Agentic Misalignment, Alignment Faking, AI Control |
| [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Mechanistic_Interpretability\|Mechanistic_Interpretability]] | Sparse Autoencoders, Circuit Tracing, Model Internal Circuit Analysis              |
| [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance\|AI_Governance_and_Compliance]] | RSP/Preparedness/FSF, NIST AI RMF, ISO 42001, EU AI Act, Model Card                |

## Terminology Note

**Relationship to "harness".** Through 2025, "harness" was also used for safety and evaluation apparatus (calling an evaluation runner an evaluation harness is the typical case). From around November 2025, "agent harness" settled in the industry as the term for the execution scaffold around a model; designing it is covered by [[en/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]]. When outside material says "harness", tell from context whether it means the execution scaffold or an evaluation tool.

**Adjacent terms.**

- **Trustworthy AI**: NIST AI RMF 1.0 lists the characteristics of trustworthy AI as valid and reliable, safe, secure and resilient, accountable and transparent, explainable and interpretable, privacy-enhanced, and fair with harmful bias managed. The term refers to **properties** a system should have.
- **AI Assurance**: "Introduction to AI assurance" (2024-02) by the UK Department for Science, Innovation and Technology describes assurance as the process of measuring, evaluating, and communicating something about a system or process, and AI assurance as measuring, evaluating, and communicating the trustworthiness of AI systems. It refers to the **activity of checking and demonstrating** those properties.

## Evaluation Hierarchy

```mermaid
flowchart TD
    subgraph auto["Automated (fast, low cost)"]
        A1["LLM-as-a-Judge<br/>thousands/minute"]
        A2["Benchmarking<br/>standard test sets"]
        A3["Observability<br/>real-time production"]
    end
    subgraph manual["Manual (slow, high cost)"]
        M1["Human Evaluation<br/>expert assessment"]
        M2["Red Teaming<br/>adversarial testing"]
    end
    auto --> manual
```

## Risks of Deploying Without Assurance

```
No guardrails     → harmful outputs reach users
No evaluation     → quality regressions go undetected after model updates
No observability  → "why did users churn?" unknown
No red teaming    → malicious users can abuse the system
```

## Role in AI Engineering

Assurance Engineering is **the gate that moves an AI system from experiment to production**. In regulated industries (finance, healthcare, legal) it is central to compliance requirements, and in B2C services it is the basis of brand trust.

## Related Concepts

[[en/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]] · [[en/AI/Engineering/Agent_Engineering/Agent_Engineering|Agent Engineering]] · [[en/AI/Engineering/Loop_Engineering/Data_Flywheel|Loop_Engineering/Data_Flywheel]]

## Sources

- NIST "AI Risk Management Framework — AI Risks and Trustworthiness" — [airc.nist.gov](https://airc.nist.gov/airmf-resources/airmf/3-sec-characteristics/)
- UK DSIT "Introduction to AI assurance" (2024-02-12) — [gov.uk](https://www.gov.uk/government/publications/introduction-to-ai-assurance/introduction-to-ai-assurance)
- Anthropic "Effective harnesses for long-running agents" (2025-11-26) — [anthropic.com](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
