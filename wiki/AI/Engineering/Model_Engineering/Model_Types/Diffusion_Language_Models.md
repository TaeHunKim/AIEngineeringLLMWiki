---
order: 6
---

# Diffusion Language Models (확산 언어 모델)

## 개요

**Diffusion Language Model(dLLM)**은 토큰을 왼쪽에서 오른쪽으로 하나씩 생성하는 대신, 노이즈가 섞인 토큰 시퀀스 전체를 여러 번의 denoising 단계로 **병렬로 다듬어** 텍스트를 만드는 모델이다. 이미지 생성에서 쓰이던 확산 모델의 아이디어를 이산 토큰에 적용한 것으로, 자기회귀(Autoregressive, AR) 디코딩의 "토큰당 forward 한 번"이라는 속도 상한을 깨는 것이 핵심 동기다. 2025년 Gemini Diffusion·Mercury 같은 시연을 거쳐 2026년에는 reasoning 지원 상용 API(Mercury 2)와 오픈웨이트 모델(DiffusionGemma)이 나오며 실무 선택지가 됐다.

## AR vs Diffusion

```mermaid
flowchart LR
    subgraph ar["자기회귀 (AR)"]
        A1["The"] --> A2["cat"] --> A3["sat"] --> A4["..."]
    end
    subgraph dif["Diffusion (블록 단위)"]
        D0["[노이즈 × 256]"] -->|"denoise step 1"| D1["The ? sat ? the ?"]
        D1 -->|"step 2"| D2["The cat sat on the mat"]
    end
```

| | Autoregressive LLM | Diffusion LLM |
|---|---|---|
| 생성 단위 | 토큰 1개 / forward | 블록 내 여러 토큰을 한 번에 갱신 |
| 어텐션 | causal (앞 토큰만 봄) | 블록 내 bidirectional |
| 속도 결정 요인 | 출력 길이 × 토큰당 지연 (memory-bound) | denoising 단계 수 × 블록 수 (compute-bound에 가까움) |
| 수정 가능성 | 한 번 생성한 토큰은 고정 | 이후 단계에서 앞서 만든 토큰도 다시 고칠 수 있음 |
| 성숙도 | 학습·서빙·도구 생태계 완비 | 서빙 엔진 지원이 막 생기는 단계 |

## 작동 원리

### 노이즈 방식

- **Masked diffusion**: 토큰을 `[MASK]`로 가리고, 모델이 가려진 위치를 점진적으로 채운다. LLaDA(Nie et al., 2025)가 대표적이며, 처음부터 학습한 8B 규모 dLLM이 같은 규모 AR 모델과 경쟁 가능함을 보였다.
- **Uniform state diffusion**: `[MASK]` 대신 어휘에서 무작위로 뽑은 토큰으로 바꿔 노이즈를 주고, 모델이 원래 토큰을 복원한다. DiffusionGemma가 이 방식을 쓴다.

### 블록 단위 하이브리드 디코딩

긴 출력을 한 번에 확산으로 만들면 품질이 떨어지고 KV cache를 쓸 수 없으므로, 실무 모델은 **블록 확산 + 블록 간 자기회귀**를 결합한다. DiffusionGemma는 256 토큰짜리 canvas를 병렬로 denoise하고, canvas 안의 토큰은 서로와 앞선 KV cache를 모두 보며, 더 긴 출력은 블록을 자기회귀적으로 이어 붙인다. 이전 블록은 KV cache로 재사용되므로 AR 서빙 인프라의 상당 부분을 그대로 쓸 수 있다.

### AR 모델에서 출발하기

dLLM을 처음부터 사전학습하는 대신 **학습된 AR 모델을 확산 목표로 전환**하는 방식이 주류가 되고 있다. DiffusionGemma는 Gemma 4 26B A4B(MoE, 총 약 25B·활성 약 3.8B) post-trained 체크포인트에서 출발해, SFT로 causal 표현을 bidirectional 블록 denoising에 적응시킨 뒤, sampler distillation과 RL로 적은 denoising 단계에서도 품질을 유지하도록 학습했다.

## 대표 모델

| 모델 | 제공 | 형태 | 특징 |
|---|---|---|---|
| LLaDA (2025) | 연구 (GSAI-ML 등) | 오픈 | masked diffusion을 처음부터 학습, 스케일링 가능성 입증 |
| Gemini Diffusion (2025) | Google DeepMind | 실험적 데모 | 대형 랩의 첫 텍스트 확산 모델 시연 |
| Mercury / Mercury 2 (2026-02) | Inception | 상용 API (closed) | Mercury 2는 reasoning 지원 dLLM. 벤더 측정 약 1,000 tok/s (Blackwell) |
| DiffusionGemma (2026-07) | Google DeepMind | 오픈웨이트 (실험적) | Gemma 4 MoE 기반, 256토큰 블록, uniform state diffusion, vLLM 서빙 지원 |

속도·품질 수치는 대부분 벤더 자체 측정이며, 같은 하드웨어·같은 출력 길이 조건의 독립 비교는 아직 드물다.

## 경계 정리

| 개념 | 관계 |
|---|---|
| [[AI/Engineering/Loop_Engineering/Serving_Engineering/Speculative_Decoding\|Speculative_Decoding]] | AR 모델을 유지한 채 draft로 여러 토큰을 미리 제안하고 검증해 가속한다. dLLM은 생성 방식 자체를 바꾼다. 둘 다 "forward당 여러 토큰"을 노린다는 점에서 경쟁 관계 |
| [[AI/Engineering/Model_Engineering/Model_Types/Large_Language_Models\|Large_Language_Models]] | 이 위키의 LLM 설명은 decoder-only AR을 전제로 한다. dLLM은 같은 Transformer 백본을 쓰되 어텐션 마스크와 학습 목표가 다르다 |
| [[AI/Engineering/Loop_Engineering/Serving_Engineering/Constrained_Decoding\|Constrained_Decoding]] | FSM·문법 마스크는 왼쪽→오른쪽 생성을 전제로 설계됐다. 블록 병렬 생성에서 문법 제약을 거는 방법은 아직 연구 단계 |

## 언제 고려하는가

- **지연이 최우선인 대화형·코드 보완**: 사용자 체감 속도가 핵심이고, 프런티어 AR 모델 대비 약간의 품질 차이를 감수할 수 있을 때.
- **수정·채우기(infilling) 작업**: 문서 중간 수정, 코드 빈칸 채우기처럼 양방향 문맥이 자연스러운 작업.
- **주의할 점**: 긴 출력에서 AR 대비 일관성, 구조화 출력·도구 호출 형식 준수, 서빙 엔진·양자화·관측 도구 지원 범위를 자기 워크로드로 먼저 검증한다.

## AI Engineering에서의 역할

dLLM은 "출력 길이에 비례하는 지연"이라는 AR의 구조적 제약을 바꾼다. 아직 생태계가 얇아 범용 기본값이 되기는 이르지만, 지연 예산이 빡빡한 경로에서는 모델 선택지의 축이 하나 늘어난 것이다. 평가 시에는 품질 벤치마크와 함께 **같은 하드웨어에서의 end-to-end 지연과 토큰당 비용**을 비교해야 한다.

## 관련 개념
[[AI/Engineering/Model_Engineering/Model_Types/Large_Language_Models|Large_Language_Models]] · [[AI/Engineering/Loop_Engineering/Serving_Engineering/Speculative_Decoding|Speculative_Decoding]] · [[AI/Engineering/Loop_Engineering/Serving_Engineering/Inference_Internals|Inference_Internals]] · [[AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model_Architectures_and_MoE]] · [[AI/Engineering/Loop_Engineering/Serving_Engineering/Constrained_Decoding|Constrained_Decoding]]

## 출처
- Nie et al. (2025) "Large Language Diffusion Models" (LLaDA) — [arXiv:2502.09992](https://arxiv.org/abs/2502.09992)
- Google DeepMind "Gemini Diffusion" — [deepmind.google](https://deepmind.google/models/gemini-diffusion/)
- Google DeepMind (2026-07-31) "DiffusionGemma Technical Report" — [arXiv:2608.00146](https://arxiv.org/abs/2608.00146)
- Google Developers Blog "DiffusionGemma: The Developer Guide" — [developers.googleblog.com](https://developers.googleblog.com/en/diffusiongemma-the-developer-guide/)
- Google AI for Developers "Diffusion in Text Generation Explained" — [ai.google.dev](https://ai.google.dev/gemma/docs/diffusiongemma/explained)
- Inception (2026-02-24) "Mercury 2" 발표 — [businesswire.com](https://www.businesswire.com/news/home/20260224034496/en)
