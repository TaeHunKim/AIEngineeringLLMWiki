---
order: 2
aliases:
  - ai/engineering/model_engineering/architecture_and_efficiency/model_architectures_and_moe
---

# Model Architectures & MoE (모델 아키텍처와 MoE)

## 개요

이 문서는 Model Engineering의 나머지 문서들(사전학습·파인튜닝·양자화·증류)이 전제로만 두고 넘어가는 **모델 구조 자체의 설계 선택**을 다룬다: 파라미터를 어떻게 배치할 것인가(Dense vs MoE), 컨텍스트 길이를 어떻게 확장할 것인가(RoPE 계열), 그리고 에이전트에는 얼마나 큰 모델이 필요한가(SLM-for-Agents)라는 세 질문이다.

## Dense vs Mixture-of-Experts (MoE)

### 구조

**Dense 모델**은 모든 파라미터가 모든 토큰 처리에 관여한다. **MoE(Mixture-of-Experts) 모델**은 여러 개의 "전문가(Expert)" 서브네트워크를 두고, 각 토큰마다 라우터(Router)가 그중 일부만 활성화한다.

```
Dense 모델 (예: 70B):
  입력 토큰 → 70B 파라미터 전부 연산 → 출력
  Total Params = Active Params = 70B

MoE 모델 (예: 256개 Expert 중 토큰당 8개 활성화):
  입력 토큰 → Router가 8개 Expert 선택 → 그 8개만 연산 → 출력
  Total Params(예: 230B) ≠ Active Params(예: 10B)
```

핵심 지표는 **Total Params**(모델이 저장하는 전체 파라미터, 메모리 점유량을 결정)와 **Active Params**(토큰 하나 처리에 실제로 쓰이는 파라미터, 연산량·지연시간을 결정)의 분리다. Dense 모델은 이 둘이 같지만, MoE는 Total을 늘려 지식 용량을 키우면서도 Active는 낮게 유지해 추론 비용을 억제한다.

### 왜 에이전트 서빙 비용에 중요한가

에이전트 워크로드는 대개 짧은 응답을 매우 많이 생성한다(도구 호출 하나, 계획 한 단계). 이런 워크로드에서 Active Params가 낮다는 것은 곧 토큰당 추론 비용이 낮다는 뜻이다. MoE가 "같은 품질을 더 싸게" 대신 "같은 비용에 더 큰 지식 용량"이라는 트레이드오프를 제공하는 이유다. 다만 라우팅과 부하 분산(load balancing) — 특정 Expert에 토큰이 쏠리지 않게 하는 것 — 이 MoE 학습·서빙의 고유한 난제로 남는다.

### 2026 오픈 MoE 지형

빠르게 낡는 정보이므로 대표 사례만 짚는다. Total/Active 파라미터 비율의 감을 잡는 용도로 참고할 것.

| 모델                          | Total Params                 | Active Params | 비고                                                                                                                                 |
| ----------------------------- | ---------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Kimi K3 (2026-07)             | 2.8T                         | 104B          | 1M 컨텍스트, Kimi Delta Attention, Stable LatentMoE ([arXiv:2607.24653](https://arxiv.org/abs/2607.24653))                           |
| DeepSeek-V4.1-Flash (2026-09) | MoE (Causal Encoder-Decoder) | —             | prefill 비용 절감 및 전역 KV cache 압축 중심 설계 ([arXiv:2609.19969](https://arxiv.org/abs/2609.19969))                             |
| DeepSeek-V3 / R1 계열         | 671B                         | 37B           | 라우팅+RLVR 결합 사례 (→ [[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Full_Fine-Tuning\|Full_Fine-Tuning]]의 GRPO 서술) |
| MiniMax M3 (2026-06)          | 229.9B                       | 9.8B          | 256 fine-grained Expert                                                                                                              |
| NVIDIA Nemotron 3.5 Lightning | 30B                          | 3B            | 장기 실행 에이전트용 저지연 설계, Speculative Decoding 내장                                                                          |
| Cohere North Mini Code        | 30B                          | 3B            | 에이전틱 코딩 특화                                                                                                                   |

## 롱컨텍스트 아키텍처

### RoPE의 외삽 한계

대부분의 현대 LLM은 위치 정보를 **RoPE(Rotary Position Embedding)**로 인코딩한다. 문제는 훈련 시 본 최대 길이를 넘어서는 위치에 대해 RoPE가 잘 일반화되지 않는다는 것 — 훈련 길이를 크게 벗어난 위치에서 성능이 급격히 저하되는 **외삽(extrapolation) 한계**가 있다.

### Position Interpolation / NTK-aware / YaRN

이 한계를 우회하는 세 기법이 순서대로 발전했다.

- **Position Interpolation**: 새 위치 인덱스를 훈련 범위 안으로 "압축"해 넣는다. 구현이 단순하지만 압축률이 커지면 로컬 해상도(인접 토큰 간 구분력)를 잃는다.
- **NTK-aware Scaling**: RoPE의 각 주파수 성분마다 다른 압축률을 적용해, 고주파(로컬 위치 구분)는 덜 압축하고 저주파(장거리 위치)는 더 압축한다.
- **YaRN (Yet Another RoPE extensioN)**: NTK-by-parts에 어텐션 온도(temperature) 파라미터를 추가로 도입한 방식으로, 2024~2026년 사실상의 표준으로 자리잡았다. Qwen, DeepSeek, LLaMA 계열 등 대부분의 주요 모델이 컨텍스트 확장에 YaRN을 채택한다. 일반적인 2~16배 확장에서는 YaRN이 간단하면서도 다른 기법과 대등하거나 더 나은 성능을 낸다.

극단적 확장(32배 이상)에서는 **LongRoPE** 계열이 YaRN보다 우위를 보이지만, 구현 복잡도가 더 높다.

### 늘리는 것과 잘 쓰는 것은 다르다

YaRN 등으로 컨텍스트 길이를 1M 토큰까지 늘려도, 모델이 32K 토큰을 다루던 만큼의 정밀도로 1M 토큰을 다루지는 못한다 — RoPE 확장 기법 어느 것도 이 격차를 완전히 없애지 못한다. 즉 "얼마나 긴 컨텍스트를 지원하는가"(아키텍처 문제)와 "그 긴 컨텍스트를 얼마나 잘 활용하는가"(운영 문제, Context Rot)는 별개다. 후자는 [[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management|Context_Engineering/Agentic_Context_Management]]에서 다룬다.

## Hybrid SSM / Linear Attention 아키텍처

표준 Softmax Attention은 시퀀스 길이 $N$에 대해 연산량 $O(N^2)$·KV Cache 메모리 $O(N)$이 선형 증가하여, 수십만 토큰의 긴 에이전트 세션에서 메모리 대역폭 병목을 일으킨다. 이를 완화하기 위해 **State Space Model(SSM) / Linear Attention 레이어와 소수의 Full Attention 레이어를 교차 배치하는 하이브리드 아키텍처**가 확산되고 있다.

- **Mamba-2 (State Space Duality)**: 시퀀스 길이에 대해 $O(N)$ 시간, **고정 크기 $O(1)$ 상태 메모리**로 동작하면서도 행렬 곱셈(Tensor Core)에 최적화된 블록 구조를 제공한다(Dao & Gu, ICML 2024).
- **하이브리드 배치의 이유**: 순수 SSM/Linear Attention은 긴 문맥에서 정확한 문자열·키-값 회상(in-context recall) 능력이 Full Attention보다 떨어지는 반면, 전체 레이어의 10~25%만 Full Attention으로 두고 나머지를 Mamba-2 또는 Gated DeltaNet 같은 선형 어텐션으로 대체하면 **회상 정확도를 유지하면서 KV Cache 크기를 수배~수십 배 줄일 수 있다** (예: AI21 **Jamba**, NVIDIA **Nemotron-H**, **Qwen3-Next** 등).

## KV Cache를 줄이는 어텐션: GQA · MLA · Sparse Attention

긴 컨텍스트 서빙의 병목은 연산보다 **KV cache 메모리**와 긴 시퀀스 어텐션 비용이다. Hybrid SSM이 일부 레이어를 어텐션 밖으로 빼는 접근이라면, 아래는 어텐션 자체를 가볍게 만드는 접근이다.

| 기법                                                   | 아이디어                                                                                         | 줄이는 것                                                                  | 대표 모델                        |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- | -------------------------------- |
| **GQA** (Grouped-Query Attention)                      | 여러 query head가 K/V head를 공유                                                                | KV cache 크기 (head 수에 비례해)                                           | Llama 계열 등 대부분의 오픈 모델 |
| **MLA** (Multi-head Latent Attention)                  | 토큰별 K/V를 저차원 latent 벡터로 압축해 latent만 캐시하고, 계산 시 복원                         | KV cache 크기 — DeepSeek-V2는 이전 67B dense 대비 KV cache 93.3% 절감 보고 | DeepSeek-V2/V3 계열, Kimi K2 등  |
| **NSA** (Native Sparse Attention)                      | 압축된 거친 블록 + 선택된 세밀한 블록 + sliding window를 결합, 학습 단계부터 sparse              | 긴 시퀀스 어텐션 연산                                                      | DeepSeek 연구 (ACL 2025)         |
| **DSA / CSA** (DeepSeek / Compressed Sparse Attention) | 가벼운 인덱서(lightning indexer)로 top-k 토큰 선택 또는 압축된 토큰 스트림과 sliding window 결합 | 어텐션 연산 $O(L^2) \to O(L\cdot k)$ 및 1M급 컨텍스트 KV 비용              | DeepSeek-V3.2 / V4 계열          |

서빙 관점의 주의점: MLA는 latent 복원 경로가 표준 어텐션과 달라 **서빙 엔진의 전용 커널 지원**이 있어야 이득이 난다(vLLM·SGLang 지원). DSA 같은 토큰 선택형 sparse attention은 연산을 줄이지만 선택 후보가 되는 전체 KV는 여전히 보관하므로, 메모리 절감은 MLA·양자화(FP8 KV cache)와 조합해야 한다. KV cache 관리 자체는 [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals|Inference_Internals]]에서 다룬다.

## 잔차 연결 확장과 안정화: mHC (Manifold-Constrained Hyper-Connections)

표준 Transformer의 단일 스트림 잔차 연결(residual connection)을 여러 병렬 스트림으로 확장하는 **Hyper-Connections(HC)**는 표현력을 높이지만, 대규모 학습에서 항등 사상(identity mapping) 성질이 깨져 그래디언트 발산과 학습 불안정을 일으키기 쉽다. DeepSeek-AI가 제안한 **mHC(Manifold-Constrained Hyper-Connections)** [11]는 멀티 스트림 혼합 행렬을 특정 수학적 다양체(manifold) 위로 사영해 항등 사상 안정성을 회복시킴으로써 초대형 MoE·장문 아키텍처의 다중 경로 학습을 안정화한다.

한편 추론 시점에 모델 내부 가중치를 직접 갱신하거나(TTT·Titans) 정적 지식을 $O(1)$ 해시 룩업 테이블로 분리(Engram)하는 신경 메모리 계열 아키텍처는 [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Neural_Memory_and_Test_Time_Training|Neural_Memory_and_Test_Time_Training]]에서 다룬다.

## SLM-for-Agents

대부분의 실제 에이전트 태스크(도구 하나 호출하기, 정해진 형식으로 라우팅하기, 짧은 코드 조각 수정하기)는 프론티어 모델의 범용 추론 능력을 요구하지 않는다는 것이 업계의 반복된 관찰이다 — NVIDIA 연구진은 이런 태스크 다수에서 **소형 모델(SLM)이 구조적으로 더 적합한 선택**이라고 주장한다: 지연시간이 낮고, 병렬로 여러 인스턴스를 띄우기 쉬우며, 좁은 태스크에 파인튜닝하기도 쉽다. 2026년 기준 이런 SLM의 다수가 앞서 다룬 MoE 구조를 소형화한 형태(예: Total 30B급, Active 3B급)로 나온다는 점도 특징이다 — "작은 모델"이라기보다는 "작은 Active Params를 가진 모델"에 가깝다. 이런 모델을 노트북·휴대폰에서 직접 돌릴 때의 하드웨어 제약은 [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference|On_Device_Inference]]에서 다룬다.

## 경계: 서빙 최적화는 Serving_Engineering 소관

이 문서는 **모델이 어떤 구조로 설계되는가**를 다룬다. 그 구조를 실제로 어떻게 빠르게 서빙하는가 — Speculative Decoding, vLLM의 PagedAttention, SGLang의 RadixAttention, Disaggregated Prefill/Decode 같은 추론 인프라 최적화 — 는 [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving_Engineering]]에서 다루며, API 호출 측 애플리케이션 최적화는 [[ko/AI/Engineering/Operations_Engineering/Runtime_Optimization|Runtime_Optimization]]에서 다룬다. 두 레이어는 상호 보완적이다: 이 문서는 "무엇을 서빙하는가", Serving Engineering은 "어떻게 서빙하는가"에 답한다.

## AI Engineering에서의 역할

모델 아키텍처 선택은 대부분의 애플리케이션 팀에게는 보이지 않는 결정이다 — API로 제공되는 모델을 쓸 뿐 그 내부 구조를 바꾸지 않는다. 하지만 자체 호스팅, 온프레미스 배포, 비용에 극도로 민감한 대규모 에이전트 워크로드를 설계할 때는 이 선택이 직접적인 비용·지연시간 결정 요인이 된다 — Total/Active Params 비율이 곧 메모리 요구량과 토큰당 비용을 가르고, 컨텍스트 길이 아키텍처가 [[ko/AI/Engineering/Context_Engineering/Context_Engineering|Context Engineering]] 전체가 다룰 수 있는 상한선을 정한다.

## 관련 개념

[[ko/AI/Engineering/Model_Engineering/Model_Engineering|Model Engineering]] · [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]] · [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Neural_Memory_and_Test_Time_Training|Neural_Memory_and_Test_Time_Training]] · [[ko/AI/Engineering/Operations_Engineering/Runtime_Optimization|Operations_Engineering/Runtime_Optimization]] · [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Distributed_Serving|Operations_Engineering/Distributed_Serving]] · [[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management|Context_Engineering/Agentic_Context_Management]] · [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Operations_Engineering/Complexity_Aware_Model_Routing]] · [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion_Language_Models]] · [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference|On_Device_Inference]]

## 출처

- Turing Post "10 Small Language Models to Know in 2026" — [turingpost.com](https://www.turingpost.com/p/slmslist)
- Belcak et al. (NVIDIA, 2025) "Small Language Models are the Future of Agentic AI" — [arXiv:2506.02153](https://arxiv.org/abs/2506.02153)
- Dao & Gu (2024) "Transformers are SSMs: Generalized Models and Efficient Algorithms Through Structured State Space Duality (Mamba-2)" — [arXiv:2405.21060](https://arxiv.org/abs/2405.21060)
- Peng et al. (2023) "YaRN: Efficient Context Window Extension of Large Language Models" — [arXiv:2309.00071](https://arxiv.org/abs/2309.00071)
- Ding et al. (2024) "LongRoPE: Extending LLM Context Window Beyond 2 Million Tokens" — [arXiv:2402.13753](https://arxiv.org/abs/2402.13753)
- Local AI Master "RoPE, YaRN, NTK: Long-Context LLM Techniques Explained" (2026) — [localaimaster.com](https://localaimaster.com/blog/rope-yarn-long-context-guide)
- MiniMax "MiniMax M3" 발표 (2026-06-01) — [minimax.io](https://www.minimax.io)
- DeepSeek-AI (2024) "DeepSeek-V2: A Strong, Economical, and Efficient Mixture-of-Experts Language Model" (MLA) — [arXiv:2405.04434](https://arxiv.org/abs/2405.04434)
- Yuan et al. (2025) "Native Sparse Attention: Hardware-Aligned and Natively Trainable Sparse Attention" — [arXiv:2502.11089](https://arxiv.org/abs/2502.11089)
- DeepSeek-AI (2025) "DeepSeek-V3.2: Pushing the Frontier of Open Large Language Models" (DSA) — [arXiv:2512.02556](https://arxiv.org/abs/2512.02556)
- **[11]** DeepSeek-AI (2025) "mHC: Manifold-Constrained Hyper-Connections" — [arXiv:2512.24880](https://arxiv.org/abs/2512.24880)
- Moonshot AI (2026-07) "Kimi K3: Open Frontier Intelligence" — [arXiv:2607.24653](https://arxiv.org/abs/2607.24653)
- DeepSeek-AI (2026-09) "DeepSeek-V4.1-Flash: Pushing the Limits of KV Cache Compression" — [arXiv:2609.19969](https://arxiv.org/abs/2609.19969)
