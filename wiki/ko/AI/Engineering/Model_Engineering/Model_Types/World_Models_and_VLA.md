---
order: 6
aliases:
  - ai/engineering/model_engineering/model_types/world_models_and_vla
---

# World Models & VLA (월드 모델과 Vision-Language-Action)

## 개요

텍스트와 이미지를 이해·생성하는 LLM·VLM을 넘어, **물리 세계의 동역학(dynamics)을 예측하고 로봇·자율 시스템의 연속 모터 행동을 출력하는 모델 계보**가 Physical AI(Embodied AI)의 핵심 모델 유형으로 확립됐다. **VLA (Vision-Language-Action)** 모델이 시각 관찰과 자연어 지시를 직접 제어 명령으로 매핑한다면, **World Model**은 행동에 따른 미래 물리 상태를 시뮬레이션하여 계획·검증·합성 데이터 생성을 가능하게 한다.

## 반응형 VLA에서 World Action Models (WAM)로

초기 VLA 모델(RT-2, OpenVLA [1] 등)은 현재 카메라 프레임과 언어 명령을 입력받아 다음 행동 토큰을 바로 출력하는 **반응형(reactive) 정책**이었다. 이 구조는 물체가 움직이거나 접촉·가림(occlusion)이 발생하는 동적 환경에서 "내 행동이 1초 뒤 세계를 어떻게 바꿀지" 예측하지 못하는 한계가 있다. 이를 보완하기 위해 물리 상태 예측(World Modeling)과 행동 생성을 결합한 **World Action Models (WAM)** 계보가 확산됐다.

```mermaid
flowchart LR
    subgraph CASC["Cascaded WAM (계층 결합)"]
        O1["관찰 + 지시"] --> WM["World Model<br/>미래 프레임·잠재 상태 예측"] --> POL["VLA 정책<br/>모터 액션 생성"]
    end
    subgraph JOINT["Joint WAM (통합 백본)"]
        O2["관찰 + 지시"] --> U["통합 옴니모달 백본<br/>미래 상태 예측 + 액션 동시 생성"]
    end
```

## 연속 행동 공간과 액션 헤드 설계

로봇 관절 제어는 텍스트와 달리 고주파(10~50Hz)·고자유도(DoF) 연속 공간의 문제다.

| 액션 표현 방식                                          | 메커니즘                                                                           | 강점                                                       | 한계                                                               |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------ |
| **이산 액션 토큰화** (초기 RT-2, 기본 OpenVLA)          | 연속 좌표를 256개 빈(bin)으로 양자화해 LLM 어휘 토큰처럼 자기회귀 생성             | 기존 VLM 파이프라인 그대로 재사용                          | 양자화 오차, 다봉 분포(multimodal action) 표현 한계, 자기회귀 지연 |
| **Action Chunking + 병렬 L1 회귀** (OpenVLA-OFT [2])    | 미래 $K$스텝 액션 덩어리를 병렬 디코딩 + 연속 회귀 헤드로 예측                     | 추론 속도 대폭 향상, 부드러운 궤적                         | 고복잡 양손 조작에서의 다봉 분포 한계                              |
| **Flow Matching / Diffusion Action Head** ($\pi_0$ [3]) | VLM 백본의 문맥 표현을 조건으로 연속 액션 청크를 Flow Matching/디퓨전으로 디노이징 | 부드러운 연속 제어, 양손·정밀 조작에서 다봉 분포 표현 우수 | 스텝별 디노이징 연산 관리 필요                                     |

## System 1 / System 2 이중 아키텍처

실시간 로봇 제어는 **긴 지평선의 추론(수 초 단위)**과 **안정적인 저수준 모터 제어(밀리초 단위)**를 동시에 요구한다. 단일 대형 모델로 두 주기를 모두 처리하면 제어 주파수가 떨어지므로, 인지과학의 이중 처리 구조를 본뜬 **System 1 / System 2 분리 아키텍처**가 실무 표준으로 자리잡았다.

- **System 2 (느린 고수준 추론)**: 대형 VLM 또는 Embodied Reasoning 모델(예: Cosmos-Reason1 [6], Gemini Robotics-ER)이 장면 이해, 작업 분해, 공간·물리 상식 추론, 실패 복구 계획을 저주파로 수행한다.
- **System 1 (빠른 저수준 제어)**: 경량 VLA/Flow Matching 정책이 System 2의 중간 지시나 잠재 목표를 조건으로 고주파 모터 제어 명령을 출력한다.

## 핵심 엔지니어링 과제

1. **Embodiment Gap (형태 격차)**: 로봇마다 관절 자유도, 그리퍼 형상, 카메라 시점, 제어 주파수가 다르다. 범용 파운데이션 정책을 새 하드웨어에 이식하기 위해 **Cross-Embodiment 학습**($\pi_0$·$\pi_{0.5}$ [4]), 소량 시연 데이터 기반 어댑테이션(OpenVLA-OFT [2]), 또는 시뮬레이션 기반 RL 파인튜닝이 사용된다.
2. **물리 데이터 부족과 월드 모델 데이터 팩토리**: 실제 로봇 원격조작(teleoperation) 데이터는 수집 비용이 매우 높다. **NVIDIA Cosmos** [5] 같은 물리 기반 World Foundation Model은 텍스트·비디오·행동 조건으로 물리 법칙을 따르는 합성 환경 영상과 Sim2Real 변환 데이터를 대량 생성해 정책 학습과 사전 안전 검증(policy evaluation)을 가속한다.
3. **실시간 안전과 지연 제약**: 텍스트 환각과 달리 물리 에이전트의 오동작은 장비 파손·인명 사고로 직결된다. 하드웨어 수준의 토크·속도 제한기(safety controller), 저지연 온디바이스 추론([[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference|On_Device_Inference]]), 배포 전 월드 모델 시뮬레이션 검증이 필수다.

## 주요 생태계 지형

| 계열                                    | 주체                  | 핵심 특징                                                                                                                       |
| --------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **OpenVLA / OpenVLA-OFT**               | Stanford / 오픈소스   | 7B 오픈웨이트 VLA [1], 병렬 디코딩·액션 청킹·연속 회귀 최적화 파인튜닝 레시피(OFT) [2]                                          |
| **$\pi_0$ / $\pi_{0.5}$ / $\pi_{0.7}$** | Physical Intelligence | VLM + Flow Matching 액션 헤드 [3], 이종 데이터 공동 학습을 통한 오픈월드 일반화 [4] 및 제어 가능성 확장                         |
| **Cosmos / GR00T**                      | NVIDIA                | Physical AI용 World Foundation Model 플랫폼(Cosmos [5], Cosmos-Reason1 [6], 옴니모달 Cosmos 3 [7])과 휴머노이드 파운데이션 모델 |
| **Gemini Robotics**                     | Google DeepMind       | Embodied Reasoning(System 2)과 저수준 실행 정책(System 1)을 결합한 멀티모달 로봇 모델군                                         |

## 경계 정리

| 문서                                                                                                | 다루는 것                                                                     |
| --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| **본 문서 (World_Models_and_VLA)**                                                                  | 물리 동역학 예측(World Models)과 로봇 연속 제어(VLA/WAM) 모델 아키텍처·생태계 |
| [[ko/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Models\|Multimodal_Models]]            | 이미지·오디오·비디오 이해·생성용 VLM/멀티모달 모델 일반                       |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents\|Computer_Use_Agents]] | 물리 세계가 아닌 디지털 화면·GUI를 조작하는 소프트웨어 에이전트               |
| [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments\|RL_Environments]]           | 검증 가능한 보상 기반 강화학습 훈련 환경 설계                                 |

## AI Engineering에서의 역할

World Models와 VLA는 AI Engineering의 출력 공간을 "토큰·API 호출"에서 **시공간 물리 시뮬레이션과 연속 제어**로 확장한다. 디지털 에이전트에서 축적된 멀티모달 사전학습, 합성 데이터 큐레이션, System 1/2 계층화, 시뮬레이션 기반 평가([[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|RL_Environments]]) 패턴이 물리 세계로 그대로 전이되는 접점이다.

## 관련 개념

[[ko/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Models|Multimodal_Models]] · [[ko/AI/Engineering/Model_Engineering/Model_Types/Large_Language_Models|Large_Language_Models]] · [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion_Language_Models]] · [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|RL_Environments]] · [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference|On_Device_Inference]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents|Computer_Use_Agents]]

## 출처

- **[1]** Kim et al. (2024) "OpenVLA: An Open-Source Vision-Language-Action Model" — [arXiv:2406.09246](https://arxiv.org/abs/2406.09246)
- **[2]** Kim, Finn & Liang (2025) "Fine-Tuning Vision-Language-Action Models: Optimizing Speed and Success (OpenVLA-OFT)" — [arXiv:2502.19645](https://arxiv.org/abs/2502.19645)
- **[3]** Black et al. (Physical Intelligence, 2024) "π₀: A Vision-Language-Action Flow Model for General Robot Control" — [arXiv:2410.24164](https://arxiv.org/abs/2410.24164)
- **[4]** Physical Intelligence (2025) "π₀.₅: a Vision-Language-Action Model with Open-World Generalization" — [arXiv:2504.16054](https://arxiv.org/abs/2504.16054)
- **[5]** Agarwal et al. (NVIDIA, 2025) "Cosmos World Foundation Model Platform for Physical AI" — [arXiv:2501.03575](https://arxiv.org/abs/2501.03575)
- **[6]** NVIDIA (2025) "Cosmos-Reason1: From Physical Common Sense To Embodied Reasoning" — [arXiv:2503.15558](https://arxiv.org/abs/2503.15558)
- **[7]** NVIDIA (2026) "Cosmos 3: Omnimodal World Models for Physical AI" — [arXiv:2606.02800](https://arxiv.org/abs/2606.02800)
