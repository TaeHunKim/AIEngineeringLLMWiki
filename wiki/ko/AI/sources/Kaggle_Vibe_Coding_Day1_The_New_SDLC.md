---
aliases:
  - ai/sources/kaggle_vibe_coding_day1_the_new_sdlc
---

# Kaggle Vibe Coding Day 1: The New SDLC with Vibe Coding

## 메타데이터

- **파일명**: `Day_1_v3.pdf`
- **저자**: Addy Osmani, Shubham Saboo, Sokratis Kartakis — 기여자 Elia Secchi, Julia Wiesinger, Anant Nawalgaria
- **발행 시점**: 2026년 5월
- **분량**: 51쪽
- **자료 유형**: 백서
- **관련 분야**: AI Engineering, Agentic Software Engineering
- **주제**: 바이브 코딩(vibe coding)에서 [[ko/AI/Engineering/Agent_Engineering/Agent_Engineering|Agentic Engineering]]으로 이어지는 스펙트럼과, 그에 맞춰 재편되는 SDLC — Factory Model, Harness, Conductor/Orchestrator, 경제성
- **출처 (URL)**: https://kaggle.com/whitepaper-the-new-SDLC-with-vibe-coding
- **확인일**: 2026-12-21

## 요약

이 백서는 개발자의 핵심 활동이 "코드 작성"에서 "의도(intent)를 표현하고, 그 의도를 동작하는 소프트웨어로 번역하는 시스템을 설계하는 일"로 옮겨 간다고 주장한다. 결론의 한 문장이 전체 논지를 압축한다: **"Structure scales, vibes don't."** 탐색이나 개인 프로젝트에서는 바이브 코딩이 유효하지만, 조직이 의존하는 소프트웨어에는 명세·테스트·가드레일·사람의 아키텍처 감독이 필수다(p.47).

## 바이브 코딩과 에이전틱 엔지니어링의 스펙트럼 (p.12)

백서는 두 방식을 이분법이 아니라 양 끝점으로 본다. 차이를 가르는 것은 AI 사용 여부가 아니라 출력을 둘러싼 **구조, 검증, 사람의 판단이 얼마나 두꺼운가**다. 명세 방식, 검증 방식, 코드베이스 이해도, 에러 처리, 적용 범위, 위험 프로파일의 여섯 차원으로 비교하며, 대표적인 세 지점은 다음과 같다.

| 차원      | Vibe Coding                      | Structured AI-Assisted | Agentic Engineering                       |
| --------- | -------------------------------- | ---------------------- | ----------------------------------------- |
| 명세      | 자연어 프롬프트                  | 상세 프롬프트 + 예시   | 형식화된 명세, 아키텍처 문서, 메모리 파일 |
| 검증      | 수동 확인("작동하는 것 같은가?") | 선택적 테스트          | 자동 테스트 스위트, CI/CD 게이트          |
| 적용 범위 | 프로토타입, 스크립트, 해커톤     | 기능 단위              | 프로덕션 팀 규모                          |

## 컨텍스트 엔지니어링 (p.15)

백서는 에이전트에게 주는 컨텍스트를 여섯 유형으로 나눈다: Instructions, Knowledge, Memory, Examples, Tools, Guardrails. 각 유형을 미리 주는 정적 컨텍스트와 필요할 때 검색하는 동적 컨텍스트 중 어디에 둘지 고르는 것이 핵심 기술이라고 본다. 이 관점은 [[ko/AI/Engineering/Context_Engineering/Context_Engineering|Context Engineering]] 문서의 틀과 맞닿아 있다.

## 새 SDLC와 Factory Model (p.19–26)

요구 정의, 설계, 구현, 테스트, 리뷰·배포, 유지보수의 각 단계가 AI로 어떻게 바뀌는지 단계별로 정리한다(p.21–24). 이를 묶는 개념이 **Factory Model**(p.24)이다. 개발자의 주된 산출물은 코드가 아니라 **코드를 만드는 시스템**이다. 이 시스템은 명세와 컨텍스트, 명세를 구현으로 바꾸는 에이전트, 테스트와 품질 게이트, 실패를 에이전트에게 되돌리는 피드백 루프, 안전 범위를 정하는 가드레일로 구성된다. 공장장이 부품을 손으로 조립하지 않듯, 개발자는 성공 기준을 주고 에이전트가 반복하게 한다.

## Harness Engineering (p.26–30)

백서는 모델을 둘러싼 실행 환경 전체를 Harness라 부른다. 구성 요소는 여섯 가지다(p.28).

1. **Instructions와 Rule Files**: AGENTS.md, CLAUDE.md, GEMINI.md, 스킬 파일, 서브에이전트 프롬프트
2. **Tools**: 함수, MCP 서버, API와 그 사용 시점을 설명하는 산문
3. **Sandboxes와 실행 환경**: 코드가 실제로 돌아가는 곳과 접근할 수 없는 대상
4. **Orchestration Logic**: 서브에이전트 생성, 모델 라우팅, 전문 에이전트 간 핸드오프
5. **Guardrails 또는 Hooks**: 도구 호출 전, 파일 편집 후, 커밋 전에 실행되는 결정론적 코드
6. **Observability**: 로그, 트레이스, 평가, 비용과 지연 측정

백서는 이 표면적이 "모델 제공자가 아니라 팀의 표면적"이라고 강조한다. SDLC 단계별로는 요구·계획·아키텍처 단계가 Harness 설정, 구현이 Harness 실행, 테스트·QA가 피드백 루프, 리뷰·배포·유지보수가 Harness 관찰에 해당한다(p.29–30). 관련 구현 개념은 [[ko/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]], [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions and Hooks]], [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent Sandboxes]]를 참고한다.

## 개발자의 역할: Conductor와 Orchestrator (p.31–34)

- **Conductor 모드**(p.32): 개발자가 IDE에서 AI 페어 프로그래머와 실시간으로 작업하며 모든 변경을 직접 지휘한다. 복잡한 로직, 디버깅, 낯선 코드베이스에 적합하다. 다만 개발자가 모든 키 입력을 지시하면 처리량 향상이 제한된다.
- **Orchestrator 모드**(p.33): 목표를 정의해 에이전트에게 할당하고 결과를 검토한다. 에이전트는 백그라운드에서 병렬로 일한다. 버그 수정, 확립된 패턴의 기능 구현, 마이그레이션, 테스트 생성에 적합하다. 필요한 역량은 명세(specification), 분해(decomposition), 평가(evaluation)다.

**80% 문제**(p.34)도 다룬다. 에이전트는 기능 코드의 약 80%를 빠르게 만들지만, 나머지 20%인 엣지 케이스, 에러 처리, 통합 지점, 미묘한 정확성 요건은 현재 모델이 종종 갖지 못한 깊은 맥락 지식을 요구한다. AI 오류도 문법 실수에서 비즈니스 로직에 대한 잘못된 가정, 명확화 요청 누락 같은 개념적 실패로 이동했고, 코드가 "맞아 보이기" 때문에 탐지가 더 어렵다. 백서는 AI에는 빠른 구현을 맡기고, 사람은 모호한 요구사항과 아키텍처 절충, 정확성 검증에 집중하라고 권한다.

## 경제성 (p.39–42)

백서는 속도보다 **TCO(Total Cost of Ownership)** 관점을 택한다. 구축 투자인 CapEx와 운영·수정·유지보수 비용인 OpEx로 나누며, AI 시대에는 OpEx가 토큰 경제에 의해 크게 좌우된다고 본다.

- **바이브 코딩**: CapEx는 낮고 OpEx가 높다("Hidden Debt"). 매 상호작용의 토큰 소비가 누적되어 운영 비용을 키운다.
- **에이전틱 엔지니어링**: CapEx(설계, 명세, 테스트 구축)가 높고 OpEx가 낮다.
- **컨텍스트 엔지니어링**은 비용을 좌우하는 재무적 레버로 제시되며(p.41), 동적 컨텍스트와 스킬로 확장성을 높이고(p.42), 작업 난이도에 맞춘 모델 라우팅으로 비용을 낮출 수 있다(p.42).

이 절은 구체적 단가나 수치를 제시하지 않으므로, 비교는 정성적 구조로만 이해한다.

## 도입 가이드와 결론 (p.43–47)

백서는 개인 개발자, 엔지니어링 리더, 조직 단위로 시작점을 나눠 제시한다(p.43–45). 결론에서는 ambient, workflow, autonomous 세 분류의 에이전트, Factory Model, Conductor에서 Orchestrator로의 역할 이동을 "변하지 않을 mental model"로 정리한다(p.47).

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Engineering|Agent Engineering]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]] · [[ko/AI/Engineering/Context_Engineering/Context_Engineering|Context Engineering]] · [[ko/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval-Driven Development]] · [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Cost_Engineering|Cost Engineering]] · [[ko/AI/Engineering/Loop_Engineering/Loop_Engineering|Loop Engineering]]
