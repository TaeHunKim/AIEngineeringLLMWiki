---
aliases:
  - ai/sources/kaggle_vibe_coding_day2_agent_tools_and_interoperability
---

# Kaggle Vibe Coding Day 2: Agent Tools & Interoperability

## 메타데이터

- **파일명**: `Agent Tools & Interoperability_Day_2.pdf`
- **저자**: Kanchana Patlolla, Łukasz Olejniczak, Pier Paolo Ippolito — 기여자 Alan Blount, Mike Smith, Anant Nawalgaria, Lukas Geiger
- **발행 시점**: 2026년 5월
- **분량**: 49쪽
- **자료 유형**: 백서
- **관련 분야**: AI Engineering, Agentic Software Engineering
- **주제**: 바이브 코더 관점에서 [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] 서버를 소비하는 방법과, 그 위에 놓이는 [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|A2A]]·[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI]]·AP2·UCP 상호운용성 계층
- **출처 (URL)**: https://kaggle.com/whitepaper-agent-tools-and-interoperability
- **확인일**: 2026-12-21

## 요약

Day 1의 Factory Model을 이어받아, 에이전트가 도구, 다른 에이전트, 사용자 UI, 결제와 연결되는 표준 계층을 다룬다. 핵심 주장은 벤더별 맞춤 통합 코드를 줄이고 표준 프로토콜을 쓰면 기술 부채가 줄어, 개발자가 배관 작업 대신 비즈니스 로직의 오케스트레이션에 집중할 수 있다는 것이다(p.47). 백서는 이 계층을 MCP(도구), A2A(에이전트 간), A2UI(에이전트가 만든 UI), AP2와 UCP(커머스)로 나눈다.

## MCP 소비자 관점 (p.10–16)

- **Discovery, Configuration, Connection**(p.11–12): 바이브 코더가 MCP 서버를 찾고, 설정하고, 연결하는 세 단계다.
- **NxM 문제**(p.13): N개의 모델과 M개의 도구를 잇는 맞춤 통합은 N×M개의 지점을 유지해야 한다. 백서의 예로 모델 5개와 도구 10개는 통합 지점 50개를 뜻한다. MCP는 공통 프로토콜 하나로 이 조합을 줄인다.
- **디버깅**(p.15): 에이전트가 파라미터를 환각하거나 잘못된 도구를 부르면 시스템 프롬프트를 고치기 전에 전송 계층을 직접 점검하라고 권한다. 도구로는 JSON-RPC 2.0 패킷과 도구 스키마를 보는 MCP Inspector, SSE 스트림과 지연을 보는 Chrome DevTools를 든다.
- **Best practices**(p.15–16): 공개 서버는 연결 전에 코드를 감사하고, 도구는 필요할 때만 레지스트리에서 불러와 작업이 끝나면 컨텍스트에서 뺀다(주의 분산 방지). 가능하면 내부 API Gateway와 레지스트리를 쓴다.

## A2A: 에이전트 간 상호운용 (p.17–31)

- **구조적 문제**(p.23–24): 에이전트의 도메인은 제한이 없는 unbounded domain이다. 이를 일반 도구 래퍼에 넣으면 오케스트레이터에 "GOTO"를 넣는 것과 같다. 협업 에이전트가 정보를 더 요청하며 멈추면 호출자의 제어 흐름이 깨지기 때문이다. A2A는 하위 에이전트가 실행을 멈추고, 오케스트레이터와 협상한 뒤, 대화 상태를 잃지 않고 재개할 수 있게 한다고 설명한다.
- **Agent Card**(p.25): 에이전트의 기계 판독 가능한 신원으로, 기능(capabilities), 보안과 컴플라이언스 정책, 상호작용 스키마를 담는다. 공개 마켓플레이스와 사설 엔터프라이즈 레지스트리가 이를 등록해 발견 가능한 서비스로 만든다(p.25).
- **구현**(p.26–27): A2A 에이전트를 노출하는 방법과 원격 A2A 에이전트에 연결하는 방법을 다룬다.
- **확장 레이어**(p.28–31): A2A를 UI와 커머스의 기반으로 보고, A2A 에이전트의 수익화 방식을 짚는다.

## A2UI: 에이전트가 만드는 UI (p.32–42)

Generative UI는 LLM이 런타임에 사용자 의도와 맥락에 맞춰 인터페이스를 만드는 것이다. 임의의 UI 코드를 실행하면 코드 주입, XSS, 원치 않는 부작용이 생기므로, A2UI는 선언적 구조와 허용된 컴포넌트 카탈로그(Basic Catalog 또는 자체 카탈로그)로 이를 제한한다(p.32–34).

백서는 A2UI를 만드는 두 패턴을 비교한다(p.35–37).

1. **LLM이 직접 출력**: 레이아웃을 모델이 정하고 사용자 의도에 따라 바꾼다. 백서는 공식 `a2ui-agent-sdk`를 이 패턴의 구현 도구로 든다.
2. **도구가 고정 구조를 반환**: 도구 한 번 호출로 정해진 A2UI를 돌려준다. UI 생성에 토큰을 쓰지 않고 출력이 예측 가능하다. 레이아웃이 입력만으로 결정될 때 적합하다.

이후 Interactive artifacts와 Canvas(p.38–39), 모범 사례(p.40), LLM 생성과 고정 구조를 섞는 하이브리드 출력(p.42)을 다룬다.

## 커머스: AP2와 UCP (p.43–46)

읽기 작업(MCP, A2A, A2UI)을 넘어 에이전트는 실제 금융 영향이 있는 **행동**을 수행하게 된다. 백서는 이를 위해 커머스 프로토콜과 견고한 운영 하네스가 필요하다고 본다(p.43).

- **UCP(Universal Commerce Protocol)**: 판매자가 메뉴, 옵션, 영업시간을 표준 형식으로 공개하고, 에이전트가 이를 읽어 주문을 수행하는 쪽이다(p.45).
- **AP2(Agent Payments Protocol)**: 결제 권한을 엄격한 규칙 안에서 위임하는 쪽이다(p.46).

백서는 두 프로토콜을 음식 배달 비유로 설명한다. 이 문서는 비유 자체보다 "카탈로그·주문 표준"과 "결제 위임"으로 역할이 나뉜다는 구조만 취한다.

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|A2A]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic Commerce]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi-Agent Coordination]] · [[ko/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool Use & Function Calling]] · [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions and Hooks]]
