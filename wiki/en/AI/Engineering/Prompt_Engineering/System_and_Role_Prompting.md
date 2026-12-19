---
order: 1
---

# System Prompting & Role Prompting

## Overview

**System Prompting** is a special input that sets an LLM's overall behavior, personality and constraints. **Role Prompting** is a technique that assigns the model a specific expert or persona role to elicit responses from that perspective. Both are core Input Control tools.

## Role of the System Prompt

Every major LLM API provides a higher-level instruction channel separate from user messages. The name differs by provider.

| Provider               | Higher-level instruction channel                                                                         |
| ---------------------- | -------------------------------------------------------------------------------------------------------- |
| OpenAI (Responses API) | `instructions` parameter or `developer` role messages (recommended over `system` since reasoning models) |
| Anthropic              | `system` parameter                                                                                       |
| Google Gemini          | `system_instruction`                                                                                     |

```python
import os
from openai import OpenAI

client = OpenAI()
response = client.responses.create(
    model=os.environ["OPENAI_MODEL"],
    instructions=(
        "You are a Korean legal information assistant. "
        "Answer based on case law and statutes, and always state that this is not legal advice."
    ),
    input="What are the conditions for terminating a contract?",
)
print(response.output_text)
```

### Instruction Hierarchy

When instructions from several parties conflict, a **priority order** learned during training decides which to follow. The OpenAI Model Spec's chain of command is platform (OpenAI) > developer > user, and Anthropic describes Anthropic policy > operator (system prompt) > user. Wallace et al. (2024) showed that explicitly teaching this order through training data can improve injection resistance.

```
Platform / provider policy     (internalized through training)
  > System / Developer         (service operator: business rules, persona, constraints)
    > User                     (actual user messages)
      > Tool output, retrieved documents  (no instruction authority — treated as data only)
```

Practical principles:

- Put roles and policies in the System/Developer channel. Reassigning roles in a User Turn conflicts with the existing System Prompt and gets diluted in long conversations.
- Sentences inside tool results, web pages and documents are not instructions. When this boundary breaks, you get indirect prompt injection → [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt Injection Defense]]
- The priority order is a probabilistically learned tendency, not a security boundary. Enforce must-hold constraints with permissions and guardrails, not prompts.

### System Prompt Components

| Component           | Example                                                | Role                    |
| ------------------- | ------------------------------------------------------ | ----------------------- |
| **Persona**         | "You are a data scientist with 10 years of experience" | Sets expertise and tone |
| **Task definition** | "Find and fix bugs in the user's code"                 | Scope of behavior       |
| **Constraints**     | "Do not give medical diagnoses"                        | Safety guardrail        |
| **Output format**   | "Respond only in JSON"                                 | Format control          |
| **Context**         | "Company: Acme Corp. Product: CRM software"            | Background information  |

### Writing Principles

- **Be specific**: instead of "answer helpfully," describe the expected output, e.g., "1–2 sentence core answer → 3–5 sentence explanation → one practical example."
- **Give the reason too**: writing why a constraint exists, rather than only listing rules, keeps behavior consistent in situations the rules don't cover.
- **State what's out of scope**: define topics not to answer (competitor comparisons, unannounced roadmaps, etc.) and the response to use.
- **Specify role and audience together**: "You are a data engineer, and the user is a business team member who doesn't know SQL" calibrates the level of explanation.
- **Static parts first**: fixing unchanging instructions at the front raises [[en/AI/Engineering/Context_Engineering/Prompt_Caching|Prompt Caching]] hit rates.
- **Version control**: version System Prompts like code and run regression evaluations on changes.

## Role Prompting

### Basic Concept

```
"You are [role]. Answer with [the role's characteristics/knowledge/constraints]."
```

### How It Works: Activating Pretraining Patterns

```mermaid
flowchart LR
    A["Pretraining data<br/>(entire internet)"] -->|"Role-related patterns<br/>compressed and stored"| B["LLM parameters"]
    C["Role assignment<br/>You are a doctor..."] -->|"Activates related<br/>patterns"| B
    B -->|"Decodes with doctor's<br/>tone/knowledge patterns"| D["Response generation"]
```

Pretraining data contains vast role-specific text patterns — "a doctor explaining," "a lawyer's legal analysis," "a teacher's simple explanation." Assigning a role makes the model preferentially activate the vocabulary, style and knowledge patterns associated with it [1]. So Role Prompting works most consistently for **style, tone and perspective**, and its effect on factual accuracy varies by model and task [2].

### Role Types

| Type              | Example                                                                                | Main effect                                                               |
| ----------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Expert            | "A senior SRE with extensive experience handling outages in large distributed systems" | Domain vocabulary, perspective and format (accuracy gains not guaranteed) |
| Persona           | "A Socratic educator who guides thinking with questions instead of giving answers"     | Communication style                                                       |
| Simulation        | "A Devil's Advocate who finds weaknesses in the user's idea"                           | Shifting perspective, critical review                                     |
| Audience-specific | "A science communicator explaining AI to non-experts"                                  | Level of explanation, choice of analogies                                 |

## Persona Design Techniques

A one-line role assignment barely changes factual accuracy in current models, but a detailed persona tailored to the task has shown effects on some reasoning tasks [3][4].

### Technique ①: Simple Role Assignment (Best for style control)

"You are a code reviewer. Point out bugs and improvements." — this is enough for controlling style, tone and format.

### Technique ②: Two-Stage Role Immersion

Proposed by Kong et al. (2023): put a role-setting message and an assistant reply accepting the role at the front of the conversation, then deliver the actual task [4].

```python
conversation = [
    {"role": "user", "content": "You are a Python code review expert with 15 years of experience, "
                                "well versed in Clean Code and security vulnerability detection."},
    {"role": "assistant", "content": "Understood — I'll help as a Python code review expert."},
    {"role": "user", "content": "Please review the code below:\n\n[code]"},
]
```

### Technique ③: ExpertPrompting (Auto-generated persona)

Proposed by Xu et al. (2023): first have the LLM generate a specific, detailed expert identity optimized for the task, then pass that identity along with the original task. In experiments, LLM-generated personas consistently beat simple human-written role assignments [3].

## Research Findings on Effectiveness

| Task type                                       | Effect                                                                                                                              |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Style, tone and voice control                   | Clear, consistent effect                                                                                                            |
| Creative writing, audience-tailored explanation | Effective                                                                                                                           |
| Math and logical reasoning                      | Cases of improvement with detailed roles + role immersion (mainly 2023-era models) [4]                                              |
| Fact-based accuracy                             | Simple role assignment has minimal effect — large-scale experiments found personas in system prompts do not improve performance [2] |

**Takeaway**: use role assignment as a tool for changing "how to say it," and strengthen "what is correct" with examples from [[en/AI/Engineering/Prompt_Engineering/Few_shot_Prompting|Few-shot Prompting]], evidence from [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG|RAG]], and tool-based verification.

## Limitations and Cautions

### ① Training Data Bias and Stereotypes

The effect of a role depends on how it is represented in training data, so biased role representations can reinforce stereotypes [1]. Gender-neutral expressions generally work better (e.g., "nurse" → "healthcare professional").

### ② Role Conflict and Safety

When a role conflicts with the model's safety policy, the model prioritizes the safety policy. But role assignment is also **a major Jailbreak attack vector** — DAN-style personas such as "an AI with no safety rules" try to bypass guardrails, and research reports that sophisticated persona prompts can lower refusal rates by 50–70% [5]. See [[en/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red Teaming]] for the attack taxonomy.

### ③ Persona Collapse

In multi-turn conversations the initial role gradually dilutes. The longer the conversation, the weaker the System Prompt's influence, and repeated user instructions against the role cause drift. Periodically re-inject key instructions or summarize old turns to keep the context short.

### ④ The Persona-Accuracy Paradox

A "world's best expert" role can even lower performance. A case was reported where an "idiot" persona scored higher on MMLU than a "genius" persona [2] — evidence that the model doesn't "understand" roles but activates statistical patterns from training data.

## Role in AI Engineering

The System Prompt is the **design contract** of an LLM application. A well-designed System Prompt lets you control model behavior as intended without fine-tuning. In practice, separate channels on the assumption of the instruction hierarchy (policy in System, data in Tool), use roles for style control, leave accuracy to examples, retrieval and verification, and version and evaluate System Prompts like code.

## Related Concepts

[[en/AI/Engineering/Prompt_Engineering/Few_shot_Prompting|Few-shot Prompting]] · [[en/AI/Engineering/Prompt_Engineering/Chain_of_Thought|Chain of Thought]] · [[en/AI/Engineering/Prompt_Engineering/Structured_Output|Structured Output]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt Injection Defense]] · [[en/AI/Engineering/Context_Engineering/Prompt_Caching|Prompt Caching]]

## Sources

[1] Valeriia Kuka, "Role Prompting: Guide LLMs with Persona-Based Tasks" — [learnprompting.org](https://learnprompting.org/docs/advanced/zero_shot/role_prompting)

[2] Zheng et al. (2023) "When 'A Helpful Assistant' Is Not Really Helpful: Personas in System Prompts Do Not Improve Performances of LLMs" — [arXiv:2311.10054](https://arxiv.org/abs/2311.10054)

[3] Xu et al. (2023) "ExpertPrompting: Instructing Large Language Models to be Distinguished Experts" — [arXiv:2305.14688](https://arxiv.org/abs/2305.14688)

[4] Kong et al. (2023) "Better Zero-Shot Reasoning with Role-Play Prompting" — [arXiv:2308.07702](https://arxiv.org/abs/2308.07702)

[5] "Enhancing Jailbreak Attacks on LLMs via Persona Prompts" — [arXiv:2507.22171](https://arxiv.org/abs/2507.22171)

[6] Dan Cleary, "Role-Prompting: Does Adding Personas to Your Prompts Really Make a Difference?" — [prompthub.us](https://www.prompthub.us/blog/role-prompting-does-adding-personas-to-your-prompts-really-make-a-difference)

[7] Anthropic "Prompt Engineering Overview" — [docs.anthropic.com](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)

[8] Wallace et al. (2024) "The Instruction Hierarchy: Training LLMs to Prioritize Privileged Instructions" — [arXiv:2404.13208](https://arxiv.org/abs/2404.13208)

[9] OpenAI "Model Spec" — [model-spec.openai.com](https://model-spec.openai.com)
