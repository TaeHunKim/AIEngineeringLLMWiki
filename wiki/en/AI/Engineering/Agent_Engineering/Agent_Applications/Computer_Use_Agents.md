---
order: 3
---

# Computer Use Agents

## Overview

Traditional agents interact with external systems through APIs or MCP tools. Yet much of the software people use daily—legacy desktop apps, ERPs, and internal web portals—exposes no official API. **Computer Use agents** observe the screen and execute mouse, keyboard, and browser actions just like a human operator, extending automation to any GUI software.

## Action Space and Execution Loop

Computer Use is not a separate model architecture; it **extends the agent loop's observation and action space to screen captures and GUI manipulation**.

```mermaid
flowchart TD
    S["Capture screen / accessibility tree"] --> M["Multimodal model: understand UI + choose next action"]
    M --> A["Execute action<br/>click(x,y) / type(text) / scroll() / key(combo)"]
    A --> S2["Capture updated screen state"] --> M
```

```python
# Conceptual Computer Use agent loop
def computer_use_loop(task: str, max_steps: int = 50):
    history = [user(task)]
    for step in range(max_steps):
        screenshot = capture_screen()
        action = model.decide(history, screenshot)  # click, type, scroll, key, wait, done

        if action.type == "done":
            return action.result

        execute_action(action)  # trigger actual mouse/keyboard events
        history.append(observation(action, new_screenshot=capture_screen()))
    raise StepLimitExceeded
```

## Observation Representation: Pixel Coordinates vs. DOM & Accessibility Tree Hybrid

Accuracy, token cost, and generality depend heavily on how screen state is represented.

| Approach                             | Input Representation                                        | Strengths                                                             | Limitations                                                         |
| ------------------------------------ | ----------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **Pure Vision (Pixel Coordinates)**  | High-resolution screenshots                                 | Works across any UI including canvas, remote desktop, and legacy apps | Scaling/coordinate drift, high per-step image token cost            |
| **DOM / Accessibility Tree**         | Browser DOM, OS Accessibility Tree (AXTree)                 | Deterministic element-ID clicking, low text token overhead            | Misses custom canvas, non-standard widgets, and isolated Shadow DOM |
| **Hybrid (Set-of-Mark / Grounding)** | Screenshot + numbered overlays or dedicated grounding model | Combines visual context with precise targeting                        | Extra overlay pipeline and latency                                  |

In practice, browser automation favors **DOM/AXTree + screenshot hybrids** (via Playwright/CDP), while OS-native and legacy apps rely on **vision-based grounding**. For how screenshot resolution and tiling affect context cost, see [[en/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Models|Multimodal Models]]. On evaluation, as the original OSWorld saturated, **OSWorld 2.0** (arXiv:2606.29537) emerged as a follow-up benchmark with 108 long-horizon tasks taking humans a median of ~1.6 hours to test state maintenance and dynamic environments.

## Major Implementations Comparison

|                  | Claude Computer Use                          | OpenAI CUA (Operator)                       | Gemini Computer Use                    |
| ---------------- | -------------------------------------------- | ------------------------------------------- | -------------------------------------- |
| **Released**     | Anthropic (Oct 2024–)                        | OpenAI (Jan 2025–)                          | Google (2025–)                         |
| **Action Space** | Coordinate click, typing, scroll, key combos | Coordinate click + browser-specific actions | Coordinate click + Android/web actions |
| **Isolation**    | Docker container / VM recommended            | Managed browser sandbox                     | Android emulator / browser             |
| **Primary Use**  | General desktop automation                   | Web browser task automation                 | Mobile (Android) + web                 |

## Safety Design — Sandboxing and Indirect Prompt Injection Defense

Because Computer Use performs arbitrary clicks, typing, and form submissions, mistakes immediately mutate live systems.

```
Computer Use Safety Checklist:
  □ Agent Sandbox / VM isolation — separate from host OS and internal networks (→ Agent_Sandboxes)
  □ Human-in-the-Loop approval gate before sensitive actions (payments, deletion, external sends)
  □ Allowed app/domain (Origin) allowlist and least-privilege login sessions
  □ Action budget (step cap) and timeout — prevent infinite click loops
  □ Propose-then-commit pattern for human plan review before execution
```

**Indirect Prompt Injection and SOP Bypass Risks**: Browser-based Computer Use agents ingest hidden text or instructions embedded in visited webpages as observations. When running inside an authenticated browser session, indirect injection can escalate into Same-Origin Policy (SOP) bypass and cross-site data exfiltration → [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt Injection Defense]], [[en/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red Teaming]].

## Boundary Clarification

| Document                                                                                       | Scope                                                                                     |
| ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| **This document (Computer Use Agents)**                                                        | Screen observation (Vision/DOM), GUI/browser manipulation loop, dedicated safety controls |
| [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI\|A2UI]] | Declaratively **generating** new interactive UI rather than manipulating existing UI      |
| [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes\|Agent Sandboxes]]                     | Container/microVM isolation, egress controls, credential injection infrastructure         |
| [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Voice_Agents\|Voice Agents]]          | Real-time speech I/O and ultra-low-latency conversational agents                          |

## Role in AI Engineering

Computer Use expands an agent's reach from "the world with APIs" to "any software with a screen." Because latency, token cost, and failure rates are higher than structured API/MCP calls, production systems reserve Computer Use for **legacy gaps where no API or [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] server exists**, paired with strict sandboxing and approval gates ([[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]]).

## Related Concepts

[[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent Sandboxes]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt Injection Defense]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red Teaming]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]] · [[en/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Models|Multimodal Models]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Voice_Agents|Voice Agents]]

## Sources

- Anthropic "Introducing Computer Use" (2024) — [anthropic.com](https://www.anthropic.com/news/3-5-models-and-computer-use)
- OpenAI "Introducing Operator" (2025) — [openai.com](https://openai.com/index/introducing-operator/)
- Google "Gemini 2.5 Computer Use" — [ai.google.dev](https://ai.google.dev/gemini-api/docs/computer-use)
- Xie et al. (2024) "OSWorld: Benchmarking Multimodal Agents for Open Environments" — [arXiv:2404.07972](https://arxiv.org/abs/2404.07972)
- XLANG Lab (2026) "OSWorld 2.0: Benchmarking Computer Use Agents on Long-Horizon Real-World Tasks" — [arXiv:2606.29537](https://arxiv.org/abs/2606.29537)
- AI Engineering from Scratch, Phase 14 · Lesson 21 (Computer Use Agents) — [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch/tree/main/phases/14-agent-engineering)
