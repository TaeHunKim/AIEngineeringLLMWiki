---
order: 3
aliases:
  - ai/engineering/agent_engineering/agent_techniques/agent_skills_and_protocols/ag_ui
---

# AG-UI (Agent-User Interaction Protocol)

## 개요

**AG-UI (Agent–User Interaction Protocol)**는 CopilotKit이 주도하고 2025년 6월 오픈소스로 공개한 **에이전트-사용자 상호작용 표준 프로토콜**이다. 에이전트 백엔드와 사용자 대면 프론트엔드 사이의 양방향 연결을 표준화하는 경량 이벤트 기반 프로토콜로, "에이전트 생태계의 마지막 마일 문제(last-mile problem)"를 해결하기 위해 만들어졌다.

```mermaid
flowchart LR
    T["도구/데이터"] <-->|"MCP<br/>Anthropic 2024.11"| AG[에이전트]
    AG <-->|"A2A<br/>Google 2025.04"| AG2[다른 에이전트]
    AG <-->|"AG-UI<br/>CopilotKit 2025.06"| UI[사용자 UI]
```

### 탄생 배경

에이전트-UI 통신은 오랫동안 표준 없이 팀마다 독자적 WebSocket 포맷, JSON 해킹, 폴링 API 등으로 구현되었다. 이로 인해 인터페이스마다 에이전트와 개별 연동 코드가 필요했고, 에이전트를 교체하면 UI도 함께 고쳐야 했으며, 디버깅·재현이 어려웠다. CopilotKit은 LangGraph, CrewAI와의 초기 파트너십 경험을 바탕으로 이 문제를 해결하는 오픈 표준을 발표했다.

---

## 핵심 개념

### 에이전트 상태·이벤트를 프론트엔드로 스트리밍

프론트엔드가 에이전트에 HTTP POST로 요청을 보내면, 에이전트는 실행 중 **타입이 정의된 JSON 이벤트 스트림**을 SSE(Server-Sent Events)로 반환한다.

```mermaid
sequenceDiagram
    participant FE as 프론트엔드
    participant BE as 에이전트 백엔드
    FE->>BE: POST /agent/run
    BE-->>FE: RunStarted
    BE-->>FE: TextMessageStart
    BE-->>FE: TextMessageContent {delta: "안녕"}
    BE-->>FE: TextMessageContent {delta: "하세요"}
    BE-->>FE: TextMessageEnd
    BE-->>FE: ToolCallStart {toolCallName: "search"}
    BE-->>FE: ToolCallArgs {delta: ...}
    BE-->>FE: ToolCallEnd
    BE-->>FE: StateSnapshot {snapshot: ...}
    BE-->>FE: RunFinished
```

프론트엔드는 이벤트 타입에 따라 UI를 갱신한다 — 텍스트 청크는 채팅창에 즉시 표시, 도구 호출은 진행 인디케이터 표시, 상태 변경은 테이블/위젯 업데이트.

### 양방향성 (Bi-directional)

AG-UI는 에이전트→UI 단방향 스트리밍이 아니라 **양방향 프로토콜**이다. 사용자는 실행 중간에 작업을 취소하고(Cancel), 방향을 수정하고(Agent Steering), 중단 지점에서 승인·수정을 입력할 수 있다(Human-in-the-Loop Interrupt).

---

## 이벤트 타입 체계

Python SDK 기준 30여 개 표준 이벤트가 정의돼 있으며, 대부분 `Start → Content/Args → End` 스트리밍 3단 구조를 따른다. `*Chunk` 이벤트는 이 3단을 자동 확장하는 편의 이벤트다.

| 범주         | 이벤트                                                                                | 용도                                                                                       |
| ------------ | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Lifecycle    | `RunStarted` · `RunFinished` · `RunError` · `StepStarted` · `StepFinished`            | 실행·하위 단계의 시작/종료. `RunFinished`의 outcome으로 정상 완료와 interrupt 구분         |
| Text Message | `TextMessageStart` · `TextMessageContent` · `TextMessageEnd` · `TextMessageChunk`     | LLM 텍스트를 `delta`로 스트리밍                                                            |
| Tool Call    | `ToolCallStart` · `ToolCallArgs` · `ToolCallEnd` · `ToolCallResult` · `ToolCallChunk` | 도구 호출 인자(JSON 조각)와 결과 스트리밍                                                  |
| State        | `StateSnapshot` · `StateDelta` · `MessagesSnapshot`                                   | 공유 상태 동기화 — 전체 스냅샷 후 RFC 6902 JSON Patch로 변경분만 전송, 주기적으로 재동기화 |
| Activity     | `ActivitySnapshot` · `ActivityDelta`                                                  | 계획·검색 등 진행 중 활동의 구조화된 표시                                                  |
| Reasoning    | `ReasoningStart` · `ReasoningMessage*` · `ReasoningEnd` · `ReasoningEncryptedValue`   | 사용자에게 보여 줄 추론 요약 + 클라이언트가 불투명하게 보관·전달하는 암호화된 추론         |
| Sub-agent    | `SubagentStarted` · `SubagentFinished` · `SubagentError`                              | 하위 에이전트 실행 경계                                                                    |
| Special      | `Raw` · `Custom`                                                                      | 외부 시스템 이벤트 패스스루, 앱별 확장                                                     |

---

## 전송 레이어

AG-UI는 전송 레이어에 **의도적으로 중립적**이다. 기본 권장은 HTTP + SSE로, 방화벽·프록시·CDN 같은 표준 인프라를 그대로 통과한다. 양방향 저지연이 필요하면 WebSocket도 쓸 수 있다. 미들웨어 레이어가 느슨한 이벤트 포맷 매칭을 지원해, 각 에이전트 프레임워크의 기존 이벤트 형식을 AG-UI로 변환한다.

## 백엔드 구현 예시 (Python SDK)

`ag-ui-protocol` 패키지의 이벤트 모델과 `EventEncoder`로 SSE 스트림을 만든다. 인코더는 snake_case 필드를 프로토콜의 camelCase JSON으로 직렬화한다.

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
    async for chunk in llm.stream(input.messages):  # LLM 스트림 → AG-UI 이벤트
        yield encoder.encode(TextMessageContentEvent(
            type=EventType.TEXT_MESSAGE_CONTENT, message_id=msg_id, delta=chunk.text))
    yield encoder.encode(TextMessageEndEvent(type=EventType.TEXT_MESSAGE_END, message_id=msg_id))
    yield encoder.encode(RunFinishedEvent(type=EventType.RUN_FINISHED, **ids))

# FastAPI 등에서 StreamingResponse(run_agent(input), media_type="text/event-stream")로 반환
```

실무에서는 이 이벤트를 직접 만들기보다 LangGraph·CrewAI·Google ADK·Mastra 등 프레임워크용 공식 어댑터를 쓰고, 프론트엔드는 CopilotKit(React) 또는 공식 클라이언트 SDK로 이벤트를 소비한다. 지원 프레임워크 목록은 빠르게 바뀌므로 공식 문서의 integrations 페이지를 기준으로 확인한다.

## 다른 프로토콜과의 관계

MCP·A2A와는 연결 대상이 다르다(도구 / 에이전트 / 사람) — 비교는 [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent_Skills_and_Protocols]]의 프로토콜 표 참고. [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI]]와는 층위가 다르다: AG-UI가 이벤트를 **전송**하는 채널이라면 A2UI는 화면에 무엇을 그릴지 기술하는 **UI 페이로드**이므로, AG-UI 스트림 위에 A2UI 페이로드를 실어 보낼 수 있다.

## 한계

- **스펙 안정성**: 이벤트 타입이 계속 추가되고 있어(예: Reasoning·Sub-agent 이벤트) 클라이언트는 모르는 이벤트를 무시하도록 구현해야 한다.
- **거버넌스**: MCP·A2A가 Linux Foundation 산하인 것과 달리 ag-ui-protocol 오픈소스 조직이 운영한다. Oracle Open Agent Specification 등 다른 스펙에 포함되며 확산 중이다.
- **보안 경계**: 프로토콜 자체는 이벤트 전송만 정의하므로 인증·권한·렌더링 안전성은 애플리케이션이 책임진다. 에이전트가 보낸 상태·텍스트를 신뢰된 HTML로 렌더링하지 않는다.
- **프론트엔드 생태계**: React(CopilotKit) 중심이며 다른 UI 스택의 클라이언트는 상대적으로 덜 성숙했다.

## AI Engineering에서의 역할

AG-UI는 **에이전트 생태계의 프레젠테이션 레이어**다. MCP가 에이전트와 도구를, A2A가 에이전트와 에이전트를 연결한다면, AG-UI는 에이전트와 사람을 연결한다. 사용자가 에이전트의 동작을 실시간으로 관찰하고 개입할 수 있는 Human-in-the-Loop 인터페이스를 표준화함으로써, 에이전트를 불투명한 블랙박스에서 사용자와 협력하는 파트너로 바꾼다.

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent_Skills_and_Protocols]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|Agent_Skills_and_Protocols/MCP]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|Agent_Skills_and_Protocols/A2A]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent_Architectures]] · [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]]

## 출처

- CopilotKit Blog (2025) "AG-UI Protocol: Bridging Agents to Any Front End" — [copilotkit.ai](https://www.copilotkit.ai/blog/ag-ui-protocol-bridging-agents-to-any-front-end)
- AG-UI 공식 문서 "Introduction" — [docs.ag-ui.com](https://docs.ag-ui.com/introduction)
- AG-UI 공식 문서 "Events" — [docs.ag-ui.com](https://docs.ag-ui.com/concepts/events)
- AG-UI GitHub — [github.com/ag-ui-protocol/ag-ui](https://github.com/ag-ui-protocol/ag-ui)
- CopilotKit Blog "Build with Google's new A2UI Spec" — [copilotkit.ai](https://www.copilotkit.ai/blog/build-with-googles-new-a2ui-spec-agent-user-interfaces-with-a2ui-ag-ui)
- Google Developers Blog "Delight users by combining ADK Agents with AG-UI" — [developers.googleblog.com](https://developers.googleblog.com/delight-users-by-combining-adk-agents-with-fancy-frontends-using-ag-ui/)
