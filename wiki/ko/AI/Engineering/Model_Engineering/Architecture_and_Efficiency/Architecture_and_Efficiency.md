---
order: 0
aliases:
  - ai/engineering/model_engineering/architecture_and_efficiency
---

# Architecture and Efficiency (아키텍처와 효율)

## 개요

**Architecture and Efficiency**는 모델이 입력을 얼마나 효율적으로 표현하고 연산하는지를 결정하는 구조적 선택을 다룬다. Tokenization은 텍스트를 모델이 처리할 단위로 바꾸는 첫 단계이고, Model Architectures and MoE는 Dense/MoE와 롱컨텍스트 구조로 지식 용량과 토큰당 비용을 결정하며, Quantization은 학습이 끝난 가중치를 더 적은 비트로 압축해 서빙 비용을 낮춘다. Diffusion Language Models는 토큰을 순차 생성하는 대신 블록 단위로 병렬 복원하는 다른 생성 방식을 다룬다. 셋 모두 모델이 "무엇을 배우는가"가 아니라 "그것을 어떻게 담고 계산하는가"를 다룬다는 공통점이 있다.

## 하위 문서

| 문서                                                                                                                                           | 내용                                                                                          |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Tokenization\|Tokenization]]                                                 | BPE/WordPiece/SentencePiece, 어휘 크기 트레이드오프, 다국어·한국어 토큰 효율                  |
| [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE\|Model_Architectures_and_MoE]]                   | Dense vs MoE, RoPE/YaRN 롱컨텍스트, Hybrid SSM, MLA/NSA/DSA·mHC, SLM-for-Agents               |
| [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization\|Quantization]]                                                 | INT8/INT4/FP8/FP4 양자화, GPTQ/AWQ/GGUF                                                       |
| [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models\|Diffusion_Language_Models]]                       | Masked/Block Diffusion, 병렬 디노이징, DiffusionGemma·Mercury, AR 대비 지연-품질 트레이드오프 |
| [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Neural_Memory_and_Test_Time_Training\|Neural_Memory_and_Test_Time_Training]] | Test-Time Training(TTT·In-Place TTT), Google Titans/MIRAS, DeepSeek Engram 조건부 메모리      |

## 관련 개념

[[ko/AI/Engineering/Model_Engineering/Model_Engineering|Model Engineering]] · [[ko/AI/Engineering/Model_Engineering/Model_Types/Model_Types|Model Types]] · [[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Training_and_Tuning|Training and Tuning]] · [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving_Engineering]]
