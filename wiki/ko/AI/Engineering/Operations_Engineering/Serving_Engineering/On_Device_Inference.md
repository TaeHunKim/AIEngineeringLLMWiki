---
order: 5
aliases:
  - ai/engineering/loop_engineering/serving_engineering/on_device_inference
  - ai/engineering/operations_engineering/serving_engineering/on_device_inference
---

# On-Device Inference (온디바이스·엣지 추론)

## 개요

**On-Device Inference**는 LLM을 데이터센터 GPU가 아니라 노트북·스마트폰·엣지 보드에서 직접 실행하는 것이다. 동기는 세 가지다. **프라이버시**(데이터가 기기를 떠나지 않음), **지연시간·가용성**(네트워크 왕복과 장애가 없음), **비용**(요청당 API 비용이 0에 가까움). 0.5B~14B 규모 Small Language Model(SLM)과 4-bit 양자화가 성숙하면서, 항상 켜져 있는 에이전트의 일부 작업을 로컬로 내리는 설계가 현실적인 선택지가 되었다.

[[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals|Inference_Internals]]와 [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Distributed_Serving|Distributed_Serving]]이 데이터센터에서 처리량을 극대화하는 서빙을 다룬다면, 이 문서는 **단일 사용자·제한된 전력·열 예산** 아래에서의 서빙을 다룬다. 목표 지표가 처리량(tok/s/GPU)에서 **지속 가능한 지연시간과 에너지(J/token)** 로 바뀐다.

## 제약 조건

| 제약          | 데이터센터     | 온디바이스                                            |
| ------------- | -------------- | ----------------------------------------------------- |
| 메모리        | 80~192GB HBM   | 8~32GB 공유 메모리(OS·앱과 공유)                      |
| 메모리 대역폭 | 수 TB/s        | 수십~백수십 GB/s — decode 속도의 상한                 |
| 전력·열       | 랙 냉각        | 수 W, 수동 냉각 — **지속 부하 시 thermal throttling** |
| 동시성        | 수백 요청 배치 | 대개 1                                                |

decode는 매 토큰마다 가중치 전체를 읽으므로 **tok/s ≈ 메모리 대역폭 / 모델 크기(바이트)** 에 가깝다. 그래서 온디바이스에서는 파라미터 수보다 **양자화된 바이트 크기**가 속도를 결정한다.

## 모델·포맷 선택

- **모델 크기**: 1~4B는 휴대폰, 7~14B는 노트북급이 일반적인 경계다. 에이전트의 분류·추출·짧은 도구 호출은 작은 모델로 충분한 경우가 많다(→ [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model_Architectures_and_MoE]]의 SLM-for-Agents).
- **MoE**: 총 파라미터는 메모리를, 활성 파라미터는 decode 속도를 결정한다. 메모리가 충분하면 MoE가 같은 속도에서 더 높은 품질을 준다.
- **양자화**: 4-bit(Q4 계열 GGUF, AWQ/GPTQ)가 사실상 기본이다. 세부는 [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]] 참고.
- **런타임**: llama.cpp(GGUF, CPU/GPU/일부 NPU 백엔드), Apple MLX(Apple Silicon 통합 메모리), ExecuTorch(PyTorch 모바일·엣지), 벤더 NPU SDK. 같은 모델이라도 런타임·백엔드에 따라 성능 차이가 크다.

## CPU · GPU · NPU — 단계별로 다르다

NPU가 항상 빠르다는 가정은 틀릴 수 있다. 연구 결과는 **워크로드 단계와 측정 지표에 따라 답이 다르다**는 것을 보여준다.

| 연구                           | 설정                                                                              | 결과                                                                                                                                                                      |
| ------------------------------ | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prieto & Abad (2025) [1]       | Intel/ARM CPU, NVIDIA GPU, RaiderChip NPU, SLM                                    | 전용 백엔드가 범용 CPU를 앞서고 NPU가 성능·EDP(에너지-지연 곱) 모두 최상. 저전력 ARM CPU는 에너지 기준으로 경쟁력 있음                                                    |
| Li et al. (2026) [2]           | Snapdragon 8 Gen 3, llama.cpp, Q4_0 3~8B                                          | **Prefill은 CPU가 NPU보다 최대 1.6배 빠름**. Decode에서 NPU의 행렬 연산은 1.55~1.67배 빠르지만 end-to-end 이득은 1.05~1.2배. 전부 NPU로 오프로드하면 에너지 최대 51% 증가 |
| Edge sustained load (2026) [3] | Qwen 2.5 1.5B 4-bit, iPhone 16 Pro / Galaxy S24 Ultra / Pi 5+Hailo-10H / RTX 4050 | iPhone은 2회 반복 만에 처리량이 절반 가까이 감소, S24 Ultra는 OS가 GPU 주파수 하한에 걸어 추론이 중단. Hailo-10H는 6.9 tok/s를 2W 미만으로 편차 없이 유지                 |

실무 함의:

- **Prefill(긴 프롬프트 처리)과 decode를 다른 백엔드에 배치**하는 이종 스케줄링이 단일 백엔드보다 나을 수 있다.
- **벤치마크는 지속 부하로 측정**해야 한다. 첫 1~2회 실행의 peak 수치는 열 제한 이후 성능을 대표하지 않는다. 항상 켜진 에이전트는 바로 이 지속 부하 조건이다.
- 에너지 지표(J/token)를 함께 보지 않으면 "빠르지만 배터리를 태우는" 구성을 고르게 된다.

## 플랫폼 런타임과 온디바이스 에이전트

모바일 OS와 칩 벤더가 제공하는 런타임은 모델 배포·하드웨어 가속을 대신 처리한다.

| 스택                                  | 대상                                     | 특징                                                                                                                                                    |
| ------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **LiteRT-LM** (Google AI Edge)        | Android, Linux, macOS, Raspberry Pi, NPU | Gemma 4 E2B/E4B 등 실행. 2·4비트 가중치와 메모리 매핑 per-layer embedding으로 E2B를 일부 기기에서 1.5GB 미만에 구동. CLI·Python 바인딩과 도구 호출 지원 |
| **Apple Foundation Models framework** | iOS·iPadOS·macOS 26+                     | OS 내장 약 3B 온디바이스 모델을 Swift API로 호출. `@Generable` 타입으로 guided generation, 도구 호출 지원. 앱이 모델을 번들할 필요 없음                 |
| **Android AICore / Gemini Nano**      | 지원 Android 기기                        | OS가 관리하는 시스템 모델을 앱이 공유                                                                                                                   |

LiteRT-LM은 Gemma 4 E2B에서 Raspberry Pi 5 CPU 기준 prefill 133·decode 7.6 tok/s, Qualcomm Dragonwing IQ8 NPU에서 prefill 3,700·decode 31 tok/s를 보고했다 — prefill은 NPU에서 크게 빨라지지만 decode는 대역폭에 묶여 차이가 작다는 위 연구 결과와 같은 모양이다.

Google은 2026-04 Gemma 4 E2B/E4B로 다단계 에이전트 워크플로를 기기 안에서 실행하는 "Agent Skills"를 AI Edge Gallery에 공개했고, Apple Foundation Models framework도 앱이 정의한 도구를 온디바이스 모델이 호출하게 한다. 작은 모델은 긴 도구 목록에서 선택 정확도가 급격히 떨어지므로, 작업별로 소수의 도구만 노출하고 출력 형식은 guided generation으로 강제하며([[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Constrained_Decoding|Constrained_Decoding]]), 계획·분기 일부는 앱 코드로 고정하는 것이 안정적이다.

## 로컬 + 클라우드 하이브리드

대부분의 프로덕션 설계는 전부 로컬도 전부 클라우드도 아닌 **라우팅**이다.

```
요청 ─▶ 로컬 라우터(SLM)
          ├─ 개인 데이터 처리·분류·짧은 응답 ─▶ 온디바이스 모델
          ├─ 로컬 모델 확신도 낮음 / 긴 추론 ─▶ 클라우드 모델 (최소한의 컨텍스트만 전송)
          └─ 오프라인 ─▶ 온디바이스 모델 (기능 축소 모드)
```

- 라우팅 기준(복잡도·확신도·데이터 민감도)은 [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity_Aware_Model_Routing]]과 같은 원리다.
- 클라우드로 보낼 때 **무엇을 보내는지**가 프라이버시 설계의 핵심이다. 로컬에서 요약·마스킹한 뒤 필요한 부분만 보낸다.
- 로컬 모델과 클라우드 모델의 출력 형식이 달라지지 않도록 같은 schema·도구 계약을 쓰고, 둘 다 같은 평가셋으로 회귀 테스트한다.

## 생성 방식이 바꾸는 계산

저동시성 환경은 AR decode가 메모리 대역폭에 묶이고 연산이 남는 전형적인 상황이다. 그래서 여러 토큰을 한 번에 확정하는 [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Speculative_Decoding|Speculative_Decoding]]과 [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion_Language_Models]]의 이득이 데이터센터보다 로컬에서 더 크게 나타난다. 다만 DiffusionGemma 발표는 통합 메모리 구조의 Apple Silicon에서는 같은 가속이 나오지 않을 수 있다고 명시한다.

## 운영 고려사항

- **모델 배포·업데이트**: 수 GB 모델 파일의 다운로드·버전 관리·롤백. 앱 업데이트와 모델 업데이트를 분리한다.
- **관찰가능성**: 기기 내 추론은 서버 trace가 남지 않는다. 프라이버시 정책 안에서 지연·실패·폴백 비율 같은 집계 지표만 수집한다(→ [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability_and_Tracing]]).
- **보안**: 가중치가 기기에 있으므로 추출될 수 있다고 가정한다. 시스템 프롬프트·도구 권한에 비밀을 넣지 않는다.

## 관련 개념

[[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving_Engineering]] · [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals|Inference_Internals]] · [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]] · [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model_Architectures_and_MoE]] · [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion_Language_Models]] · [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity_Aware_Model_Routing]] · [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Speculative_Decoding|Speculative_Decoding]]

## 출처

- **[1]** Prieto & Abad (2025) "Edge Deployment of Small Language Models, a comprehensive comparison of CPU, GPU and NPU backends" — [arXiv:2511.22334](https://arxiv.org/abs/2511.22334)
- **[2]** Li, Qi & Chen (2026) "When NPUs Are Not Always Faster: A Stage-Level Analysis of Mobile LLM Inference" — [arXiv:2605.27435](https://arxiv.org/abs/2605.27435)
- **[3]** (2026) "LLM Inference at the Edge: Mobile, NPU, and GPU Performance Efficiency Trade-offs Under Sustained Load" — [arXiv:2603.23640](https://arxiv.org/abs/2603.23640)
- Google (2026-06-10) "DiffusionGemma: 4x faster text generation" — [blog.google](https://blog.google/innovation-and-ai/technology/developers-tools/diffusion-gemma-faster-text-generation/)
- llama.cpp — [github.com/ggml-org/llama.cpp](https://github.com/ggml-org/llama.cpp) · MLX — [github.com/ml-explore/mlx](https://github.com/ml-explore/mlx) · ExecuTorch — [pytorch.org/executorch](https://pytorch.org/executorch)
- Google Developers Blog (2026-04-02) "Bring state-of-the-art agentic skills to the edge with Gemma 4" — [developers.googleblog.com](https://developers.googleblog.com/bring-state-of-the-art-agentic-skills-to-the-edge-with-gemma-4/)
- Google AI Edge "LiteRT-LM: Gemma 4" — [developers.google.com](https://developers.google.com/edge/litert-lm/models/gemma-4)
- Apple Developer "Foundation Models" — [developer.apple.com](https://developer.apple.com/documentation/foundationmodels)
