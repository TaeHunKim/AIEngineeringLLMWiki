---
order: 1
aliases: ["en/ai/engineering/harness_engineering/harness_safety/guardrail_engineering"]
---

# Guardrail Engineering

## Overview

**Guardrail Engineering** is the field of designing and implementing **automated safety mechanisms** that prevent LLM systems from generating harmful, inaccurate, or policy-violating outputs. It covers both Safety and Alignment.

## Safety vs Alignment

```
Safety:
  Preventing physical and social harm
  e.g., blocking instructions for making explosives, filtering hate speech

Alignment:
  Model behaving as intended
  e.g., customer support bot not comparing competitors
      medical AI providing guidance only, not diagnosis
```

## Guardrail Layers

### Layer 1: Model-Built-In Safety (RLHF)

Internalize safe behavior in the model at training time:

- OpenAI's RLHF, Anthropic's Constitutional AI
- "I can't help with that as it could be harmful"
- **Advantages**: Automatically applied to all inputs
- **Disadvantages**: Over-refusal problem, possibility of bypassing

### Layer 2: Runtime Guardrails

External layer monitoring inputs/outputs:

```mermaid
flowchart TD
    IN[User input] --> IG["Input Guardrail<br/>Block injection attacks, harmful content"]
    IG --> LLM[LLM]
    LLM --> OG["Output Guardrail<br/>Filter PII, hallucinations, policy violations"]
    OG --> OUT[Response to user]
```

## Key Guardrail Tools

### NVIDIA NeMo Guardrails

Open-source programmatic guardrails:

```python
from nemoguardrails import LLMRails, RailsConfig

config = RailsConfig.from_path("./config")
rails = LLMRails(config)

# Define rules in Colang language (config/rails.co)
"""
define user ask about competitor
  "How is the competitor's product?"
  "Is another company's product better?"

define bot refuse to compare competitor
  "I only handle information about our own products."

define flow competitor question
  user ask about competitor
  bot refuse to compare competitor
"""

response = await rails.generate_async(
    messages=[{"role": "user", "content": "How's the competitor's product?"}]
)
```

**NeMo Guardrails features**:

- Input Moderation (block harmful inputs)
- Output Moderation (verify response quality)
- Fact-checking (hallucination detection)
- Topical Rails (prevent topic drift)
- Jailbreak Detection (detect bypass attempts)

### Guardrails AI

Open-source specialized for output validation:

```python
from guardrails import Guard, OnFailAction
from guardrails.hub import ToxicLanguage, DetectPII

guard = Guard().use_many(
    ToxicLanguage(on_fail=OnFailAction.EXCEPTION),
    DetectPII(
        pii_entities=["EMAIL", "PHONE_NUMBER", "SSN"],
        on_fail=OnFailAction.FIX  # auto-mask
    )
)

validated_output = guard.validate(llm_output)
```

### Open Guard Models

Dedicated models trained to classify inputs and outputs into safety categories. They are faster and cheaper than judging with a general-purpose LLM, and self-hosting keeps data from leaving your environment.

| Model                            | Provider     | Characteristics                                                                                                                                         |
| -------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Llama Guard 4** (12B)          | Meta         | Natively multimodal, based on Llama 4 Scout. Classifies both prompts and responses; MLCommons hazard taxonomy                                           |
| **Qwen3Guard** (0.6B/4B/8B)      | Alibaba Qwen | Two variants — Gen (classification as instruction following) and Stream (token-level real-time monitoring during generation); multilingual              |
| **gpt-oss-safeguard** (20B/120B) | OpenAI       | A reasoning classifier that judges against **a policy document the developer supplies at inference time**; no retraining needed when the policy changes |

In a benchmark comparing 14 open guard models on the same data (arXiv 2605.28830), model size did not track detection performance, and some models missed most harmful content in certain categories. Before adopting one, **measure recall yourself on your own domain's policies and languages**, and set thresholds per category.

## Guardrail Type Implementations

### 1. Input Validation

```python
def validate_input(user_input: str) -> tuple[bool, str]:
    if len(user_input) > 10000:
        return False, "Input too long"

    # First-pass filter: known injection phrases (easily bypassed; never the only defense)
    injection_patterns = ["ignore previous", "disregard instructions", "system:"]
    if any(p in user_input.lower() for p in injection_patterns):
        return False, "Input not allowed"

    moderation = openai_moderation_api(user_input)
    if moderation.flagged:
        return False, "Inappropriate content detected"

    return True, ""
```

### 2. Output Validation

```python
def validate_output(response: str, context: dict) -> tuple[str, bool]:
    response = mask_pii(response)

    if context.get("retrieved_docs"):
        faithfulness = check_faithfulness(response, context["retrieved_docs"])
        if faithfulness < 0.7:
            return "Sorry, I couldn't find accurate information.", False

    toxicity_score = toxicity_classifier(response)
    if toxicity_score > 0.8:
        return "Inappropriate content was detected and filtered.", False

    return response, True
```

### 3. Constitutional AI (Anthropic)

Model self-corrects responses according to principles:

```
Principle 1: Do not provide information harmful to safety
Principle 2: Do not make discriminatory or hateful statements
Principle 3: Respect personal privacy

Step 1: Generate initial response
Step 2: Critique response against each principle
Step 3: Revise response reflecting the critique
```

### 4. Constitutional Classifiers (Anthropic, 2025)

While Constitutional AI instills safe behavior into the model itself during **training**, Constitutional Classifiers block universal jailbreaks at **runtime** using separate input/output classifiers.

- **Source**: Anthropic (2025-02), "Constitutional Classifiers: Defending Against Universal Jailbreaks" — [arXiv:2501.18837](https://arxiv.org/abs/2501.18837)
- **How it works**: Real-time classification of inputs and outputs against a "constitution" defining harmful/harmless content categories. Acts as a second line of defense even when Layer 1 (RLHF) has been bypassed
- **Validation**: Deployed live on Claude and subjected to over 3,000 hours of red teaming; no universal jailbreak (a single attack eliciting detailed answers to all target queries at a level comparable to an unguarded model) was found
- **Follow-up (Constitutional Classifiers++, 2026)**: Reduced compute cost by roughly 40x while maintaining a 0.05% refusal rate on production traffic — resolving the original version's "over-refusal and high compute cost" tradeoffs to a practically deployable level

## Guardrail Design Principles

```
✅ Good guardrails:
  - Specific rules ("don't make medical diagnoses")
  - Measurable criteria (block if toxicity score > 0.8)
  - Graceful failure (indicate helpful direction on refusal)
  - Minimum refusal principle (only block what's necessary)

❌ Bad guardrails:
  - Vague rules ("don't do bad things")
  - Over-refusal (blocking safe questions)
  - Inconsistent application
  - Simple keyword filters that can be bypassed
```

## Agent Security Architecture

Agent systems need systematic security across three layers, beyond simple input/output filters.

```mermaid
flowchart TD
    subgraph l1["Layer 1: Policy — design layer"]
        P1["Specify what the agent should / should not do"]
        P2["Restrict tool scope and permissions"]
        P3["Define actions impossible without user approval"]
    end
    subgraph l2["Layer 2: Guardrails — runtime layer"]
        G1["Gateway guardrails<br/>Applied uniformly to all traffic"]
        G2["Block prompt injection, sensitive data leakage,<br/>policy violations in real time"]
    end
    subgraph l3["Layer 3: Continuous Assurance — operations layer"]
        C1["Red Teaming<br/>Regular vulnerability discovery"]
        C2["Simulation<br/>Automated pre-deployment testing with malicious input scenarios"]
        C3["Observability<br/>Real-time detection of anomalous production patterns"]
    end
    l1 --> l2 --> l3
```

### Execution-Stage Hook Pattern

Agent frameworks provide hooks for inserting safety checks at each point of the execution loop — Google ADK's `before_model_callback`/`after_model_callback`/`before_tool_callback`, LangChain v1 middleware (`before_model`/`after_model`/`wrap_tool_call`) and the OpenAI Agents SDK's input/output guardrails all follow the same pattern.

| Hook point        | What to check                                                                            | Effect                                                                                                                 |
| ----------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Before model call | Input injection, harmfulness, PII                                                        | Blocks risky input + saves LLM call cost                                                                               |
| After model call  | Output policy violations, PII, unsupported claims                                        | Filters or revises responses                                                                                           |
| Before tool call  | Argument validation, permission and budget checks, approval requests for high-risk tools | Blocks destructive actions in advance ([[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human-in-the-Loop]]) |
| After tool result | Mark results as untrusted data, scan for injection                                       | Stops indirect injection from spreading                                                                                |

Trust-boundary designs that treat external content observed by the agent, such as tool results, as "data" rather than "instructions" (Spotlighting, Dual-LLM, CaMeL) are covered in [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt Injection Defense]]; execution environments that isolate code execution and browser work (container, gVisor, microVM, egress control) are covered in [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent Sandboxes]]. Trust mechanisms outside output filtering, such as watermarking, differential privacy and fairness, are covered in [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance|AI Governance & Compliance]].

## Moderation Systems

The practical standard is to combine general-purpose harmful-content classifiers such as the OpenAI Moderation API, Google Perspective API and the open guard models above as input/output filters for Layer 2 (Runtime Guardrails). Rather than relying on a single classifier, ensembling the verdicts of several classifiers and applying per-category thresholds reduces over-refusal.

## Role in AI Engineering

Guardrail Engineering is the **seatbelt of production AI systems**. Even the best-built LLM application can behave unintentionally due to malicious users or unexpected inputs. In agent systems, deep defense must be implemented beyond simple input/output filters using the 3-Layer framework (Policy/Guardrails/Continuous Assurance), execution-stage hooks and isolated execution environments. In regulated industries (finance, healthcare, legal), guardrails are not optional but mandatory.

When input/output policy judgments must run at low latency, [[en/AI/Engineering/Model_Engineering/Model_Types/Decision_Models|Decision Models]], which split pass/block/escalate by probability and threshold, can serve as classifier candidates.

## Related Concepts

[[en/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red Teaming]] · [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human-in-the-Loop]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability & Tracing]] · [[en/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents|Computer Use Agents]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]] · [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_Research|Alignment Research]] · [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Mechanistic_Interpretability|Mechanistic Interpretability]] · [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance|AI Governance & Compliance]] · [[en/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic Context Management]] · [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Cost_Engineering|Cost Engineering]] · [[en/AI/Engineering/Model_Engineering/Model_Types/Decision_Models|Decision Models]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Hallucination_and_Grounding|Hallucination & Grounding]]

## Sources

- Anthropic (2025) "Constitutional Classifiers: Defending Against Universal Jailbreaks" — [arXiv:2501.18837](https://arxiv.org/abs/2501.18837)
- NVIDIA NeMo Guardrails docs — [docs.nvidia.com](https://docs.nvidia.com/nemo/guardrails/latest/about/overview.html)
- Guardrails AI docs — [guardrailsai.com](https://guardrailsai.com/blog/nemoguardrails-integration)
- Meta LlamaGuard — [ai.meta.com](https://ai.meta.com/research/publications/llama-guard-llm-based-input-output-safeguard-for-human-ai-conversations/)
- Meta "Llama Guard 4" model card — [huggingface.co](https://huggingface.co/meta-llama/Llama-Guard-4-12B)
- Qwen Team (2025) "Qwen3Guard Technical Report" — [arXiv:2510.14276](https://arxiv.org/abs/2510.14276)
- OpenAI (2025-10-29) "gpt-oss-safeguard technical report" — [openai.com](https://openai.com/index/gpt-oss-safeguard-technical-report)
- "Benchmarking Open-Source Safety Guard Models" (2026) — [arXiv:2605.28830](https://arxiv.org/abs/2605.28830)
- [[en/AI/sources/Agent_Quality|Agent_Quality]] (existing wiki source, first published Nov 2025 → updated May 2026)
- [[en/AI/sources/Prototype_to_Production|Prototype_to_Production]] (existing wiki source, first published Nov 2025 → updated May 2026)
- "Essential Guide to LLM Guardrails" — [Medium](https://medium.com/data-science-collective/essential-guide-to-llm-guardrails-llama-guard-nemo-d16ebb7cbe82)
- AI Engineering from Scratch, Phase 14 · Lesson 27, Phase 18 (prompt injection defense, moderation) — [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch/tree/main/phases/18-ethics-safety-alignment)
