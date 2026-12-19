---
order: 3
---

# AG-UI (Agent-User Interaction Protocol)

## Overview

**AG-UI (Agent–User Interaction Protocol)** is an **agent–user interaction standard** led by CopilotKit and open-sourced in June 2025. It is a lightweight, event-based protocol that standardizes the bidirectional connection between agent backends and user-facing frontends, created to solve "the last-mile problem of the agent ecosystem."

```mermaid
flowchart LR
    T["Tools/Data"] <-->|"MCP<br/>Anthropic 2024.11"| AG[Agent]
    AG <-->|"A2A<br/>Google 2025.04"| AG2[Other Agent]
    AG <-->|"AG-UI<br/>CopilotKit 2025.06"| UI[User UI]
```

### Origins

For a long time agent–UI communication had no standard; each team implemented its own WebSocket formats, JSON hacks or polling APIs. As a result every interface needed its own integration code, swapping the agent meant changing the UI too, and debugging and reproduction were hard. Drawing on early partnerships with LangGraph and CrewAI, CopilotKit released an open standard to solve this.

---

## Core Concepts

### Streaming Agent State and Events to the Frontend

The frontend sends a request to the agent via HTTP POST, and during execution the agent returns a **stream of typed JSON events** over SSE (Server-Sent Events).

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant BE as Agent Backend
    FE->>BE: POST /agent/run
    BE-->>FE: RunStarted
    BE-->>FE: TextMessageStart
    BE-->>FE: TextMessageContent {delta: "Hel"}
    BE-->>FE: TextMessageContent {delta: "lo"}
    BE-->>FE: TextMessageEnd
    BE-->>FE: ToolCallStart {toolCallName: "search"}
    BE-->>FE: ToolCallArgs {delta: ...}
    BE-->>FE: ToolCallEnd
    BE-->>FE: StateSnapshot {snapshot: ...}
    BE-->>FE: RunFinished
```

The frontend updates the UI according to the event type — text chunks appear in the chat window immediately, tool calls show a progress indicator, and state changes update tables and widgets.

### Bi-directional

AG-UI is not one-way agent→UI streaming but a **bidirectional protocol**. Mid-run, users can cancel the task (Cancel), redirect it (Agent Steering), and enter approvals or edits at interrupt points (Human-in-the-Loop Interrupts).

---

## Event Type System

The Python SDK defines about 30 standard events, most following a three-part streaming structure of `Start → Content/Args → End`. `*Chunk` events are convenience events that expand into those three parts automatically.

| Category     | Events                                                                                | Purpose                                                                                                    |
| ------------ | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Lifecycle    | `RunStarted` · `RunFinished` · `RunError` · `StepStarted` · `StepFinished`            | Start/end of runs and sub-steps; `RunFinished`'s outcome distinguishes normal completion from an interrupt |
| Text Message | `TextMessageStart` · `TextMessageContent` · `TextMessageEnd` · `TextMessageChunk`     | Streams LLM text as `delta`s                                                                               |
| Tool Call    | `ToolCallStart` · `ToolCallArgs` · `ToolCallEnd` · `ToolCallResult` · `ToolCallChunk` | Streams tool-call arguments (JSON fragments) and results                                                   |
| State        | `StateSnapshot` · `StateDelta` · `MessagesSnapshot`                                   | Shared state sync — a full snapshot, then only changes as RFC 6902 JSON Patch, with periodic resync        |
| Activity     | `ActivitySnapshot` · `ActivityDelta`                                                  | Structured display of in-progress activities such as planning and searching                                |
| Reasoning    | `ReasoningStart` · `ReasoningMessage*` · `ReasoningEnd` · `ReasoningEncryptedValue`   | A reasoning summary to show the user + encrypted reasoning the client stores and forwards opaquely         |
| Sub-agent    | `SubagentStarted` · `SubagentFinished` · `SubagentError`                              | Sub-agent execution boundaries                                                                             |
| Special      | `Raw` · `Custom`                                                                      | Passthrough of external system events; app-specific extensions                                             |

---

## Transport Layer

AG-UI is **deliberately transport-neutral**. The default recommendation is HTTP + SSE, which passes through standard infrastructure such as firewalls, proxies and CDNs unchanged. WebSocket can be used when low-latency bidirectional traffic is needed. A middleware layer supports loose event-format matching, converting each agent framework's existing event formats into AG-UI.

## Backend Implementation Example (Python SDK)

Build an SSE stream with the event models and `EventEncoder` from the `ag-ui-protocol` package. The encoder serializes snake_case fields into the protocol's camelCase JSON.

```python
from uuid import uuid4
from ag_ui.core import (
    EventType, RunAgentInput, RunStartedEvent, RunFinishedEvent,
    TextMessageStartEvent, TextMessageContentEvent, TextMessageEndEvent,
)
from ag_ui.encoder import EventEncoder

async def run_agent(input: RunAgentInput):
    encoder = EventEncoder()
    ids = {"thread_id": input.thread_id, "run_id": input.run_id}
    msg_id = str(uuid4())

    yield encoder.encode(RunStartedEvent(type=EventType.RUN_STARTED, **ids))
    yield encoder.encode(TextMessageStartEvent(
        type=EventType.TEXT_MESSAGE_START, message_id=msg_id, role="assistant"))
    async for chunk in llm.stream(input.messages):  # LLM stream → AG-UI events
        yield encoder.encode(TextMessageContentEvent(
            type=EventType.TEXT_MESSAGE_CONTENT, message_id=msg_id, delta=chunk.text))
    yield encoder.encode(TextMessageEndEvent(type=EventType.TEXT_MESSAGE_END, message_id=msg_id))
    yield encoder.encode(RunFinishedEvent(type=EventType.RUN_FINISHED, **ids))

# Return it from FastAPI etc. as StreamingResponse(run_agent(input), media_type="text/event-stream")
```

In practice, rather than emitting these events by hand, use the official adapters for frameworks such as LangGraph, CrewAI, Google ADK and Mastra, and consume events on the frontend with CopilotKit (React) or an official client SDK. The list of supported frameworks changes quickly, so check the integrations page of the official docs.

## Relationship to Other Protocols

MCP and A2A connect different things (tools / agents / people) — see the protocol table in [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]] for a comparison. [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI]] sits at a different layer: AG-UI is the channel that **transports** events, while A2UI is the **UI payload** describing what to draw, so A2UI payloads can be carried on an AG-UI stream.

## Limitations

- **Spec stability**: new event types keep being added (e.g., Reasoning and Sub-agent events), so clients must be implemented to ignore unknown events.
- **Governance**: unlike MCP and A2A under the Linux Foundation, it is run by the ag-ui-protocol open-source organization. It is spreading through inclusion in other specs such as Oracle's Open Agent Specification.
- **Security boundary**: the protocol defines only event transport, so authentication, permissions and rendering safety are the application's responsibility. Do not render state or text sent by the agent as trusted HTML.
- **Frontend ecosystem**: centered on React (CopilotKit); clients for other UI stacks are less mature.

## Role in AI Engineering

AG-UI is **the presentation layer of the agent ecosystem**. Where MCP connects agents to tools and A2A connects agents to agents, AG-UI connects agents to people. By standardizing the Human-in-the-Loop interface through which users observe and intervene in agent behavior in real time, it turns agents from opaque black boxes into partners that collaborate with users.

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|A2A]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI]] · [[en/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]] · [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human-in-the-Loop]]

## Sources

- CopilotKit Blog (2025) "AG-UI Protocol: Bridging Agents to Any Front End" — [copilotkit.ai](https://www.copilotkit.ai/blog/ag-ui-protocol-bridging-agents-to-any-front-end)
- AG-UI official docs "Introduction" — [docs.ag-ui.com](https://docs.ag-ui.com/introduction)
- AG-UI official docs "Events" — [docs.ag-ui.com](https://docs.ag-ui.com/concepts/events)
- AG-UI GitHub — [github.com/ag-ui-protocol/ag-ui](https://github.com/ag-ui-protocol/ag-ui)
- CopilotKit Blog "Build with Google's new A2UI Spec" — [copilotkit.ai](https://www.copilotkit.ai/blog/build-with-googles-new-a2ui-spec-agent-user-interfaces-with-a2ui-ag-ui)
- Google Developers Blog "Delight users by combining ADK Agents with AG-UI" — [developers.googleblog.com](https://developers.googleblog.com/delight-users-by-combining-adk-agents-with-fancy-frontends-using-ag-ui/)
