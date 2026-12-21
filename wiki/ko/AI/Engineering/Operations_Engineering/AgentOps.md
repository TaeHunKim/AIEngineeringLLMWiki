---
order: 4
aliases:
  - ai/engineering/agent_engineering/agent_infrastructure/agentops
  - ai/engineering/operations_engineering/agentops
---

# AgentOps

## 개요

**AgentOps**는 AI agent의 배포·관찰·평가와 개선을 운영하는 방식이다. LLMOps와 공통으로 모델·비용·배포를 관리하면서, 동적 tool 선택, 여러 단계의 실행 궤적과 세션 상태, 외부 시스템의 부작용까지 추적한다.

## 에이전트 특화 운영 과제

| 과제                    | 운영상 확인할 점                                     |
| ----------------------- | ---------------------------------------------------- |
| 동적 tool orchestration | 각 호출의 권한·버전, 인자와 결과, 실패와 재시도 기록 |
| 상태와 memory           | thread 및 tenant 격리, checkpoint 복구, 보존과 삭제  |
| 실행 궤적               | 최종 응답뿐 아니라 tool 선택·순서와 중간 상태 추적   |
| 비용과 지연             | 반복 호출·장기 실행 예산, timeout과 중단 조건        |
| 외부 부작용             | 승인, idempotency, 보상 동작과 감사 추적             |

Trajectory 평가는 exact match, in-order 또는 any-order match, precision·recall 같은 지표를 사용할 수 있다. 하나의 고정 순서만 정답인 작업이 아니라면 정상적인 대안 경로가 감점되지 않는지 살펴야 한다. 계측 표준과 도구 비교는 [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability and Tracing]], 일반적인 배포·SRE·FinOps는 [[ko/AI/Engineering/Operations_Engineering/Production_Operations|Production Operations]]를 참고한다.

## Observe → Act → Evolve

1. **Observe:** trace·metric과 사용자 피드백에서 실패를 식별한다.
2. **Act:** 위험 시 실행 중단, 승인 요청 또는 rollback을 수행한다.
3. **Evolve:** 검토된 실패를 회귀 평가에 추가하고 수정된 모델·prompt·tool 구성을 검증해 배포한다.

자동 평가만으로 정확성을 보장할 수 없으며, 민감한 trace를 평가 데이터로 옮길 때 접근 권한과 개인정보를 보호해야 한다.

## Prototype → Production 체크리스트

- 대표 태스크와 실패 사례로 평가 세트를 만들고 CI gate에 연결한다.
- 코드·모델·prompt·tool schema·memory 구조와 평가 데이터를 버전 관리한다.
- tool별 최소 권한, sandbox와 사람 승인 경로를 확인한다.
- 실행 궤적, 비용, latency, 실패를 연결해 관측하고 보존 정책을 설정한다.
- 단계적 배포와 rollback, 예산·반복 횟수·실행 시간 제한을 시험한다.
- 운영 실패를 검토한 뒤 회귀 평가에 반영한다.

## 경계 정리

| 영역                                                                                                        | 담당 내용                                  |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| [[ko/AI/Engineering/Operations_Engineering/Production_Operations\|Production Operations]]                   | 배포 전략, gateway, SRE와 조직 차원의 비용 |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing\|Observability and Tracing]] | trace 계측, 표준과 관측 플랫폼             |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval-Driven Development]]     | 개발 중 평가와 회귀 gate                   |
| [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment\|Agent Deployment]]                             | 실행 플랫폼, identity와 deployment 인프라  |

## 관련 개념

[[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]]

## 출처

- [[ko/AI/sources/Prototype_to_Production|Prototype_to_Production]] (Google)
- [[ko/AI/sources/Agents_Companion_v2|Agents_Companion_v2]] (Google Kaggle, 2025)
