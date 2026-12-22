---
order: 8
aliases:
  - ai/engineering/agent_engineering/agent_applications/security_agents
---

# Security Agents (보안 에이전트 — 자율 취약점 발견과 방어)

## 개요

**Security Agent**는 코드·바이너리·실행 중인 서비스를 분석해 취약점을 찾고, 재현하고, 패치하거나, 반대로 악용하는 에이전트다. 소프트웨어 보안은 코딩 에이전트와 같은 이유로 에이전트화가 빠르다 — **크래시, sanitizer 경고, 익스플로잇 성공 여부라는 객관적 verifier**가 있기 때문이다. 2025년 DARPA AIxCC와 Google Big Sleep이 방어 측 가능성을 보였고, 2026년 11월에는 공격자가 LLM 프레임워크로 취약점 발견부터 악용까지를 사람 없이 자동화한 사례가 처음으로 공개 보고되었다.

[[ko/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red_Teaming]]이 **LLM 시스템 자체**를 공격해 약점을 찾는 활동이고, [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]]가 에이전트를 **공격 대상**으로 보고 방어하는 문서라면, 이 문서는 에이전트를 **보안 작업의 수행 주체**로 다룬다.

## 방어 측: 자율 취약점 발견·패치

### DARPA AI Cyber Challenge (AIxCC)

2025-08-08 발표된 결선 결과는 "Cyber Reasoning System(CRS)"이 오픈소스 코드에서 취약점을 찾고 패치까지 자동으로 생성할 수 있음을 보였다 [1].

| 항목                | 결과                                                                                         |
| ------------------- | -------------------------------------------------------------------------------------------- |
| 합성 취약점         | 63개 중 54개 발견(86%), 43개 패치                                                            |
| 실제(비합성) 취약점 | 18개 발견, 11개 패치                                                                         |
| 평균 비용·시간      | 태스크당 약 $152, 패치 평균 45분                                                             |
| 순위                | Team Atlanta(Georgia Tech·Samsung Research·KAIST·POSTECH) 1위, Trail of Bits 2위, Theori 3위 |

7개 결선 CRS는 OSI 승인 라이선스로 공개하기로 했다. 대부분 **퍼저 + LLM** 하이브리드 구조로, 퍼저가 크래시를 찾고 LLM이 하네스 작성·원인 분석·패치 생성을 맡는다.

### Big Sleep과 Codex Security

- **Big Sleep** (Google DeepMind + Project Zero): 최근 커밋의 **variant analysis**로 SQLite의 stack buffer underflow를 찾았고, 같은 버그는 150 CPU-hour 퍼징에서도 발견되지 않았다 [2]. 2025-07에는 위협 인텔리전스와 결합해 공격자만 알던 SQLite 취약점(CVE-2025-6965)을 먼저 찾아 실제 악용 시도를 차단했다고 밝혔다 [3].
- **Aardvark → Codex Security** (OpenAI): 2025-10-30 private beta로 발표된 보안 연구 에이전트로, 위협 모델 수립 → 커밋 스캔 → **sandbox에서 재현 검증** → 패치 생성(사람 검토) 파이프라인을 따른다. 2026-03-06 Codex Security로 이름을 바꿔 Codex에 통합되었다 [4].

### 공통 구조

```
위협 모델 / 공격 표면 파악
      ↓
후보 탐지  ── 정적 분석·variant analysis·퍼징 하네스 생성
      ↓
재현 검증  ── sandbox에서 PoC 실행, sanitizer/크래시로 판정   ← 오탐 제거의 핵심
      ↓
패치 생성  ── 회귀 테스트 + 재현 PoC 재실행으로 검증
      ↓
사람 검토  ── 병합·공개 결정
```

**재현 검증 단계**가 없으면 LLM의 그럴듯한 취약점 보고가 유지보수자의 triage 부담만 늘린다. 실행 가능한 증거로 판정한다는 점에서 [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding_Agents]]의 Plan→Edit→Verify 루프와 같은 원리다.

## 공격 측 현실: 2026-11 GTIG 보고

Google Threat Intelligence Group(GTIG)은 2026-11-17 보고서에서, 위협 행위자가 LLM 프레임워크로 취약점 발견과 악용을 **사람 개입 없이 완전 자동화**한 것을 처음으로 식별했다고 밝혔다 [5].

- 노출된 스테이징 서버에서 `exploit_agent`라는 멀티에이전트 프레임워크가 발견되었다. 인기 웹 애플리케이션의 **패치 공개 전후 코드를 지속적으로 차분 분석(differential analysis)** 해 익스플로잇을 작성하고 실행했다.
- 보고서는 이 밖에도 공격에 쓰인 에이전트형 프레임워크(ARTEX, CAIRN, CyberStrikeAI, PentAGI, HexStrike AI)를 열거했다.
- 성공률이나 행위자 귀속은 공개하지 않았다.

Cloud Security Alliance는 이를 "patch-to-exploit 파이프라인"으로 정리하며 패치 적용 시간 단축을 권고했다 [6]. 같은 기관의 2026-04 백서는 AI 자율 취약점 발견을 **미래 위험이 아닌 현재 능력**으로 취급하라고 하고, 능동 악용 또는 공개 PoC가 있는 인터넷 노출 시스템은 24~48시간, 고위험이지만 악용 미확인은 7일(최대 14일) 내 패치를 권고한다 [7].

### 방어자에게 의미하는 것

| 변화                             | 대응                                                            |
| -------------------------------- | --------------------------------------------------------------- |
| 패치 공개 → 익스플로잇 간격 축소 | 패치 SLA 단축, 긴급 변경 절차 사전 검증                         |
| 대량·병렬 탐색                   | SBOM으로 영향 범위를 즉시 파악, 노출 표면 축소                  |
| 공격 측도 같은 도구 사용         | 방어 측도 AI 보조 코드 리뷰·variant analysis를 SDLC에 상시 편입 |

## 듀얼유즈 거버넌스

공격 능력과 방어 능력은 같은 기술이다. arXiv 2602.02595는 AI 에이전트 기반 공격이 불가피하므로 방어자가 공격 보안 지능을 갖춰야 한다고 주장하며, 세 가지 조치를 제안한다 [8].

1. 공격 전 생애주기를 다루는 벤치마크
2. 워크플로 기반에서 **학습된 에이전트**로 전환해 실제 취약점을 대규모로 발견
3. 공격 에이전트를 **감사된 cyber range로 제한**, 능력 단계별 단계적 공개, 발견 결과를 **방어 전용 에이전트로 distill**

## 운영 원칙

- **스코프 명시**: 대상 자산·허용 기법을 기계가 읽을 수 있는 형태로 정의하고, 스코프 밖 요청은 도구 계층에서 거부한다.
- **격리된 실행**: PoC·퍼징은 egress가 막힌 sandbox에서만 실행한다(→ [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]]).
- **사람 승인**: 운영 시스템에 대한 실제 익스플로잇 실행, 외부 공개, 패치 병합은 HITL 게이트를 둔다.
- **분석 대상은 비신뢰 입력**: 저장소 내용·바이너리 문자열·웹 응답에 에이전트를 조작하는 지시가 숨어 있을 수 있다(→ [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]]).
- **책임 있는 공개**: 발견된 취약점은 공개 정책과 유지보수자 triage 용량을 고려해 검증된 것만 보고한다.
- **규제**: 고위험 활용과 범용 모델의 사이버 능력 평가 요구는 [[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance|AI_Governance_and_Compliance]] 참고.

## 관련 개념

[[ko/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red_Teaming]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]] · [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding_Agents]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous_Systems]] · [[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance|AI_Governance_and_Compliance]]

## 출처

- **[1]** DARPA (2025-08-08) "AI Cyber Challenge marks pivotal inflection point for cyber defense" — [darpa.mil](https://www.darpa.mil/news/2025/aixcc-results)
- **[2]** Google Project Zero (2024-11-01) "From Naptime to Big Sleep" — [projectzero.google](https://projectzero.google/2024/10/from-naptime-to-big-sleep.html)
- **[3]** Google (2025-07-15) "A summer of security: empowering cyber defenders with AI" — [blog.google](https://blog.google/technology/safety-security/cybersecurity-updates-summer-2025/)
- **[4]** OpenAI (2025-10-30, 2026-03-06 갱신) "Introducing Aardvark" — [openai.com](https://openai.com/index/introducing-aardvark/)
- **[5]** Google Threat Intelligence Group (2026-11-17) "GTIG AI Threat Tracker: Agentic Threat Activity Crosses a Significant Threshold" — [cloud.google.com](https://cloud.google.com/blog/topics/threat-intelligence/agentic-threat-activity-crosses-a-significant-threshold)
- **[6]** Cloud Security Alliance (2026-11-19) "exploit_agent: Autonomous Patch-to-Exploit Pipelines Arrive" — [labs.cloudsecurityalliance.org](https://labs.cloudsecurityalliance.org/research/csa-research-note-gtig-autonomous-exploit-pipelines-20261119/)
- **[7]** Cloud Security Alliance (2026-04-12) "When the Model Becomes the Red Team" — [labs.cloudsecurityalliance.org](https://labs.cloudsecurityalliance.org/research/csa-whitepaper-ai-autonomous-vuln-discovery-threat-model-202/)
- **[8]** Zhuo et al. (2026) "To Defend Against Cyber Attacks, We Must Teach AI Agents to Hack" — [arXiv:2602.02595](https://arxiv.org/abs/2602.02595)
