---
order: 2
aliases:
  - ai/engineering/loop_engineering/serving_engineering/speculative_decoding
  - ai/engineering/operations_engineering/serving_engineering/speculative_decoding
---

# Speculative Decoding (추측 디코딩)

## 개요

**Speculative Decoding**은 Draft 모델이 토큰을 미리 예측하고 Target 모델이 일괄 검증하는 기법이다. 정확한 검증·보정 알고리즘을 사용하면 Target의 출력 분포를 보존하면서 지연시간을 줄일 수 있다. 속도 이득은 수락률과 워크로드에 따라 달라진다. [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals|Inference_Internals]]가 메모리 관리에 집중한다면, 이 기법은 Decode 단계의 순차성을 줄인다.

## 작동 원리

```
기존 Autoregressive 생성:
  "The" → "cat" → "sat" → "on"
  (한 번에 토큰 1개, Target 모델 메모리 로드 4회)

Speculative Decoding:
  Draft 모델: "The cat sat on" (후보 토큰 4개 생성)
  Target 모델: 4개를 한 번에 병렬 검증 (단일 forward pass)
  → 검증 통과한 토큰만 채택, 첫 불일치 지점부터 Target이 직접 생성
  → 정확한 수락·보정으로 Target 모델 단독 생성의 출력 분포 보존
```

정확한 speculative sampling은 단순 검증만이 아니라 수락 확률과 거절 시 보정 분포를 사용해 Target 모델 단독 생성의 **출력 분포**를 보존한다. 동일한 분포가 매번 동일한 출력 문자열을 뜻하지는 않는다. Decode 단계가 메모리 대역폭에 의해 병목이 걸린다는 점([[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals|Inference_Internals]] 참고)을 이용해 여러 후보 토큰을 병렬 검증한다.

## 수락률(Acceptance Rate)이 성능을 좌우한다

```
제안된 Draft 토큰 중 검증 알고리즘이 수락하는 비율 = 수락률

수락률이 높을 때: Draft가 대부분 맞춤 → 한 번에 여러 토큰 확정 → 속도 향상 극대화
수락률이 낮을 때: Draft 예측이 자주 틀림 → 검증만 하고 폐기 → Draft 생성 비용만 추가되고 이득 적음

→ Draft 모델 선택·설계의 핵심 목표는 "작으면서도 Target과 예측이 잘 일치하는" 모델을 찾는 것
```

## 주요 변형

| 기법                                | 핵심 아이디어                                                                    | 특징                                                                                                 |
| ----------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **SpecInfer**                       | 트리 구조로 여러 추측 경로를 동시에 제시                                         | 단일 선형 시퀀스보다 수락 기회 자체가 늘어남                                                         |
| **Medusa**                          | 별도의 작은 Draft 모델 없이, Target 모델에 여러 개의 추가 예측 head를 부착       | 여러 head가 여러 미래 위치의 토큰을 동시에 병렬 예측                                                 |
| **EAGLE**                           | Target 모델의 마지막 hidden state를 재사용하는 특화 draft head                   | 단순 토큰 재사용보다 문맥 정보를 더 잘 보존해 수락률 향상                                            |
| **EAGLE-3**                         | 여러 레이어의 hidden state를 결합하고 트리 기반 추측·학습 방식을 개선            | 이전 세대(EAGLE/EAGLE-2) 대비 수락률과 속도 향상 폭이 더 큼                                          |
| **DFlash**                          | 경량 블록 디퓨전 어댑터에 target 문맥 특징을 주입해 토큰 블록을 병렬 draft 생성  | 병렬 draft로 무손실 speculative decoding 가속 ([arXiv:2602.06036](https://arxiv.org/abs/2602.06036)) |
| **DSpark**                          | 반자기회귀 drafter + 토큰 신뢰도·부하 기반 검증 길이 동적 조절                   | 뒤쪽 토큰 수락률 저하와 검증 낭비 완화 ([arXiv:2607.05147](https://arxiv.org/abs/2607.05147))        |
| **n-gram / Prompt Lookup Decoding** | 별도 모델 없이, 입력 프롬프트 안에서 n-gram이 반복되는 패턴을 그대로 추측에 사용 | 코드 편집·문서 요약처럼 입력과 출력이 많이 겹치는 태스크에서 매우 저렴하게 효과적                    |

## 프로덕션 현황

```
- vLLM, SGLang, TensorRT-LLM에 기본 내장 — 별도 구현 없이 설정 플래그로 활성화
- Draft 길이와 설정은 모델·서빙 엔진·워크로드에 따라 조정
- 정확한 speculative sampling: Target의 출력 분포를 보존
```

## 언제 효과적인가

```
효과 높음:
  - Draft-Target 간 수락률이 높은 도메인 (코드 자동완성, 반복 패턴이 많은 텍스트)
  - 메모리 대역폭이 병목인 상황(짧은 배치, 긴 시퀀스)

효과 낮음:
  - 창의적 생성처럼 Draft가 Target의 선택을 예측하기 어려운 태스크
  - 이미 GPU가 연산 집약적으로 포화된 상황(Prefill 위주 워크로드)에서는 이득이 제한적
```

## 관련 개념

[[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving_Engineering]] · [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals|Inference_Internals]] · [[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Model_Distillation|Model_Distillation]] · [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion_Language_Models]]

## AI Engineering에서의 역할

정확한 speculative sampling은 Target의 출력 분포를 보존할 수 있지만, Draft 계산과 검증의 추가 비용 때문에 항상 빨라지는 것은 아니다. 실제 요청 분포와 부하에서 latency와 throughput을 측정해야 한다.

## 출처

- Leviathan et al. (2023) "Fast Inference from Transformers via Speculative Decoding" — [arXiv:2211.17192](https://arxiv.org/abs/2211.17192)
- Miao et al. (2023) "SpecInfer: Accelerating Generative LLM Serving with Speculative Inference and Token Tree Verification" — [arXiv:2305.09781](https://arxiv.org/abs/2305.09781)
- Cai et al. (2024) "Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads" — [arXiv:2401.10774](https://arxiv.org/abs/2401.10774)
- Li et al. (2024/2025) "EAGLE" / "EAGLE-3" — [arXiv:2401.15077](https://arxiv.org/abs/2401.15077), [arXiv:2503.01840](https://arxiv.org/abs/2503.01840)
- "Speculative Decoding: 2-3x Faster LLM Inference" (2026) — [blog.premai.io](https://blog.premai.io/speculative-decoding-2-3x-faster-llm-inference-2026/)
- "DFlash: Block Diffusion for Flash Speculative Decoding" (2026) — [arXiv:2602.06036](https://arxiv.org/abs/2602.06036)
- "DSpark: Confidence-Scheduled Speculative Decoding with Semi-Autoregressive Generation" (2026) — [arXiv:2607.05147](https://arxiv.org/abs/2607.05147)
