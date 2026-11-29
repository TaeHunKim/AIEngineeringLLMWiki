---
order: 5
---

# On-Device Inference (온디바이스 추론)

## 개요

**On-Device Inference**는 LLM을 클라우드 GPU가 아니라 스마트폰·노트북·임베디드 보드 같은 사용자 기기에서 직접 실행하는 것이다. 수 GB 메모리에 들어가는 소형 모델(SLM), 저비트 양자화, 기기별 런타임(LiteRT-LM, Apple Foundation Models, llama.cpp, MLX)이 성숙하면서, 2026년에는 단순 텍스트 생성을 넘어 **도구 호출을 포함한 에이전트 워크플로**까지 기기 안에서 돌리는 사례가 나오고 있다.

## 왜 온디바이스인가

| 동기 | 설명 |
|---|---|
| 프라이버시 | 메시지·사진·건강 데이터가 기기 밖으로 나가지 않는다. 규제 데이터 처리의 가장 단순한 해법 |
| 지연 | 네트워크 왕복이 없어 첫 토큰이 빠르고, 오프라인에서도 동작 |
| 비용 | 추론 비용이 사용자 하드웨어로 옮겨져 요청당 서버 비용이 0에 가깝다 |
| 가용성 | 서버 장애·rate limit과 무관 |

대가는 **모델 크기와 품질**이다. 기기 메모리·전력·발열 제약 때문에 수십억 파라미터 이하 모델을 저비트로 돌려야 하므로, 프런티어 클라우드 모델이 하는 복잡한 추론을 그대로 기대할 수 없다.

## 주요 스택

| 스택 | 대상 | 특징 |
|---|---|---|
| **LiteRT-LM** (Google AI Edge) | Android, Linux, macOS, Raspberry Pi, NPU | Gemma 4 E2B/E4B 등 실행. 2·4비트 가중치, 메모리 매핑 per-layer embedding으로 E2B를 일부 기기에서 1.5GB 미만에 구동. CLI·Python 바인딩과 도구 호출 지원 |
| **Apple Foundation Models framework** | iOS·iPadOS·macOS 26+ | OS에 내장된 약 3B 온디바이스 모델을 Swift API로 호출. `@Generable` 타입으로 guided generation(구조화 출력), 도구 호출 지원. 앱이 모델을 번들할 필요 없음 |
| **Android AICore / Gemini Nano** | 지원 Android 기기 | OS가 관리하는 시스템 모델을 앱이 공유 |
| **llama.cpp (GGUF)** | CPU·Metal·CUDA·Vulkan 등 범용 | 가장 넓은 하드웨어·모델 지원, 다양한 양자화 포맷 |
| **MLX** | Apple Silicon | 통합 메모리를 활용하는 Apple의 배열 프레임워크, 연구·로컬 실행 |
| **ONNX Runtime GenAI / ExecuTorch** | 크로스 플랫폼 모바일·엣지 | 기존 모바일 ML 파이프라인과 통합 |

실측 예로, LiteRT-LM은 Gemma 4 E2B에서 Raspberry Pi 5 CPU 기준 prefill 133·decode 7.6 tok/s, Qualcomm Dragonwing IQ8 NPU에서 prefill 3,700·decode 31 tok/s를 보고했다. **prefill은 NPU·GPU에서 크게 빨라지지만 decode는 메모리 대역폭에 묶여** 기기 간 차이가 작다는 점이 온디바이스 성능의 전형적 모습이다([[AI/Engineering/Loop_Engineering/Serving_Engineering/Inference_Internals|Inference_Internals]]의 memory-bound decode와 같은 원리).

## 온디바이스 에이전트

Google은 2026-04 Gemma 4 E2B/E4B로 다단계 에이전트 워크플로를 기기 안에서 실행하는 "Agent Skills"를 AI Edge Gallery에 공개했고, Apple Foundation Models framework는 앱이 정의한 도구를 온디바이스 모델이 호출하게 한다. 설계 포인트:

- **도구 수와 스키마를 최소화**: 작은 모델은 긴 도구 목록에서 선택 정확도가 급격히 떨어진다. 작업별로 소수의 도구만 노출하고, 출력은 guided generation으로 형식을 강제한다([[AI/Engineering/Loop_Engineering/Serving_Engineering/Constrained_Decoding|Constrained_Decoding]]).
- **결정론적 단계는 코드로**: 계획·분기 일부를 앱 코드로 고정하고 모델은 이해·추출·요약에 집중시키면 소형 모델로도 안정적이다.
- **클라우드 승격 경로**: 기기 모델이 확신이 낮거나 작업이 복잡하면 사용자 동의 하에 클라우드 모델로 넘긴다.

## 클라우드-엣지 분할 패턴

```mermaid
flowchart LR
    U[사용자 요청] --> R{"온디바이스 라우터<br/>민감도·난이도·연결 상태"}
    R -->|"개인 데이터, 짧은 작업, 오프라인"| D["온디바이스 SLM"]
    R -->|"복잡한 추론, 긴 컨텍스트"| C["클라우드 LLM"]
    D -->|"확신 낮음 → 승격 (동의 필요)"| C
```

라우팅 기준은 [[AI/Engineering/Loop_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity_Aware_Model_Routing]]과 같지만, 온디바이스에서는 **데이터 민감도와 연결 상태**가 비용만큼 중요한 기준이 된다. Apple의 Private Cloud Compute처럼 승격된 요청도 검증 가능한 격리 환경에서 처리하는 설계가 프라이버시 약속을 유지하는 방법이다.

## 운영 고려사항

- **모델 배포·업데이트**: 앱 번들에 넣으면 앱 크기가 수 GB 늘고, 별도 다운로드는 첫 실행 경험을 해친다. OS 내장 모델은 이 문제를 없애지만 모델 버전을 앱이 통제하지 못한다.
- **평가**: 같은 모델이라도 양자화 포맷·런타임·기기별로 출력이 달라진다. 목표 기기 군에서 회귀 평가를 돌린다([[AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]]).
- **관측**: 서버 로그가 없으므로 프라이버시를 지키는 범위에서 지연·실패율·승격 비율 같은 집계 지표만 수집한다.
- **전력·발열**: 긴 decode는 배터리와 발열 제약에 걸린다. 출력 길이 상한과 백그라운드 실행 정책을 둔다.

## AI Engineering에서의 역할

온디바이스 추론은 서빙 엔지니어링의 축을 "GPU 클러스터 처리량"에서 "기기 메모리·전력 안의 지연과 품질"로 옮긴다. 소형 모델의 성능 향상과 OS 수준 모델 내장으로, 프라이버시·지연이 중요한 기능은 기기에서, 복잡한 추론은 클라우드에서 처리하는 **하이브리드 구성**이 기본 아키텍처가 되고 있다.

## 관련 개념
[[AI/Engineering/Loop_Engineering/Serving_Engineering/Serving_Engineering|Serving_Engineering]] · [[AI/Engineering/Loop_Engineering/Serving_Engineering/Inference_Internals|Inference_Internals]] · [[AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]] · [[AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model_Architectures_and_MoE]] · [[AI/Engineering/Loop_Engineering/Serving_Engineering/Constrained_Decoding|Constrained_Decoding]] · [[AI/Engineering/Loop_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity_Aware_Model_Routing]]

## 출처
- Google Developers Blog (2026-04-02) "Bring state-of-the-art agentic skills to the edge with Gemma 4" — [developers.googleblog.com](https://developers.googleblog.com/bring-state-of-the-art-agentic-skills-to-the-edge-with-gemma-4/)
- Google AI Edge "LiteRT-LM: Gemma 4" — [developers.google.com](https://developers.google.com/edge/litert-lm/models/gemma-4)
- Apple Machine Learning Research "Apple Intelligence Foundation Language Models Tech Report 2025" — [machinelearning.apple.com](https://machinelearning.apple.com/research/apple-foundation-models-2025-updates)
- Apple Developer "Foundation Models" — [developer.apple.com](https://developer.apple.com/documentation/foundationmodels)
- llama.cpp — [github.com/ggml-org/llama.cpp](https://github.com/ggml-org/llama.cpp)
- MLX — [github.com/ml-explore/mlx](https://github.com/ml-explore/mlx)
