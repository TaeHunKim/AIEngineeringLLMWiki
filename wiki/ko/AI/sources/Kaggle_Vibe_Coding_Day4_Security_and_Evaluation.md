---
aliases:
  - ai/sources/kaggle_vibe_coding_day4_security_and_evaluation
---

# Kaggle Vibe Coding Day 4: Vibe Coding Agent Security and Evaluation

## 메타데이터

- **파일명**: `Vibe Coding Agent Security and Evaluation_Day_4.pdf`
- **저자**: Sokratis Kartakis, Aron Eidelman, Wafae Bakkali, Meltem Subasioglu — 기여자 Priya Pandey, Antonio Gulli, Reah Miyara, Sita Lakshmi Sangameswaran
- **발행 시점**: 2026년 5월
- **분량**: 41쪽
- **자료 유형**: 백서
- **관련 분야**: AI Engineering, Agentic Software Engineering
- **주제**: 바이브 코딩 에이전트의 7-Pillar 보안 아키텍처, 런타임 위협 통제, 7차원 평가 체계
- **출처 (URL)**: https://kaggle.com/whitepaper-vibe-coding-agent-security-and-evaluation
- **확인일**: 2026-12-21

## 요약

백서는 바이브 코딩으로 만든 에이전트와 코드가 전통적 소프트웨어와 세 가지 점에서 다르다고 본다. 명세가 없고, 생성된 코드가 빠르게 생성되고 폐기되며, 에이전트가 자율적으로 도구를 호출한다. 그래서 보안은 7개 기둥으로, 평가는 7개 차원으로 나눠 다룬다. 관측에 관한 핵심 문장은 "you cannot secure what you cannot see"다(p.24).

## 바이브 코딩의 특수성: Underspecification Gap (p.28)

전통적 테스트는 완전하고 경직된 명세가 먼저 있다고 가정한다. 바이브 코딩은 반대다. 사용자의 자연어 프롬프트는 본질적으로 불완전하다. "Make the dashboard load faster"는 테스트 케이스가 아니며, 모델이 잠재 지식과 판단으로 빈칸을 채운다. 백서는 이를 Underspecification Gap이라 부르고, 평가의 출발점으로 삼는다.

## 7-Pillar 보안 아키텍처 (p.9–12)

| 기둥                            | 주요 관심사                                              |
| ------------------------------- | -------------------------------------------------------- |
| 1. Infrastructure & Networking  | 상위 단계 오염, 컨테이너 탈출 등 기반 환경               |
| 2. Data                         | 컨텍스트 윈도우를 통한 민감 정보 유출, 오염된 RAG 데이터 |
| 3. Model                        | 모델 지시를 무력화하는 의미론적 공격                     |
| 4. Application & Runtime        | 에이전트의 자율 실행과 도구 사용, 샌드박스, 공급망       |
| 5. Identity & Access Management | 누가 상호작용하는지 검증, 권한 최소화                    |
| 6. Observability & Security Ops | "invisible failures", 예컨대 끝없는 추론 루프 탐지       |
| 7. Governance                   | 자율적 결정이 규제 기준을 충족하는지                     |

## 주요 위협과 통제 (p.13–25)

- **샌드박스와 공급망**(p.13–14): 짧게 살고 버려지는 ephemeral sandbox와 상태 관리, 모델이 만들어 내는 환각된 패키지(Hallucinated Packages) 대응, 외부 접근(egress) 통제와 비대화형 접근 관리를 다룬다.
- **애플리케이션 취약점과 MCP**(p.15–17): 바이브 코딩은 즉시 동작하는 기능을 안전한 설계보다 우선하므로 생성된 앱에 취약점이 많다는 점을 짚는다. IDE의 마찰과 CI/CD 강제 사이의 균형, MCP Spoofing과 맥락 기반 권한 부여도 다룬다.
- **Identity와 고위험 행동**(p.18–19): Confused Deputy 문제, 위임 identity와 에이전트 identity의 구분, Zero Ambient Authority와 JIT downscoping을 설명한다. 프로덕션 DB 수정, 금융 이체, IAM 변경 같은 고위험 행동은 단순 승인·거부 버튼으로 막을 수 없다고 본다. 승인 피로로 개발자가 이해하지 못한 코드를 무심코 승인하기 때문이다. 백서는 이를 구조화된 elicitation과 "Vibe Diff" 항목으로 다룬다(세부 정의는 원문 p.19 참조).
- **Red, Blue, Green 팀**(p.20–23): Red는 적대적 프롬프트를 주입하는 에이전트 공격자, Blue는 행동 분석으로 방어하는 에이전트, Green은 의심 코드를 격리하고 자동 리팩터링하는 에이전트다. 저장소 오염과 invisible payload도 이 장에서 다룬다. 백서는 작은 배치 크기를 강제해 세 팀의 피드백 주기를 짧게 유지하라고 권한다.
- **관측과 신뢰 감쇠**(p.24–25): "vibe trajectory"를 추적하고 콘텐츠를 스캔한다. 의도 드리프트(intent drift)와 신뢰 감쇠(trust decay)를 측정하며, 정적 SBOM이 빠르게 낡으므로 런타임 Agent Bill of Materials(AgBOM)를 모니터링하라고 제안한다. 체크포인트와 stateful circuit breaker도 포함한다.

## 평가: 7개 차원 (p.28–30)

백서는 평가 차원을 사용자가 직접 겪는 차원과 에이전트 내부 차원으로 나누고, 안전성과 책임 있는 AI는 모든 차원을 가로지르는 횡단 차원으로 본다(p.29).

| 차원                                  | 질문                                                  |
| ------------------------------------- | ----------------------------------------------------- |
| 1. Intent satisfaction                | 사용자가 말한 것이 아니라 의도한 것을 만들었는가      |
| 2. Functional correctness             | 빌드, 실행, 테스트가 통과하는가(바닥이지 천장이 아님) |
| 3. Visual & behavioural correctness   | 렌더링된 결과가 올바르게 보이고 동작하는가            |
| 4. Cost & efficiency                  | 토큰, 지연, 도구 호출 수, 교정 요청 횟수              |
| 5. Code quality & convention matching | 프로젝트의 관례와 스타일에 맞는가                     |
| 6. Trajectory quality                 | 관련 파일을 먼저 읽는 등 합리적 경로를 밟았는가       |
| 7. Self-repair behaviour              | 빌드 실패나 사용자 정정 후 회복하는가                 |

백서는 차원들이 독립적이지 않다고 본다. 궤적 품질이 좋으면 기능 정확성이 좋아지는 경향이 있고, 이는 의도 충족의 전제가 된다(p.30).

## 평가 방법 (p.31–35)

- **자동 기능 테스트**: pytest, jest, eslint, mypy를 CI에서 실행한다. 가장 싸고 빠른 신호다.
- **보안·안전 평가**: Snyk, Semgrep 같은 정적 스캐너, git-secrets, 자동화된 red-team 스위트로 거부 행동을 확인한다.
- **LLM-as-judge와 Agent-as-judge**: 규칙으로 잡기 어려운 의도 충족, 코드 스타일, 궤적 품질을 루브릭으로 채점한다.
- **브라우저 기반 테스트**: Playwright 스크립트와 스크린샷 비교로 UI 산출물을 검증한다.
- **궤적 검사**: OpenTelemetry 트레이스에서 도구 호출과 스킬 호출을 추적한다. 백서는 관측이 평가의 전제 조건이라고 본다(p.35).

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]] · [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent Sandboxes]] · [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions and Hooks]] · [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human-in-the-Loop]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt Injection Defense]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red Teaming]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability and Tracing]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Agent_as_a_Judge|Agent-as-a-Judge]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Evaluation|Evaluation]]
