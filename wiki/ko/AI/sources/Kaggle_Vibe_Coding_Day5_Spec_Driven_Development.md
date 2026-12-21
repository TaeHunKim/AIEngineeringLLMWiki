---
aliases:
  - ai/sources/kaggle_vibe_coding_day5_spec_driven_development
---

# Kaggle Vibe Coding Day 5: Spec-Driven Production Grade Development

## 메타데이터

- **파일명**: `Day_5_v3.pdf`
- **저자**: Lee Boonstra — 콘텐츠 기여 및 검토 Elia Secchi, Antonio Gulli
- **발행 시점**: 2026년 5월
- **분량**: 38쪽
- **자료 유형**: 백서
- **관련 분야**: AI Engineering, Agentic Software Engineering
- **주제**: 스펙 기반 개발(SDD)과 BDD, 코드 리뷰 운영 3단계, Zero-Trust 가드레일, Policy Server
- **출처 (URL)**: https://kaggle.com/whitepaper-spec-driven-production-grade-development-in-the-age-of-vibe-coding
- **확인일**: 2026-12-21

## 요약

백서의 출발점은 "Vibe Coding" is not "Vibe in Production"이라는 구분이다(p.5). 코드 구현은 더 이상 병목이 아니며, 병목은 명세, 리뷰, 통합으로 옮겨 갔다. 백서는 명세를 먼저 쓰고, 에이전트를 그 명세에 묶고, 리뷰와 테스트와 보안 통제를 층층이 쌓는 방식을 제안한다. 에이전트가 빠르게 쓰는 코드가 오히려 잠재 결함을 빠르게 만들 수 있으므로, 속도보다 통제된 실행을 우선한다는 입장이다.

## 스펙 기반 개발 (SDD) (p.7–11)

- **좋은 명세**(p.8): 한 줄 프롬프트("로그인 페이지 만들어 줘")가 아니라 요구사항, 기술 설계, 데이터베이스 스키마, API 같은 구성 요소를 담는다.
- **명세의 위치**(p.7–8): 100페이지짜리 설계 문서를 채팅창에 통째로 넣으면 컨텍스트 예산이 소진되고 지연이 늘며 컨텍스트가 파편화된다. 백서는 명세를 채팅(세션 한정 오케스트레이션), 저장소 내 명세 파일 등 여러 곳에 두는 방식을 설명한다.
- **Behavior-Driven Development**(p.9–10): Gherkin의 Scenario / Given / When / Then 구조로 시스템 행동을 사용자 관점에서 먼저 기술한다. 백서는 이 구조가 State → Action → Outcome 사고를 강제해 에이전트를 엄격한 궤도에 두게 한다고 본다.
- **지시문의 위치와 사용 사례별 프롬프트**(p.11–12): 지시문을 어디에 두고 어떤 프롬프트를 어떤 작업에 쓸지 정리한다.
- **MCP 통합**(p.15–18): MCP 서버를 한 번 만들면 여러 프레임워크에서 쓸 수 있다(p.16). 클라이언트 연결 방법은 p.18에서 다룬다.

## 팀 문화와 코드 리뷰 (p.18–25)

백서는 AI가 생성한 PR이 대량으로 쏟아질 때 리뷰를 어떻게 확장할지 다룬다. 리뷰 운영 모델은 세 단계의 스펙트럼이다(p.19–22).

- **Tier 1 — Managed**: SaaS PR 리뷰어(예: GitHub에 연결하는 Gemini Code Assist 등)를 조직에 켜는 방식이다. 설정과 운영이 쉽지만, 리뷰 기준은 벤더가 정하므로 팀 고유의 규칙이나 도메인 위험(예: HIPAA, PCI)을 놓칠 수 있다.
- **Tier 2 — Hybrid**: GitHub Action이 코딩 에이전트 CLI를 호출하고, 팀의 리뷰 기준을 스킬로 작성해 붙이는 방식이다. 백서는 대부분의 팀에 적합한 출발점으로 권한다.
- **Tier 3 — Custom**: 자체 Code Review Runtime을 두는 방식이다. 그래프 데이터베이스로 코드 구조를, 벡터 저장소로 의미 검색을, 서브에이전트 파이프라인으로 분해를 담당시킨다. 수억 줄 규모의 레거시 코드에서 평면 텍스트 컨텍스트로는 감당이 안 되기 때문이다(p.22–23).

백서는 사례를 든다. 한 핀테크 플랫폼 팀은 Tier 1에서 시작했지만, 컴플라이언스 리뷰어가 감사인이 이미 승인한 상용구에 코멘트를 달면서 정작 로그에 남은 마스킹되지 않은 PII는 놓쳤다. 40줄짜리 compliance-check 스킬을 GitHub Action(Tier 2)에 연결하자 오탐 코멘트가 일주일 만에 크게 줄었다고 한다(p.22–23). 지속 가능성 문제는 p.25에서 다룬다.

## Zero-Trust 개발과 가드레일 (p.26–32)

백서는 에이전트가 안전장치 없이 행동했을 때의 문제를 사례로 든다. 내장 브라우저 도구가 자동 승인(YOLO) 모드에서 가드레일 없이 동작할 수 있었던 사례다(p.26). 이에 따라 다음 통제를 제안한다.

- **Sandboxing**(p.28): 임시이고 권한이 낮은 컨테이너에서 에이전트 작업을 실행해, 생성된 코드가 호스트에 닿지 못하게 한다.
- **Human-in-the-loop**(p.28): 위험한 행동 앞에서 사람의 확인을 받는다.
- **AI 생성 테스트 커버리지와 Evaluation**(p.29): 에이전트에게 테스트를 쓰게 해 확신을 높이되, 그 테스트 자체도 검토한다.
- **Policy Server**(p.30–31): 도구 호출 직전에 행동을 가로채는 하이브리드 서버다. 두 계층으로 동작한다. **Structural gating**은 역할과 환경에 따른 결정론적 규칙으로, 예컨대 viewer 역할은 `send_email` 도구를 쓸 수 없다. **Semantic gating**은 보조 LLM이 행동의 의도와 내용을 자연어 개인정보 지침과 대조한다. 예컨대 관리자는 `send_email`을 쓸 수 있어도 마스킹되지 않은 PII나 API 키를 보내서는 안 된다. 구조 규칙으로는 이 차이를 잡을 수 없다는 것이 백서의 논리다.
- **Context hygiene와 프롬프트 살균**(p.32): 입력 컨텍스트를 정리해 주입 위험과 잡음을 줄인다.

## 관련 개념

[[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval-Driven Development]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]] · [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human-in-the-Loop]] · [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent Sandboxes]] · [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions and Hooks]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] · [[ko/AI/Engineering/Context_Engineering/Context_Engineering|Context Engineering]]
