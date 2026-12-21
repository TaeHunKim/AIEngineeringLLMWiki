---
aliases:
  - ai/sources/kaggle_vibe_coding_day3_agent_skills
---

# Kaggle Vibe Coding Day 3: Agent Skills

## 메타데이터

- **파일명**: `Agent Skills_Day_3.pdf`
- **저자**: Tanvi Singhal, Gabriela Hernandez Larios, Debanshu Dus, Lavi Nigam, Smitha Kolan
- **발행 시점**: 2026년 5월
- **분량**: 62쪽
- **자료 유형**: 백서
- **관련 분야**: AI Engineering, Agentic Software Engineering
- **주제**: [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills]](SKILL.md 패키지)의 구조, 작성·평가 방법, 프로덕션 거버넌스
- **출처 (URL)**: https://kaggle.com/whitepaper-agent-skills
- **확인일**: 2026-12-21

## 요약

백서는 스킬을 "전문 지식을 패키징한 재사용 단위"로 정의하고, 스킬을 만들고, 평가하고, 프로덕션에 올리는 전 과정을 다룬다. 핵심 관점은 스킬과 MCP가 경쟁하지 않고 결합한다는 것이다. MCP는 외부 시스템에 닿는 reach를 주고, 스킬은 그 작업을 어떻게 수행할지에 대한 know-how를 준다(p.11). 백서는 스킬을 "있는 지식의 번역"과 "에이전트가 방금 한 작업의 결정화" 두 경로로 만든다고 본다.

## 스킬의 구조와 Progressive Disclosure (p.6–13)

- **구조**: 스킬은 자체 디렉터리와 `SKILL.md`로 구성된다(p.7). 최소 템플릿은 `name`, 트리거 문구와 "Do NOT use for" 반례를 담은 `description`, `version`, `allowed-tools`, 그리고 When to use / When NOT to use / Workflow 본문으로 이루어진다(Appendix A, p.43–44).
- **세 단계 로딩**(p.7): (1) 메타데이터(name, description)는 항상 컨텍스트에 있고, (2) `SKILL.md` 본문은 스킬이 트리거될 때만 로드되며, (3) 번들 리소스는 필요할 때만 읽힌다. 스크립트는 컨텍스트를 채우지 않고 실행될 수 있다.
- **작성 경로**(p.8–9): Path A는 이미 아는 지식을 번역하는 것이고, Path B는 에이전트가 성공한 작업을 결정화하는 것이다. Path B는 스킬을 만들거나 개선하는 메타 스킬 영역으로 이어진다.
- **MCP, AGENTS.md와의 차이**(p.11): MCP는 연결(reach), 스킬은 노하우(know-how)다. AGENTS.md는 프로젝트에 항상 로드되는 반면 스킬은 필요할 때 로드된다.

## 스킬 평가 (p.15–25)

- **평가 툴킷**(p.17): 다섯 패턴을 쓴다. Eval-as-Unit-Test(CI에서 매 변경마다 실행), Golden Dataset(버전 관리되는 대표 입출력 쌍, 백서는 30개 예시를 권장), LLM-as-Judge(위치 편향을 없애려 순서를 바꿔 두 번 채점), Adversarial/Red-team 프로빙(부정 경계 사례), Canary/Shadow 배포.
- **트리거가 첫 관문**(p.18): 발동되지 않는 스킬은 도움이 안 되고, 너무 넓게 발동되는 스킬은 무관한 컨텍스트를 주입한다. 백서는 한 프로덕션 분석에서 발동이 기대된 스킬의 56%가 호출되지 않았다고 인용한다.
- **출력과 도구 궤적 분리**(p.19): 최종 출력(what the agent says)과 도구 궤적(what the agent does)을 따로 테스트한다. 스킬 본문을 쓰기 전에 (입력, 기대 도구, 기대 출력) JSON 케이스 세 개를 먼저 쓰는 Evaluation-Driven Development를 권한다.
- **System vs. Skill**(p.21): 호스트 에이전트와 스킬을 함께 평가하면 실패가 라우팅, 지시문 품질, 실행 중 어디서 왔는지 분리하기 어렵다. 백서는 단일 스킬 서브에이전트 패턴(Agent + 1 Skill 대 Base Agent)으로 먼저 보정하라고 권한다.
- **토큰 예산**(p.22): 프로덕션 에이전트는 스킬 5–15개를 동시에 로드한다. 단독으로 잘 작동하던 5,000토큰 이상의 본문도 함께 로드되면 context rot을 일으킬 수 있다.
- **Eval coverage의 4가지 조건**(p.24–25): Trigger failure(긍정·부정 사례), Execution failure(입력 범위 전반의 정답), Regression(기존 라이브러리 성능 하락 없음), Token budget failure(무관한 턴 성능 저하 방지). 한 조건이라도 실패하면 스킬은 draft 단계에 머문다.

## 권한 사다리: read / draft / act (Table 6)

백서는 스킬이 할 수 있는 일을 세 등급으로 나눈다. **Read-Only**는 조회와 요약만 하며 도메인 팀 검토를 받는다. **Draft-Only**는 사람이 검토할 초안만 만들고 발송이나 커밋은 할 수 없다. **Action-Allowed**는 실제 시스템에 되돌리기 어려운 작업을 수행하며, 도메인 팀, 보안·컴플라이언스, 임원 승인이 필요하다. 메타 스킬이 만든 스킬도 신뢰도와 무관하게 draft 등급에서 시작한다(p.37).

## 프로토타입에서 프로덕션으로 (p.25–31)

백서는 프로덕션 에이전트의 가장 흔한 실패가 환각이 아니라 **context overflow**라고 본다. 모델이 효과적으로 쓸 수 있는 양보다 많은 컨텍스트를 받아, 운영자가 눈치채기 전에 조용히 품질이 떨어지는 현상이다(p.28). 이 주장을 Lost in the Middle(TACL 2024)과 Context Rot(Chroma Research, 2025) 연구로 뒷받침한다. 그래서 백서는 스킬을 개선의 단위로 삼는다(p.28–31).

## 메타 스킬과 자기 개선 (p.32–35)

메타 스킬은 다른 스킬을 작성, 평가, 개선하는 스킬이다. 백서는 이를 네 범주로 나누고(p.32–35), 자기 개선 루프에는 사람이 처음 몇 번의 편집 diff를 직접 검토하라고 권한다(p.37). 자동 개선이 한계에 부딪히는 지점도 함께 서술한다(p.34).

## 구성과 패키징 (p.36–39)

- **Execution Routing**(p.36): 상태를 프롬프트 기록에 쌓지 않고, 구조화된 스키마 참조를 주고받는 방향성 비순환 그래프(DAG) 오케스트레이션을 쓴다.
- **Environment Packaging: Capability Profiles**(p.37): 실행 환경에 맞춰 스킬 묶음을 패키징한다.
- **Canonical Skill Taxonomy**(p.37), **Context Debt와 Shifting Intelligence Left**(p.38): 스킬 분류 체계와 컨텍스트 부채를 다룬다.

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] · [[ko/AI/Engineering/Context_Engineering/Context_Engineering|Context Engineering]] · [[ko/AI/Engineering/Context_Engineering/Lost_in_the_Middle|Lost in the Middle]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval-Driven Development]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]] · [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions and Hooks]]
