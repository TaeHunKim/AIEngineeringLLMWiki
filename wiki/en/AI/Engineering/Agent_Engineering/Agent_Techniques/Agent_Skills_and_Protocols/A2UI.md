---
order: 4
---

# A2UI (Agent-to-UI Protocol)

## Overview

**A2UI** is a declarative protocol that lets an agent generate and stream UI components (forms, charts, buttons, cards, etc.) dynamically during a conversation. Released by Google as an open project, it moves beyond chatbots that return only blocks of text, letting the agent assemble an interactive UI suited to the situation on the fly. The same payload is drawn by Web, mobile and desktop renderers as each platform's native components.

## How It Works

A2UI is a **JSONL-based declarative protocol**. Instead of Markdown text, the agent streams JSON objects representing UI components, and the client renders them incrementally as they arrive.

```json
[
  {
    "id": "header-1",
    "type": "Heading",
    "props": { "level": 2, "text": "Samsung Electronics (005930) analysis" }
  },
  {
    "id": "chart-1",
    "type": "LineChart",
    "props": {
      "data": [
        { "date": "2026-01", "price": 78000 },
        { "date": "2026-06", "price": 82000 }
      ],
      "xKey": "date",
      "yKey": "price",
      "title": "Share price, last 6 months"
    }
  },
  {
    "id": "action-1",
    "type": "Button",
    "props": { "label": "Add to portfolio", "action": "add_to_portfolio" }
  }
]
```

Because components are identified by `id`, later messages can update just a specific component, and user button clicks and form input flow back to the agent as `action` events.

## Security Model

A2UI is a **declarative data format**, not executable code. The client app maintains a "catalog" (a list of pre-approved components), and the agent can request only components in that catalog.

```
Agent → A2UI JSON → [client catalog validation] → render

Request for a type not in the catalog → rejected by the client
Agent cannot manipulate the DOM or execute code → blocks XSS and similar attacks
```

Compared with having an LLM generate HTML/JS directly into an iframe, expressiveness is limited to the catalog, but the rendered result follows the app's design system and the injection attack surface is small.

## Boundary with AG-UI and MCP Apps

|                                                                                                   | What it covers                                                           | Good fit for                                                 |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------ |
| [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/AG_UI\|AG-UI]]  | **Transport** of the agent–client event stream (text, tool calls, state) | Bidirectional real-time collaboration between agent and user |
| A2UI                                                                                              | **Declarative UI payload** describing what to draw                       | Generating situation-specific interactive interfaces         |
| [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP\|MCP Apps]] | UI resources provided by an MCP server, rendered by the host             | Tool providers shipping their own UI alongside their tools   |

AG-UI and A2UI sit at different layers and are used together — A2UI payloads can be carried on top of an AG-UI event stream. By contrast, [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents|Computer Use]] is an agent **operating** an existing UI, while A2UI is an agent **generating** UI.

## Role in AI Engineering

Generative UI extends the "output format" problem of agent responses beyond text. Just as [[en/AI/Engineering/Prompt_Engineering/Structured_Output|Structured Output]] enforces output structure with JSON Schema, A2UI enforces UI structure with a catalog. The core engineering tasks are therefore the same — schema (catalog) design, validation, and a text fallback when rendering fails.

### Choosing UI Composition with a Decision Model

If a developer predefines templates, optional components, and data slots, a [[en/AI/Engineering/Model_Engineering/Model_Types/Decision_Models|Decision Model]] can determine the necessity of a UI and decide on the template, component, and slot binding based on selections and probabilities for a given question. If necessary, a generative LLM writes the content to be displayed on the screen. Google's experimental Python SDK extension converts this result into a standard A2UI message, so the renderer does not require a Decision Model or a new protocol.

For example, in the Typeahead demo, as the user types a meeting request, the system selects a meeting template and fills the attendee, date, and time into slots. In a configuration using a non-generative extractor where the required values are present in the input, the generative LLM call can be skipped. Conversely, the typical flow for `DecisionFormat` combines LLM-generated content into a template.

This approach is useful when pre-registered screens, such as forms or cards, sufficiently cover the request. If no matching template exists or the determination is uncertain, it can fall back to A2UI Express or text depending on the configuration. Since limiting candidates does not guarantee the accuracy of selection or binding, it must be evaluated against actual requests and thresholds must be adjusted. An independent Midori prototype also selects the screen type and optional controls using `gemini-decision-1` before assembling the A2UI message.

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/AG_UI|AG-UI]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] · [[en/AI/Engineering/Prompt_Engineering/Structured_Output|Structured Output]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents|Computer Use Agents]]

## Sources

- [[en/AI/sources/Google_Using_Decision_Models_with_A2UI|Summary of Materials: Using Decision Models with A2UI]]
- Google Developers Blog "Using decision models with A2UI" — [developers.googleblog.com](https://developers.googleblog.com/using-decision-models-with-a2ui/)
- Google Developers Blog "Introducing A2UI: An open project for agent-driven interfaces" — [developers.googleblog.com](https://developers.googleblog.com/introducing-a2ui-an-open-project-for-agent-driven-interfaces/)
- Google Developers Blog "A2UI v0.9: The New Standard for Portable, Framework-Agnostic Generative UI" — [developers.googleblog.com](https://developers.googleblog.com/a2ui-v0-9-generative-ui/)
- AG2 Docs "A2UIAgent: Rich UI from Your AG2 Agents" — [docs.ag2.ai](https://docs.ag2.ai/latest/docs/blog/2026/03/20/AG2-A2UI/)
- A2UI GitHub — [github.com/google/A2UI](https://github.com/google/A2UI)
