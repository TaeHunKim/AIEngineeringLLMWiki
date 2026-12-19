---
order: 2
---

# A2A Protocol (Agent-to-Agent Protocol)

## Overview

**Agent2Agent (A2A) Protocol** is an open standard announced by Google at Google Cloud Next in April 2025 that enables **AI agents from different platforms and frameworks to communicate and collaborate in a standardized way**. It targets interoperability of the agent ecosystem.

```mermaid
flowchart LR
    subgraph before["Before A2A — cross-framework communication impossible"]
        LG1[LangGraph Agent] -. "Proprietary API (impossible)" .-> CA1[CrewAI Agent]
        CL1[Claude Agent] -. "Proprietary API (impossible)" .-> AU1[AutoGen Agent]
    end
    subgraph after["After A2A — free communication via standard protocol"]
        LG2[LangGraph Agent] -->|A2A| CA2[CrewAI Agent]
        CL2[Claude Agent] -->|A2A| AU2[AutoGen Agent]
    end
```

## History and Status

- **April 2025**: Announced at Google Cloud Next. Google-led; Anthropic, AWS, Microsoft, SAP, and others support it
- **June 2025**: Donated to Linux Foundation, achieving neutral governance under the Apache 2.0 license
- **August 2025**: IBM's Agent Communication Protocol (ACP) merged into A2A
- **March 2026**: v1.0, the first stable specification, released — multi-protocol bindings and version negotiation, multi-tenancy, signed Agent Cards
- **August 17, 2026**: Joined the Linux Foundation's **Agentic AI Foundation (AAIF)** as a hosted project alongside MCP. Reached GA support across Vertex AI Agent Builder, AWS Bedrock AgentCore, and Azure AI Foundry / Copilot Studio, with transactional extensions such as AP2

## Core Concepts

### Agent Card

JSON document where an agent declares its capabilities — acts as a "business card". In v1.0 it is published at `https://{domain}/.well-known/agent-card.json`, declaring endpoints in `supportedInterfaces` and units of capability in `skills`:

```json
{
  "name": "Sentiment Analysis Specialist Agent",
  "description": "Analyzes the sentiment of customer reviews",
  "supportedInterfaces": [
    {
      "url": "https://api.example.com/a2a/v1",
      "protocolBinding": "JSONRPC",
      "protocolVersion": "1.0"
    }
  ],
  "provider": { "organization": "Example Inc.", "url": "https://www.example.com" },
  "version": "2.1.0",
  "capabilities": { "streaming": true, "pushNotifications": false },
  "securitySchemes": {
    "bearer": { "httpAuthSecurityScheme": { "scheme": "Bearer" } }
  },
  "securityRequirements": [{ "schemes": { "bearer": { "list": [] } } }],
  "defaultInputModes": ["text/plain", "application/json"],
  "defaultOutputModes": ["application/json"],
  "skills": [
    {
      "id": "sentiment-analysis",
      "name": "Sentiment analysis",
      "description": "Judges the sentiment of Korean, English, and Japanese text",
      "tags": ["sentiment", "multilingual"]
    }
  ]
}
```

### Task Request/Response

```json
// Request (orchestrator → sub-agent)
{
    "from": "agent://orchestrator.company.com",
    "to": "agent://sentiment.example.com",
    "message_id": "msg_abc123",
    "type": "task_request",
    "payload": {
        "task": "analyze_customer_sentiment",
        "input": {
            "reviews": ["Love it!", "Disappointed with slow delivery."],
            "language": "en"
        },
        "expected_output_schema": "sentiment_report_v1"
    },
    "auth": {"token": "Bearer eyJ..."}
}

// Response (sub-agent → orchestrator)
{
    "message_id": "resp_xyz789",
    "in_reply_to": "msg_abc123",
    "status": "completed",
    "result": {
        "sentiments": [
            {"text": "Love it!", "score": 0.95, "label": "positive"},
            {"text": "Disappointed with slow delivery.", "score": 0.12, "label": "negative"}
        ],
        "average_score": 0.535
    }
}
```

## Execution Modes

```mermaid
flowchart LR
    subgraph sync["Synchronous — fast tasks: classification, transformation"]
        S1[Request] --> S2[Process] --> S3[Immediate response]
    end
    subgraph async["Asynchronous — long tasks: report generation, complex analysis"]
        A1[Request] --> A2[Processing]
        A2 --> A3[Status update]
        A3 --> A4[Completion response]
        A2 -.->|"polling or webhook"| A4
    end
```

## A2A Use Case Scenario

```mermaid
flowchart TD
    U["Customer request<br/>Write quarterly report"] --> O["Orchestrator agent<br/>LangGraph"]
    O -->|A2A| DC["Data collection agent<br/>CrewAI — financial data, KPI collection"]
    O -->|A2A| AN["Analysis agent<br/>AutoGen — trend analysis, YoY comparison"]
    O -->|A2A| WR["Writing agent<br/>Claude — executive summary + body"]
    DC -->|A2A result| O
    AN -->|A2A result| O
    WR -->|A2A result| O
    O --> R[Final report → user]
```

## Relationship and Differences with MCP

|                             | MCP                                           | A2A                                                           |
| --------------------------- | --------------------------------------------- | ------------------------------------------------------------- |
| **Target**                  | LLM ↔ tools/services (stateless)              | Agent ↔ Agent (autonomous)                                    |
| **Communication direction** | Unidirectional calls                          | Bidirectional collaboration                                   |
| **State**                   | Stateless                                     | Stateful (supports long-running tasks)                        |
| **Message nature**          | "Execute this function"                       | "Achieve this complex goal"                                   |
| **Announced by**            | Anthropic (November 2024)                     | Google (April 2025)                                           |
| **Role (AAIF 2-Tier)**      | **North-South** (agent ↔ vertical tools/data) | **East-West** (agent ↔ horizontal peer delegation)            |
| **Governance**              | Linux Foundation AAIF (December 2025~)        | Linux Foundation AAIF (June 2025 donation → AAIF August 2026) |

**Auto shop analogy**:

- Shop Manager (A2A) delegates diagnosis task to Mechanic (A2A)
- Mechanic calls diagnostic tools via MCP (scanner, DB queries, etc.)
- → MCP and A2A are **complementary, not competing**

Details → [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]]

## Role in AI Engineering

A2A is the **interoperability layer for the agent ecosystem**. As multi-agent architectures where multiple specialized agents collaborate become more common beyond single-agent systems, agents remain isolated silos without A2A. If MCP connects agents to tools, A2A connects agents to agents — enabling **true agent networks**.

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]] · [[en/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]] · [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human-in-the-Loop]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic Commerce]]

## Sources

- Google Developers Blog (2025) "Announcing the Agent2Agent Protocol (A2A)" — [developers.googleblog.com](https://developers.googleblog.com/en/a2a-a2a-new-era-of-agent-interoperability/)
- A2A Protocol official spec — [a2a-protocol.org](https://a2a-protocol.org/latest/specification/)
- A2A GitHub — [github.com/a2aproject/A2A](https://github.com/a2aproject/A2A)
- Agentic AI Foundation (2026) "A2A joins AAIF's open agentic stack" — [aaif.io](https://aaif.io/blog/a2a-joins-aaif)
- A2A v1.0.0 release (2026-03-12) — [github.com](https://github.com/a2aproject/A2A/releases/tag/v1.0.0)
- Linux Foundation (2026) "A2A Protocol Surpasses 150 Organizations" — [linuxfoundation.org](https://www.linuxfoundation.org/press/a2a-protocol-surpasses-150-organizations-lands-in-major-cloud-platforms-and-sees-enterprise-production-use-in-first-year)
- Wikipedia "Agent2Agent" — [en.wikipedia.org](https://en.wikipedia.org/wiki/Agent2Agent)
- [[en/AI/sources/Prototype_to_Production|Prototype_to_Production]] (existing wiki source — A2A vs MCP comparison)
