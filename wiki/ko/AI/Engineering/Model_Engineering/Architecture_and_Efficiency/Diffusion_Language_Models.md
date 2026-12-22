---
order: 4
aliases:
  - ai/engineering/model_engineering/architecture_and_efficiency/diffusion_language_models
---

# Diffusion Language Models (확산 언어 모델)

## 개요

**Diffusion Language Model(dLLM)**은 토큰을 왼쪽에서 오른쪽으로 하나씩 생성하는 대신, **마스킹된(노이즈가 낀) 시퀀스 전체를 여러 단계에 걸쳐 동시에 복원**하는 방식으로 텍스트를 생성한다. 이미지 diffusion이 노이즈에서 픽셀을 점진적으로 복원하듯, dLLM은 `[MASK]`로 채워진 블록에서 확신이 높은 토큰부터 채워 나간다.

Autoregressive(AR) 모델의 decode 단계는 토큰 하나당 forward pass 하나가 필요해 **메모리 대역폭에 묶인 직렬 작업**이다. dLLM은 한 번의 forward pass로 여러 토큰을 확정할 수 있어 같은 하드웨어에서 지연시간을 크게 줄일 수 있다. 2026년에는 상용 API(Inception Mercury)와 오픈웨이트 모델(DiffusionGemma)이 함께 나오면서 연구 주제에서 선택 가능한 서빙 옵션으로 넘어왔다.

[[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model_Architectures_and_MoE]]가 AR Transformer 안에서의 구조 선택(Dense/MoE, Hybrid SSM)을 다루고, [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Speculative_Decoding|Speculative_Decoding]]이 AR 모델의 직렬성을 draft-verify로 우회한다면, 이 문서는 **생성 방식 자체를 병렬로 바꾸는** 접근을 다룬다.

## 동작 원리

### Masked Diffusion

1. **학습**: 원문 토큰 중 무작위 비율 $t \in (0, 1]$를 `[MASK]`로 가리고, 양방향(bidirectional) Transformer가 가려진 토큰을 맞히도록 학습한다. 마스킹 비율을 0~1 전체에 걸쳐 샘플링하므로 "거의 다 가려진 상태"부터 "거의 다 보이는 상태"까지 복원하는 법을 배운다.
2. **생성**: 응답 영역을 전부 `[MASK]`로 두고 시작한다. 매 단계 모든 마스크 위치를 한꺼번에 예측하고, **확신도가 높은 위치만 확정(unmask)** 한 뒤 나머지는 다시 가린 채 다음 단계로 간다.
3. **수정 가능성**: 생성 순서가 왼쪽→오른쪽으로 고정되지 않으므로, 뒤쪽 문맥을 보고 앞쪽 토큰을 결정할 수 있다.

LLaDA(2025)는 이 방식으로 처음부터 사전학습·SFT한 8B 모델이 같은 규모 AR 모델(LLaMA3 8B)과 in-context learning에서 경쟁 가능하고, 역방향 추론(reversal curse) 과제에서는 AR보다 낫다는 것을 보였다 [1].

### Block Diffusion — AR과 diffusion의 절충

순수 diffusion은 **고정 길이** 생성이고 **KV cache를 쓸 수 없다**(양방향 attention이라 앞 토큰의 표현이 매 단계 바뀐다). Block Diffusion은 시퀀스를 블록으로 나눠 **블록 사이는 autoregressive, 블록 내부는 diffusion**으로 생성한다 [2].

```
[block 1: 확정] [block 2: 확정] [block 3: MASK MASK MASK ... → 병렬 디노이징]
      └──── KV cache 재사용 ────┘
```

- 이전 블록은 확정되었으므로 KV cache를 재사용할 수 있다.
- 블록을 계속 이어 붙일 수 있어 가변 길이 생성이 가능하다.
- 블록 크기가 1이면 AR, 시퀀스 전체면 순수 diffusion이 된다.

Fast-dLLM은 학습 없이 블록 단위 **근사 KV cache**와 **확신도 기반 병렬 디코딩**을 붙여 LLaDA·Dream에서 최대 27.6배 처리량 향상을 보고했다 [3].

### AR 모델에서 출발하기

dLLM을 처음부터 사전학습하는 대신 **학습된 AR 모델을 확산 목표로 전환**하는 방식이 주류가 되고 있다. DiffusionGemma 기술 보고서에 따르면 Gemma 4 26B A4B post-trained 체크포인트에서 출발해, SFT로 causal 표현을 bidirectional 블록 denoising에 적응시킨 뒤 sampler distillation과 RL로 적은 denoising 단계에서도 품질을 유지하도록 학습했다. 노이즈도 `[MASK]` 대신 어휘에서 무작위로 뽑은 토큰으로 바꾸는 **uniform state diffusion**을 쓴다 [8].

## 2026 모델 지형

| 모델                                             | 형태                              | 핵심 사실                                                                                                                                                                                                       |
| ------------------------------------------------ | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **DiffusionGemma** (Google, 2026-06-10)          | 오픈웨이트, Apache 2.0, 실험 모델 | Gemma 4 기반 26B MoE(활성 3.8B). 한 forward pass에 256 토큰 블록을 병렬 생성. 단일 H100에서 1000+ tok/s, RTX 5090에서 700+ tok/s, AR Gemma 4 대비 최대 4배. 양자화 시 18GB VRAM. vLLM·MLX·Transformers 지원 [4] |
| **Gemini Diffusion** (Google DeepMind)           | 실험 데모                         | 샘플링 1479 tok/s(오버헤드 0.84초 별도). Gemini 2.0 Flash-Lite 대비 HumanEval 89.6% vs 90.2%로 비슷하나 GPQA Diamond 40.4% vs 56.5%로 낮음 [5]                                                                  |
| **Inception Mercury** (상용 API)                 | 비공개 가중치                     | 2026-02-24 Mercury 2를 첫 diffusion 기반 reasoning 모델로 발표 [6]. OpenAI 호환 API, AWS Bedrock·Azure Foundry 제공. 에이전트 루프·실시간 음성·코드 편집을 주 용도로 제시 [7]                                   |
| **Clover-35B-A3B-Preview** (DiffuSpace, 2026-11) | 오픈웨이트 MoE dLLM               | 35B 전체(활성 3B). 블록 단위 병렬 디퓨전 생성에 Gated Delta Networks와 양방향 블록 어텐션을 결합해 에이전트·코딩 워크로드와 빠른 추론을 목표로 함 [9]                                                           |

별도로 dLLM을 직접 생성 모델이 아니라 **AR 모델의 병렬 draft 모델(dLLM-as-drafter)**로 활용하는 접근(예: DFlash)은 [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Speculative_Decoding|Speculative_Decoding]]에서 다룬다.

## 트레이드오프

| 축                   | AR                               | dLLM                                                                                             |
| -------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------ |
| 지연시간 (단일 요청) | 토큰 수에 비례                   | 디노이징 단계 수에 비례 — 짧음                                                                   |
| 품질 (추론·지식)     | 기준                             | 같은 계열 AR보다 낮은 경우가 많음 (GPQA 격차, DiffusionGemma도 최고 품질 용도엔 AR Gemma 4 권장) |
| 고동시성 서빙        | continuous batching으로 GPU 포화 | 이미 연산 포화 상태라 **배치가 커질수록 이득 감소** [4]                                          |
| KV cache             | 표준                             | 블록 단위 근사 필요                                                                              |
| 길이                 | 가변                             | 블록 단위로 가변                                                                                 |
| 구조화 출력          | grammar 마스킹 성숙              | 비순차 생성과 grammar 제약의 결합은 아직 초기                                                    |

핵심은 **dLLM의 이득은 "요청 하나를 빨리 끝내는 것"** 이라는 점이다. AR 서빙이 메모리 대역폭에 묶여 GPU 연산을 남기는 저동시성·로컬 환경에서 가장 크고, 이미 대규모 배치로 GPU를 꽉 채운 클라우드 서빙에서는 줄어든다.

## 적합한 워크로드

- **에이전트 내부 루프**: 도구 호출 인자 생성·라우팅·짧은 판단을 여러 번 반복하는 루프는 총 지연시간이 호출 수 × 단일 호출 지연이라, 단일 호출 지연 단축이 체감 성능을 좌우한다.
- **코드 편집·채우기(infilling)**: 양방향 문맥을 쓰므로 중간 삽입·부분 수정에 자연스럽다.
- **실시간 음성**: 첫 응답까지의 지연이 사용자 경험을 결정한다(→ [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Voice_Agents|Voice_Agents]]).
- **로컬·온디바이스**: 동시성이 낮아 dLLM의 이점이 가장 잘 드러난다(→ [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference|On_Device_Inference]]).

품질이 최우선인 복잡한 추론·계획은 여전히 AR reasoning 모델이 기본이며, [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity_Aware_Model_Routing]]으로 단순·지연 민감 호출만 dLLM에 보내는 조합이 현실적이다.

## AI Engineering에서의 역할

dLLM은 "더 똑똑한 모델"이 아니라 **지연시간-품질 곡선의 다른 점**을 제공한다. 에이전트 시스템 설계자는 모델 선택을 품질 하나로 하지 않고, 호출 유형별로 지연 예산을 정한 뒤 AR·dLLM·speculative decoding 중 어디에 둘지 결정하게 된다.

## 관련 개념

[[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model_Architectures_and_MoE]] · [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Speculative_Decoding|Speculative_Decoding]] · [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals|Inference_Internals]] · [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference|On_Device_Inference]] · [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity_Aware_Model_Routing]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Voice_Agents|Voice_Agents]]

## 출처

- **[1]** Nie et al. (2025) "Large Language Diffusion Models" — [arXiv:2502.09992](https://arxiv.org/abs/2502.09992)
- **[2]** Arriola et al. (2025) "Block Diffusion: Interpolating Between Autoregressive and Diffusion Language Models" (ICLR 2025 Oral) — [arXiv:2503.09573](https://arxiv.org/abs/2503.09573)
- **[3]** Wu et al. (2025) "Fast-dLLM: Training-free Acceleration of Diffusion LLM by Enabling KV Cache and Parallel Decoding" — [arXiv:2505.22618](https://arxiv.org/abs/2505.22618)
- **[4]** Google (2026-06-10) "DiffusionGemma: 4x faster text generation" — [blog.google](https://blog.google/innovation-and-ai/technology/developers-tools/diffusion-gemma-faster-text-generation/)
- **[5]** Google DeepMind "Gemini Diffusion" — [deepmind.google](https://deepmind.google/models/gemini-diffusion/)
- **[6]** The Decoder (2026-02-24) "Inception launches Mercury 2, the first diffusion-based language reasoning model" — [the-decoder.com](https://the-decoder.com/inception-launches-mercury-2-the-first-diffusion-based-language-reasoning-model/)
- **[7]** Inception — [inceptionlabs.ai](https://www.inceptionlabs.ai/)
- **[8]** Google DeepMind (2026-07-31) "DiffusionGemma Technical Report" — [arXiv:2608.00146](https://arxiv.org/abs/2608.00146)
- **[9]** DiffuSpace (2026-11) "Clover-35B-A3B-Preview Technical Report" — [arXiv:2611.24636](https://arxiv.org/abs/2611.24636)
