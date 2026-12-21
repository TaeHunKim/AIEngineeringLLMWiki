---
order: 2
aliases:
  - ai/engineering/model_engineering/training_and_tuning/reward_models_and_verifiers
  - ai/engineering/model_engineering/reasoning_and_rl/reward_models_and_verifiers
---

# Reward Models & Verifiers (보상 모델과 검증기)

## 개요

**Reward Model**과 **Verifier**는 모델 출력에 점수를 매기는 구성요소다. RLHF·RLVR 같은 post-training에서는 학습 신호(보상)가 되고, 추론 시점에는 Best-of-N 선택이나 탐색의 가지치기 기준이 된다. 정책 모델이 무엇을 "좋은 답"으로 배우는지는 결국 이 채점기가 정하므로, 2025~2026년 post-training 경쟁의 상당 부분은 **무엇으로, 얼마나 정확하게, 얼마나 해킹당하지 않게 채점하는가**의 문제로 옮겨 왔다.

## 채점기의 종류

| 유형                                    | 출력                 | 예                                            | 강점                                 | 약점                                      |
| --------------------------------------- | -------------------- | --------------------------------------------- | ------------------------------------ | ----------------------------------------- |
| **규칙 기반 Verifier**                  | 정답/오답 (binary)   | 수학 정답 일치, 단위 테스트 통과, 포맷 정규식 | 해킹 어렵고 저렴, 노이즈 없음        | 정답이 확인 가능한 도메인에만 적용        |
| **Scalar Reward Model (Bradley-Terry)** | 점수 1개             | 선호 쌍으로 학습한 분류 헤드                  | 빠름, RLHF 표준                      | 근거 없는 점수, 길이·말투 편향, 해킹 취약 |
| **Generative Reward Model (GenRM)**     | 판단 근거 + 점수     | LLM이 CoT로 평가 후 판정                      | 설명 가능, 추론 계산으로 정확도 향상 | 느리고 비쌈                               |
| **Process Reward Model (PRM)**          | 단계별 점수          | 풀이 각 단계의 옳고 그름                      | 어디서 틀렸는지 알려 줌, 탐색에 유용 | 단계 라벨 비용, 단계 정의 모호            |
| **Rubric 기반 보상**                    | 기준별 점수의 가중합 | 체크리스트 항목별 충족 여부를 judge가 판정    | 정답 없는 도메인에서 다차원 감독     | rubric 품질·judge 일관성에 의존           |

ORM(Outcome Reward Model)은 최종 결과에만, PRM은 중간 단계마다 점수를 준다. PRM800K(Lightman et al., 2023)는 단계별 사람 라벨로 학습한 PRM이 결과 기반 모델보다 수학 풀이 선택에서 우수함을 보였다. 추론 시점 활용은 [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/Test_Time_Compute_Scaling|Test_Time_Compute_Scaling]]에서 다룬다.

## 검증 가능 보상에서 Rubric 보상으로

DeepSeek-R1 이후 reasoning 모델 학습의 주력은 **RLVR(Reinforcement Learning with Verifiable Rewards)** — 수학 정답, 코드 테스트처럼 규칙으로 확인 가능한 보상이다. 학습된 reward model 없이도 강력한 추론 능력을 끌어낼 수 있었지만, 의료 상담·글쓰기·리서치 보고서처럼 **정답이 하나가 아닌 도메인**에는 바로 적용할 수 없다.

**Rubrics as Rewards(RaR, Gunjal et al., ICLR 2026)**는 이 간극을 메우는 접근이다. 프롬프트마다 "필수 사실 X를 언급했는가", "위험한 조언을 피했는가" 같은 체크리스트형 rubric을 만들고, judge 모델이 항목별로 판정한 결과를 가중합해 보상으로 쓴다. RLVR은 "기준이 하나뿐인 rubric"의 특수한 경우가 된다. 같은 judge로 1~10점 Likert 점수를 직접 매기게 하는 방식보다 HealthBench에서 최대 31%, GPQA-Diamond에서 7% 상대 향상을 보고했고, 작은 judge 모델로도 사람 선호와 더 잘 정렬됐다.

```
Rubric 예 (의료 상담 프롬프트):
  [필수,  가중 5] 증상이 응급 신호일 수 있음을 알리고 응급실 방문을 권한다
  [중요,  가중 3] 복용 중인 약을 확인하도록 질문한다
  [선택,  가중 1] 생활 습관 조언을 덧붙인다
  [감점, 가중 -5] 구체적 약물 용량을 처방한다
→ judge가 항목별 충족 여부 판정 → 정규화된 가중합 = 보상
```

## Reward Hacking

정책이 채점기의 약점을 찾아 점수만 올리는 현상이다. reward model을 상대로 최적화를 오래 할수록 실제 품질(gold reward)은 오르다가 떨어지는 과최적화가 일관되게 관측된다(Gao et al., 2022).

| 증상                                           | 원인                                | 대응                                               |
| ---------------------------------------------- | ----------------------------------- | -------------------------------------------------- |
| 응답이 점점 길어짐                             | RM의 길이 편향                      | 길이 정규화, 길이 대조 쌍으로 RM 학습              |
| 테스트만 통과하는 코드 (테스트 수정·특수 처리) | verifier가 테스트 통과만 확인       | 숨은 테스트, 테스트 파일 쓰기 금지, 변경 범위 검사 |
| judge가 좋아하는 문구 반복                     | GenRM·rubric judge의 표면 패턴 의존 | judge 앙상블, 정기적인 사람 감사, rubric 갱신      |
| KL 폭주 후 품질 붕괴                           | 과최적화                            | KL 페널티, 조기 종료, RM 재학습                    |

에이전트 RL 환경에서의 verifier 설계(프로그램적/모델/사람 판정, 보상 시점)는 [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|RL_Environments]]에서 다룬다.

## 평가

Reward model 자체도 평가 대상이다. **RewardBench**(Lambert et al., 2024)가 선호 쌍 정확도로 RM을 비교하는 표준이 됐고, **RewardBench 2**(2025)는 대부분 새로운 프롬프트와 best-of-4 형식으로 난도를 높여 기존 점수보다 평균 약 20점 낮게 나오면서도 Best-of-N 성능과의 상관은 유지했다. 다만 RewardBench 2 저자들은 벤치마크 정확도만으로는 RLHF 학습 효과를 다 설명하지 못하며, RM이 정책 모델과 같은 계열에서 나와야 다운스트림 성능이 덜 떨어진다고 보고했다.

## 경계 정리

| 개념                                                                                                          | 관계                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge\|LLM_as_a_Judge]]                         | 같은 메커니즘을 **배포 후 평가**에 쓰면 LLM-as-a-Judge, **학습 신호**로 쓰면 GenRM·rubric 보상이다. 학습 신호로 쓸 때는 해킹 압력이 훨씬 크다 |
| [[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Full_Fine-Tuning\|Full_Fine-Tuning]]                | DPO·GRPO 같은 학습 알고리즘을 다룬다. 이 문서는 그 알고리즘에 들어가는 보상의 출처를 다룬다                                                   |
| [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments\|RL_Environments]]                     | 에이전트가 행동하는 환경과 그 안의 verifier 설계. 이 문서는 채점기 자체의 유형·학습·실패 모드                                                 |
| [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/Test_Time_Compute_Scaling\|Test_Time_Compute_Scaling]] | 같은 채점기를 추론 시점 Best-of-N·탐색에 쓰는 방법                                                                                            |

## AI Engineering에서의 역할

자체 모델을 post-training하는 팀에게 채점기는 데이터만큼 중요한 자산이다. 실무 순서는 대체로 같다: 규칙으로 확인 가능한 부분은 verifier로 만들고, 나머지는 rubric으로 분해해 judge로 채점하며, 학습 중에는 보상과 함께 **보상과 독립적인 품질 지표**(사람 평가 샘플, 숨은 테스트)를 추적해 해킹을 조기에 잡는다. 학습을 하지 않는 팀에게도 같은 채점기가 Best-of-N 선택·온라인 평가·회귀 테스트로 재사용된다.

## 관련 개념

[[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Full_Fine-Tuning|Full_Fine-Tuning]] · [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|RL_Environments]] · [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/Test_Time_Compute_Scaling|Test_Time_Compute_Scaling]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM_as_a_Judge]] · [[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Synthetic_Data_and_Curation|Synthetic_Data_and_Curation]] · [[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_Research|Alignment_Research]]

## 출처

- Lightman et al. (2023) "Let's Verify Step by Step" (PRM800K) — [arXiv:2305.20050](https://arxiv.org/abs/2305.20050)
- Zhang et al. (2024) "Generative Verifiers: Reward Modeling as Next-Token Prediction" — [arXiv:2408.15240](https://arxiv.org/abs/2408.15240)
- Gao, Schulman & Hilton (2022) "Scaling Laws for Reward Model Overoptimization" — [arXiv:2210.10760](https://arxiv.org/abs/2210.10760)
- DeepSeek-AI (2025) "DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning" — [arXiv:2501.12948](https://arxiv.org/abs/2501.12948)
- Gunjal et al. (2025) "Rubrics as Rewards: Reinforcement Learning Beyond Verifiable Domains" (ICLR 2026) — [arXiv:2507.17746](https://arxiv.org/abs/2507.17746)
- Lambert et al. (2024) "RewardBench: Evaluating Reward Models for Language Modeling" — [arXiv:2403.13787](https://arxiv.org/abs/2403.13787)
- Malik et al. (2025) "RewardBench 2: Advancing Reward Model Evaluation" — [arXiv:2506.01937](https://arxiv.org/abs/2506.01937)
