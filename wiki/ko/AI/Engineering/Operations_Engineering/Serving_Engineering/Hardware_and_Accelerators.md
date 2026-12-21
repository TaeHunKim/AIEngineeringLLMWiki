---
order: 6
aliases:
  - ai/engineering/operations_engineering/serving_engineering/hardware_and_accelerators
---

# Hardware and Accelerators

## 개요

LLM serving의 hardware 선택은 연산 성능뿐 아니라 메모리 용량·대역폭·연결망·software 지원의 균형이다. Prefill은 흔히 연산량이 크고 decode는 메모리 접근에 민감하지만, batch 크기와 context 길이에 따라 병목이 달라진다.

## GPU와 메모리

| 계열              | 설계상 특징                                                                  |
| ----------------- | ---------------------------------------------------------------------------- |
| NVIDIA Hopper     | H100·H200에 쓰이는 아키텍처로 Transformer Engine의 FP8·FP16 연산을 지원한다. |
| NVIDIA Blackwell  | Transformer Engine의 미세한 scaling과 FP4 지원을 제공한다.                   |
| NVIDIA Vera Rubin | GPU와 rack-scale interconnect를 결합하고 NVFP4 inference를 지원한다.         |

HBM 용량은 가중치와 KV cache를 얼마나 보관할지, 대역폭은 데이터를 연산기로 얼마나 빨리 공급할지에 영향을 준다. 실제 사용 가능 용량은 runtime과 activation, 동시 요청에 필요한 메모리를 제외하고 산정해야 한다. 수치 형식의 정확도 영향은 [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]]에서 다룬다.

## 특화 가속기와 이기종 배치

NVIDIA Groq 3 LPX는 SRAM 기반 LPU와 Rubin GPU의 HBM을 함께 사용하는 저지연 추론 시스템이다. 특정 제품이 모든 decode 작업을 단독 처리한다고 가정하지 말고 실제 배치 방식을 확인한다. Google Cloud TPU와 AWS Trainium 역시 학습·추론용 가속기이며 지원 프레임워크, 모델과 배포 환경을 함께 평가해야 한다.

Prefill과 decode를 별도 자원에 배치하면 각 단계에 맞게 자원을 할당할 수 있지만 KV cache 전송과 스케줄링 비용이 생긴다. 동일 장치에 유지하는 구성과 비교해 TTFT·TPOT·throughput·비용을 실제 트래픽으로 측정한다.

## 선택 체크리스트

- 모델 가중치와 최대 동시 요청의 KV cache가 메모리에 들어가는가?
- 배포 엔진과 커널이 모델·정밀도·가속기를 지원하는가?
- 장치 간 통신과 prefill/decode 전송이 병목인가?
- 목표 latency에서 전력·임대료·유휴 자원을 포함한 비용이 얼마인가?
- 벤더의 peak 수치와 독립 benchmark의 workload 조건이 실제 사용과 같은가?

## 경계 정리

| 인접 영역                                                                                                 | 구분                                          |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization\|Quantization]]            | 수치 형식과 정확도·메모리 trade-off를 다룬다. |
| [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals\|Inference Internals]] | 단일 서빙 풀의 메모리와 scheduling을 다룬다.  |
| [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Distributed_Serving\|Distributed Serving]] | 다중 장치 배치와 KV 전송을 다룬다.            |
| [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference\|On-Device Inference]] | 모바일·edge의 자원과 열 제약을 다룬다.        |

## 관련 개념

[[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving Engineering]] · [[ko/AI/Engineering/Operations_Engineering/Production_Operations|Production Operations]]

## 출처

- NVIDIA, "Hopper Architecture" — [nvidia.com](https://www.nvidia.com/en-us/data-center/technologies/hopper-architecture/)
- NVIDIA, "Blackwell Architecture" — [nvidia.com](https://www.nvidia.com/en-us/data-center/technologies/blackwell-architecture/)
- NVIDIA, "Vera Rubin Platform" — [nvidia.com](https://www.nvidia.com/en-us/data-center/technologies/rubin/)
- NVIDIA, "Groq 3 LPX" — [nvidia.com](https://www.nvidia.com/en-us/data-center/lpx/)
- Google Cloud, "Tensor Processing Units" — [cloud.google.com](https://cloud.google.com/tpu)
- AWS, "Trainium" — [aws.amazon.com](https://aws.amazon.com/ai/machine-learning/trainium/)
