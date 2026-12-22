---
order: 4
aliases:
  - ai/engineering/agent_engineering/agent_techniques/agent_skills_and_protocols/a2ui
---

# A2UI (Agent-to-UI Protocol)

## 개요

**A2UI**는 에이전트가 대화 중 동적으로 UI 컴포넌트(폼, 차트, 버튼, 카드 등)를 생성·스트리밍하는 선언적 프로토콜이다. Google이 오픈 프로젝트로 공개했으며, 텍스트 블록만 반환하던 챗봇의 한계를 넘어 에이전트가 상황에 맞는 인터랙티브 UI를 즉석에서 구성하게 한다. 동일한 페이로드를 Web·모바일·데스크톱 렌더러가 각 플랫폼 네이티브 컴포넌트로 그린다.

## 작동 방식

A2UI는 **JSONL 기반 선언적 프로토콜**이다. 에이전트는 마크다운 텍스트 대신 UI 컴포넌트를 나타내는 JSON 객체를 스트리밍하고, 클라이언트는 이를 받아 점진적으로 렌더링한다.

```json
[
  {
    "id": "header-1",
    "type": "Heading",
    "props": { "level": 2, "text": "삼성전자 (005930) 분석" }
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
      "title": "최근 6개월 주가"
    }
  },
  {
    "id": "action-1",
    "type": "Button",
    "props": { "label": "포트폴리오에 추가", "action": "add_to_portfolio" }
  }
]
```

컴포넌트를 `id`로 식별하므로 이후 메시지로 특정 컴포넌트만 갱신할 수 있고, 사용자의 버튼 클릭·폼 입력은 `action` 이벤트로 에이전트에 되돌아온다.

## 보안 모델

A2UI는 **선언적 데이터 포맷**이지 실행 가능한 코드가 아니다. 클라이언트 앱은 "카탈로그"(사전 승인된 컴포넌트 목록)를 유지하고, 에이전트는 이 카탈로그 내 컴포넌트만 요청할 수 있다.

```
에이전트 → A2UI JSON → [클라이언트 카탈로그 검증] → 렌더링

카탈로그에 없는 타입 요청 → 클라이언트가 거부
에이전트의 DOM 조작·코드 실행 불가 → XSS 등 공격 차단
```

LLM이 HTML/JS를 직접 생성해 iframe에 넣는 방식과 비교하면 표현력은 카탈로그로 제한되지만, 렌더링 결과가 앱의 디자인 시스템을 따르고 주입 공격 면적이 작다.

## AG-UI · MCP Apps와의 경계

|                                                                                                   | 다루는 것                                                            | 적합한 상황                            |
| ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------- |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/AG_UI\|AG-UI]]  | 에이전트-클라이언트 간 이벤트 스트림(텍스트·도구 호출·상태) **전송** | 에이전트와 사용자의 양방향 실시간 협업 |
| A2UI                                                                                              | 화면에 무엇을 그릴지의 **선언적 UI 페이로드**                        | 상황별 맞춤 인터랙티브 인터페이스 생성 |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP\|MCP Apps]] | MCP 서버가 제공하는 UI 리소스를 호스트가 렌더링                      | 도구 제공자가 자신의 UI를 함께 배포    |

AG-UI와 A2UI는 층위가 달라 함께 쓰인다 — AG-UI 이벤트 스트림 위에 A2UI 페이로드를 실어 보내는 구성이 가능하다. 반대로 [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents|Computer Use]]는 에이전트가 기존 UI를 **조작**하는 것이고, A2UI는 에이전트가 UI를 **생성**하는 것이다.

## AI Engineering에서의 역할

생성형 UI는 에이전트 응답의 "출력 형식" 문제를 텍스트 밖으로 확장한다. [[ko/AI/Engineering/Prompt_Engineering/Structured_Output|Structured_Output]]이 JSON Schema로 출력 구조를 강제하듯, A2UI는 카탈로그로 UI 구조를 강제한다. 따라서 구현 시 핵심 엔지니어링 과제도 동일하다 — 스키마(카탈로그) 설계, 유효성 검증, 렌더링 실패 시 텍스트 fallback.

### Decision Model로 UI 구성 선택하기

개발자가 template·선택적 component·data slot을 미리 정의하면, [[ko/AI/Engineering/Model_Engineering/Model_Types/Decision_Models|Decision Model]]이 UI 필요 여부와 template, component 및 slot binding을 정해진 질문에 대한 선택과 확률로 판정할 수 있다. 필요한 경우 생성형 LLM은 화면에 들어갈 콘텐츠를 작성한다. Google의 실험적 Python SDK 확장은 이 결과를 표준 A2UI 메시지로 변환하므로 renderer에 Decision Model이나 새로운 프로토콜이 필요하지 않다.

예를 들어 Typeahead 데모는 사용자가 회의 요청을 입력하는 동안 회의 template을 고르고 참석자·날짜·시간을 slot에 채운다. 필요한 값이 입력에 있고 비생성 extractor를 사용하는 설정에서는 생성형 LLM 호출을 생략할 수 있다. 반면 `DecisionFormat`의 일반적인 흐름은 LLM이 작성한 콘텐츠를 template에 결합한다.

이 방식은 폼·카드처럼 미리 등록한 화면이 요청을 충분히 포괄할 때 유용하다. 일치하는 template이 없거나 판정이 불확실하면 구성에 따라 A2UI Express 또는 텍스트로 fallback할 수 있다. 후보를 제한해도 선택이나 binding의 정확성이 보장되는 것은 아니므로 실제 요청으로 평가하고 threshold를 조정해야 한다. 독립적인 Midori 프로토타입도 `gemini-decision-1`로 화면 유형과 선택적 control을 고른 뒤 A2UI 메시지를 조립한다.

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent_Skills_and_Protocols]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/AG_UI|AG_UI]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] · [[ko/AI/Engineering/Prompt_Engineering/Structured_Output|Structured_Output]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents|Computer_Use_Agents]]

## 출처

- [[ko/AI/sources/Google_Using_Decision_Models_with_A2UI|Using Decision Models with A2UI 자료 요약]]
- Google Developers Blog "Using decision models with A2UI" — [developers.googleblog.com](https://developers.googleblog.com/using-decision-models-with-a2ui/)
- Google Developers Blog "Introducing A2UI: An open project for agent-driven interfaces" — [developers.googleblog.com](https://developers.googleblog.com/introducing-a2ui-an-open-project-for-agent-driven-interfaces/)
- Google Developers Blog "A2UI v0.9: The New Standard for Portable, Framework-Agnostic Generative UI" — [developers.googleblog.com](https://developers.googleblog.com/a2ui-v0-9-generative-ui/)
- AG2 Docs "A2UIAgent: Rich UI from Your AG2 Agents" — [docs.ag2.ai](https://docs.ag2.ai/latest/docs/blog/2026/03/20/AG2-A2UI/)
- A2UI GitHub — [github.com/google/A2UI](https://github.com/google/A2UI)
