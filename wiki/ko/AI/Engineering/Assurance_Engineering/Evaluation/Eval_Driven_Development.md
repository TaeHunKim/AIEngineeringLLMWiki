---
order: 6
aliases:
  - ai/engineering/assurance_engineering/evaluation/eval_driven_development
---

# Eval-Driven Development (평가 주도 개발)

## 개요

벤치마크는 "이 모델이 전반적으로 유능한가"에는 답하지만 "이 에이전트가 우리 제품에 맞는 결과를 내는가"에는 답하지 못한다. **Eval-Driven Development**(EDD)는 평가를 마지막 검수 단계가 아니라 다른 모든 선택을 이끄는 **바깥쪽 루프(outer loop)** 로 두는 개발 방식이다. Anthropic의 지침은 "단순한 프롬프트로 시작하고, 포괄적 평가로 최적화하며, 필요할 때만 멀티스텝 에이전트 시스템을 추가하라"이다.

## 개발 루프 안의 평가

1. **Eval 작성**: 바꾸기 전에 기대 동작을 케이스와 채점 규칙으로 적고 baseline 점수를 기록한다.
2. **변경과 실행**: 프롬프트·도구·harness·모델 중 하나를 바꾸고 같은 케이스를 돌린다.
3. **실패 분류**: 실패 trace를 읽고 원인을 입력, 검색, 도구, 추론, 채점 오류로 나눈다.
4. **회귀 세트 편입**: 고친 실패는 케이스로 남겨 이후 변경이 다시 깨뜨리지 않는지 확인한다.

```mermaid
flowchart LR
    W["Eval 작성"] --> C["변경"] --> R["실행·채점"] --> F["실패 분류"] --> G["회귀 세트"]
    G --> C
```

## 3단계 평가 레이어

```
1. Static Benchmarks (정적 벤치마크)
   범용 능력 비교, 회귀 게이팅용
   코드: SWE-bench 계열 · 브라우징/데스크톱: WebArena, OSWorld
   범용: GAIA · 도구 사용: BFCL V4
   주의: 데이터 오염 — SWE-bench+ 연구에서 32.67% 해답 유출(solution leakage) 발견
        → 감사(audit) 이력을 확인한 점수를 보고할 것

2. Custom Offline Evals (커스텀 오프라인 평가)
   제품의 실제 형태에 맞춘 평가
     - LLM-as-Judge (Langfuse, Phoenix, Opik)
     - 실행 기반 (Execution-based): 패치를 실제 실행해 테스트 통과 확인
     - 궤적 기반 (Trajectory-based): 정답 행동 순서와 비교
       (OSWorld-Human 연구: 최상위 에이전트도 정답 대비 1.4~2.7배 더 많은 단계 소모)

3. Online Evals (온라인/프로덕션 평가)
     - 세션 리플레이 (Langfuse)
     - 가드레일 트리거 알람 (→ Guardrail_Engineering)
     - 스텝별 비용·지연시간 추적 (OTel 스팬 → Observability_and_Tracing)
```

## Evaluator-Optimizer 타이트 루프

1. Proposer(제안자)가 출력 생성
2. Evaluator(평가자)가 판정
3. 평가자가 통과할 때까지 개선 반복

[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Planning_and_Reflection|Planning_and_Reflection]]의 Self-Refine을 일반화한 형태이며, 신경 쓰는 어떤 에이전트 플로우든 이 루프로 감쌀 수 있다.

## 2026년 실무 표준

```
✓ 평가 코드는 애플리케이션 코드 옆에 위치 (별도 저장소 아님)
✓ 모든 PR마다 CI에서 자동 실행
✓ 평가 점수로 머지 게이트 ("main 대비 5% 이상 회귀 시 머지 차단")
✓ 모든 가드레일 규칙은 대응하는 평가 케이스를 가짐
✓ 모든 학습된 규칙(Reflexion 반성, 워크플로 학습 규칙 등)은 대응하는 실패 케이스를 가짐
```

## 흔한 실패

- **베이스라인 부재**: 마지막으로 알려진 정상 상태(last-known-good) 없이는 평가 결과를 해석할 수 없다
- **근거 없는 LLM 판정자**: 판정자 LLM도 환각한다 → CRITIC 패턴처럼 외부 도구로 근거를 확인해야 함
- **평가에 대한 과적합**: 평가 점수를 최적화하는 것이 실제 프로덕션 유용성과 괴리될 수 있음 → 케이스를 주기적으로 순환(rotate)
- **불안정한(flaky) 평가**: 비결정적 케이스가 오탐 알람을 유발 → 시드 고정, 상태 스냅샷

## 경계 정리

| 문서                                                                                                                                                                                                                                                                                      | 다루는 것                                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking\|Benchmarking]]                                                                                                                                                                                                         | 공개 벤치마크의 구성, 지표, 한계                                                    |
| **Eval-Driven Development**                                                                                                                                                                                                                                                               | 자기 제품의 케이스로 개발 루프를 운영하는 방법                                      |
| [[ko/AI/Engineering/Loop_Engineering/Continuous_Optimization\|Continuous_Optimization]]                                                                                                                                                                                                   | 배포 후 프로덕션 실패를 수집해 다시 배포하는 운영 루프                              |
| [[ko/AI/Engineering/Harness_Engineering/Agent_Workbench\|Agent_Workbench]]                                                                                                                                                                                                                | 에이전트 실행 안에서 검증을 강제하는 Verification Gate                              |
| [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality\|Patch_Verification_and_Test_Quality]] · [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows\|Code_Review_and_Approval_Workflows]] | 특정 변경의 검증·승인 절차(한 패치를 통과시킬지 판단). 에이전트 버전 비교는 본 문서 |

## 관련 개념

[[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM_as_a_Judge]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Agent_as_a_Judge|Agent_as_a_Judge]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability_and_Tracing]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail_Engineering]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Planning_and_Reflection|Planning_and_Reflection]]

## 출처

- Anthropic "Building Effective Agents" — [anthropic.com](https://www.anthropic.com/research/building-effective-agents)
- AI Engineering from Scratch, Phase 14 · Lesson 30 (Eval-Driven Development) — [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch/tree/main/phases/14-agent-engineering)
