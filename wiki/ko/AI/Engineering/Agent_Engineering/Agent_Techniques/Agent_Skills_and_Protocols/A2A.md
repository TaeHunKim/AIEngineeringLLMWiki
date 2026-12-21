---
order: 2
aliases:
  - ai/engineering/agent_engineering/agent_techniques/agent_skills_and_protocols/a2a
---

# A2A Protocol (Agent-to-Agent Protocol)

## 개요

**Agent2Agent (A2A) Protocol**은 Google이 2025년 4월 Google Cloud Next에서 발표한 오픈 표준으로, **서로 다른 플랫폼·프레임워크의 AI 에이전트들이 표준화된 방식으로 통신하고 협력**할 수 있게 하는 프로토콜이다. 에이전트 생태계의 상호운용성(interoperability)을 목표로 한다.

```mermaid
flowchart LR
    subgraph before["A2A 이전 — 프레임워크 간 통신 불가"]
        LG1[LangGraph Agent] -. "독점 API (불가능)" .-> CA1[CrewAI Agent]
        CL1[Claude Agent] -. "독점 API (불가능)" .-> AU1[AutoGen Agent]
    end
    subgraph after["A2A 이후 — 표준 프로토콜로 자유로운 통신"]
        LG2[LangGraph Agent] -->|A2A| CA2[CrewAI Agent]
        CL2[Claude Agent] -->|A2A| AU2[AutoGen Agent]
    end
```

## 역사 및 현황

- **2025년 4월**: Google Cloud Next에서 발표. Google 주도, Anthropic·AWS·Microsoft·SAP 등 지지
- **2025년 6월**: Linux Foundation에 기증, 중립 거버넌스 확보. Apache 2.0 라이선스로 오픈소스
- **2025년 8월**: IBM의 Agent Communication Protocol(ACP)이 A2A로 합류
- **2026년 3월**: 첫 안정 스펙인 v1.0 릴리즈 — multi-protocol binding과 version negotiation, multi-tenancy, 서명된 Agent Card
- **2026년 8월 17일**: Linux Foundation 산하 **Agentic AI Foundation(AAIF)**의 hosted project로 합류해 MCP와 단일 거버넌스 지붕 아래 통합. Vertex AI Agent Builder, AWS Bedrock AgentCore, Azure AI Foundry·Copilot Studio 등 주요 클라우드 플랫폼에서 GA 지원, 결제 확장(AP2)과 연동

## 핵심 개념

### Agent Card

에이전트가 자신의 능력을 선언하는 JSON 문서 — "명함" 역할. v1.0에서는 `https://{domain}/.well-known/agent-card.json`에 게시하고, endpoint는 `supportedInterfaces`, 능력 단위는 `skills`로 선언한다:

```json
{
  "name": "감성 분석 전문 에이전트",
  "description": "고객 리뷰의 감성을 분석한다",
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
      "name": "감성 분석",
      "description": "한국어·영어·일본어 텍스트의 감성을 판정한다",
      "tags": ["sentiment", "multilingual"]
    }
  ]
}
```

### 태스크 요청/응답

```json
// 요청 (오케스트레이터 → 서브 에이전트)
{
    "from": "agent://orchestrator.company.com",
    "to": "agent://sentiment.example.com",
    "message_id": "msg_abc123",
    "type": "task_request",
    "payload": {
        "task": "analyze_customer_sentiment",
        "input": {
            "reviews": ["정말 좋아요!", "배송이 느려서 실망했어요."],
            "language": "ko"
        },
        "expected_output_schema": "sentiment_report_v1"
    },
    "auth": {"token": "Bearer eyJ..."}
}

// 응답 (서브 에이전트 → 오케스트레이터)
{
    "message_id": "resp_xyz789",
    "in_reply_to": "msg_abc123",
    "status": "completed",
    "result": {
        "sentiments": [
            {"text": "정말 좋아요!", "score": 0.95, "label": "positive"},
            {"text": "배송이 느려서 실망했어요.", "score": 0.12, "label": "negative"}
        ],
        "average_score": 0.535
    }
}
```

## 실행 모드

```mermaid
flowchart LR
    subgraph sync["동기 실행 — 빠른 태스크 분류, 변환 등"]
        S1[요청] --> S2[처리] --> S3[즉시 응답]
    end
    subgraph async["비동기 실행 — 긴 태스크 리포트 생성, 복잡한 분석"]
        A1[요청] --> A2[처리 중]
        A2 --> A3[상태 업데이트]
        A3 --> A4[완료 응답]
        A2 -.->|"폴링 or 웹훅"| A4
    end
```

## A2A 활용 시나리오

```mermaid
flowchart TD
    U["고객 요청<br/>분기 보고서 작성"] --> O["오케스트레이터 에이전트<br/>LangGraph"]
    O -->|A2A| DC["데이터 수집 에이전트<br/>CrewAI — 재무 데이터, KPI 수집"]
    O -->|A2A| AN["분석 에이전트<br/>AutoGen — 트렌드 분석, 전년 대비 비교"]
    O -->|A2A| WR["글쓰기 에이전트<br/>Claude — 경영진 요약 + 본문 작성"]
    DC -->|A2A 결과| O
    AN -->|A2A 결과| O
    WR -->|A2A 결과| O
    O --> R[최종 보고서 → 사용자]
```

## MCP와의 관계 및 차이

|                       | MCP                                           | A2A                                                            |
| --------------------- | --------------------------------------------- | -------------------------------------------------------------- |
| **대상**              | LLM ↔ 도구/서비스 (stateless)                 | 에이전트 ↔ 에이전트 (autonomous)                               |
| **통신 방향**         | 단방향 호출                                   | 양방향 협력                                                    |
| **상태**              | Stateless                                     | Stateful (장기 태스크 지원)                                    |
| **메시지 성격**       | "이 함수를 실행하라"                          | "이 복잡한 목표를 달성하라"                                    |
| **발표 주체**         | Anthropic (2024년 11월)                       | Google (2025년 4월)                                            |
| **역할 (AAIF 2계층)** | **North-South** (에이전트 ↔ 수직 도구·데이터) | **East-West** (에이전트 ↔ 수평 협력·위임)                      |
| **거버넌스**          | Linux Foundation AAIF (2025년 12월~)          | Linux Foundation AAIF (2025년 6월 기증 → 2026년 8월 AAIF 합류) |

**자동차 수리점 비유**:

- Shop Manager(A2A)가 Mechanic(A2A)에게 진단 태스크 위임
- Mechanic은 진단 도구를 MCP로 호출 (스캐너, DB 조회 등)
- → MCP와 A2A는 경쟁이 아닌 **상호 보완** 관계

자세한 MCP 내용 → [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]]

## AI Engineering에서의 역할

A2A는 **에이전트 생태계의 상호운용성 레이어**다. 단일 에이전트 시스템을 넘어 여러 전문 에이전트가 협력하는 멀티에이전트 아키텍처가 보편화될수록, A2A 없이는 각 에이전트가 고립된 사일로로 남게 된다. MCP가 에이전트와 도구를 연결한다면, A2A는 에이전트와 에이전트를 연결하여 **진정한 에이전트 네트워크**를 가능하게 한다.

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent_Skills_and_Protocols]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent_Architectures]] · [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic_Commerce]]

## 출처

- Google Developers Blog (2025) "Announcing the Agent2Agent Protocol (A2A)" — [developers.googleblog.com](https://developers.googleblog.com/en/a2a-a2a-new-era-of-agent-interoperability/)
- A2A Protocol 공식 스펙 — [a2a-protocol.org](https://a2a-protocol.org/latest/specification/)
- A2A GitHub — [github.com/a2aproject/A2A](https://github.com/a2aproject/A2A)
- Agentic AI Foundation (2026) "A2A joins AAIF's open agentic stack" — [aaif.io](https://aaif.io/blog/a2a-joins-aaif)
- A2A v1.0.0 release (2026-03-12) — [github.com](https://github.com/a2aproject/A2A/releases/tag/v1.0.0)
- Linux Foundation (2026) "A2A Protocol Surpasses 150 Organizations" — [linuxfoundation.org](https://www.linuxfoundation.org/press/a2a-protocol-surpasses-150-organizations-lands-in-major-cloud-platforms-and-sees-enterprise-production-use-in-first-year)
- Wikipedia "Agent2Agent" — [en.wikipedia.org](https://en.wikipedia.org/wiki/Agent2Agent)
- [[ko/AI/sources/Prototype_to_Production|Prototype_to_Production]] (이 위키의 기존 소스 — A2A vs MCP 비교)
