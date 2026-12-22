---
order: 5
aliases:
  - ai/engineering/model_engineering/architecture_and_efficiency/neural_memory_and_test_time_training
---

# Neural Memory & Test-Time Training (신경 메모리와 추론 시점 학습)

## 개요

표준 Transformer는 학습이 끝나면 가중치를 고정하고 추론 시점의 모든 장기 문맥을 **KV Cache**에 선형($O(N)$) 누적한다. 컨텍스트가 수십만~수백만 토큰으로 확장되면서 KV Cache의 메모리 대역폭 한계와 고정 가중치의 적응 불가 문제가 드러나자, **추론 시점(test time)에 모델 내부의 고속 가중치(fast weights)나 조건부 메모리 모듈을 직접 갱신·조회하는 아키텍처**가 부상했다. 이 문서는 **Test-Time Training (TTT)**, **Titans & MIRAS**, **Conditional Memory (Engram)** 세 계보를 정리한다.

## 왜 KV Cache와 고정 가중치를 넘어서는가

```mermaid
flowchart LR
    subgraph KV["표준 Attention (KV Cache)"]
        K1["과거 토큰 전부 보관"] --> K2["정밀 회상 우수<br/>메모리 O(N) · 연산 O(N²)"]
    end
    subgraph SSM["선형 RNN / SSM"]
        S1["고정 크기 행렬 상태"] --> S2["메모리 O(1) · 연산 O(N)<br/>압축 표현력 한계"]
    end
    subgraph NM["TTT · Titans · Engram"]
        N1["고속 가중치(Fast Weights)<br/>또는 O(1) 조건부 룩업"] --> N2["고정 메모리로 문맥 압축<br/>또는 정적 지식 오프로딩"]
    end
```

## 1. Test-Time Training (TTT)과 In-Place TTT

### 원리: 은닉 상태를 학습 가능한 모델로 치환

Sun et al.(2024)의 **TTT-Linear / TTT-MLP** [1]는 RNN의 고정 크기 은닉 상태를 단순 벡터가 아니라 **작은 신경망(fast weights)**으로 정의한다. 추론 시 입력 토큰 시퀀스가 흘러들어올 때, 내부 루프가 해당 시퀀스에 대한 자기지도 손실(self-supervised loss)의 그래디언트 스텝으로 fast weights를 실시간 갱신한다.

```
표준 RNN 상태 업데이트:   h_t = f(h_{t-1}, x_t)            (고정 규칙으로 상태 덮어쓰기)
TTT 상태 업데이트:        W_t = W_{t-1} - η ∇ℓ(W_{t-1}; x_t) (추론 중 경사 하강으로 압축 학습)
```

외부 사전학습 루프는 "추론 시점에 빠르게 적응할 수 있는 초기 가중치($W_0$)와 투영 행렬"을 메타학습(meta-learning)한다. 그 결과 컨텍스트 길이가 길어져도 추론 메모리와 토큰당 지연이 상수($O(1)$)로 유지되면서 일반 선형 RNN보다 높은 표현력을 얻는다.

### In-Place Test-Time Training

초기 TTT 레이어는 아키텍처를 처음부터 새로 사전학습해야 하는 도입 장벽이 있었다. **In-Place Test-Time Training**(Feng et al., 2026) [2]은 기존 사전학습 LLM의 표준 MLP 블록 마지막 투영 행렬을 그대로 fast weights로 활용하고, 다음 토큰 예측(next-token prediction)과 정렬된 목적함수로 추론 시 갱신함으로써 **기존 가중치를 폐기하지 않고 drop-in 방식으로 TTT 능력을 부여**하는 방향을 제시했다.

## 2. Google Titans & MIRAS

### Titans: Surprise 기반 장기 신경 메모리

Google Research의 **Titans**(Behrouz et al., 2025) [3]는 단기 기억과 장기 기억의 역할을 아키텍처 수준에서 분리한다.

- **Short-Term Memory (단기 기억)**: 제한된 윈도우의 정확한 어텐션(Sliding-Window Attention)으로 직전 문맥의 세밀한 의존성을 처리한다.
- **Neural Long-Term Memory (장기 기억)**: 다층 퍼셉트론(MLP) 가중치에 과거 문맥을 추론 시점 경사 하강으로 압축 저장한다.
- **Surprise Metric & Forgetting Gate**: 모든 토큰을 균일하게 저장하지 않고, 모델의 예측과 어긋나는 정도(**surprise**, 즉 그래디언트 크기)가 큰 정보에 높은 가중치를 두어 기록하며, 모멘텀(momentum)과 망각 게이트(adaptive weight decay)로 오래된 노이즈를 비운다.

Titans는 메모리 결합 방식(MAC: Memory as a Context, MAG: Memory as a Gate, MAL: Memory as a Layer) 세 변형을 비교하며, 200만 토큰 이상의 장문 건초더미 탐색(Needle-in-a-Haystack)에서도 높은 회상 정확도를 유지함을 보였다 [3].

### MIRAS 프레임워크

후속 이론 논문 **MIRAS**(Behrouz et al., 2025) [4]는 Transformer, 선형 RNN, Titans를 모두 **연상 메모리(associative memory)의 온라인 최적화**라는 단일 틀로 통합한다. 아키텍처 설계를 네 축으로 분해한다: ① 메모리 구조(선형 행렬 vs 깊은 MLP), ② Attentional Bias 목적함수($L_2$ 회귀를 넘어 Huber/$L_p$ 등), ③ Retention Gate(망각 정규화), ④ 온라인 최적화 알고리즘(FTRL 등). 이 틀 위에서 어텐션 없이 병렬화 가능한 Moneta·Yaad·Memora 변형이 도출됐다.

## 3. Conditional Memory: DeepSeek Engram

TTT·Titans가 "긴 입력 문맥을 추론 중 파라미터에 압축"하는 접근이라면, DeepSeek-AI와 베이징대가 제안한 **Engram**(2026) [5]은 **정적 지식 회상을 신경망 연산에서 구조적으로 분리**하는 축을 연다.

- **문제 의식**: 기존 Dense·MoE Transformer는 조건부 연산(conditional computation)에만 의존해, 관용구·고유명사·고정 백과사전 사실 같은 정적 N-gram 패턴마저 초기 레이어의 값비싼 행렬 곱으로 매번 재구성한다.
- **메커니즘**: 입력 토큰의 로컬 N-gram 문맥을 결정론적 해시로 인덱싱해 거대한 정적 임베딩 메모리 테이블에서 **$O(1)$ 룩업**한 뒤, 현재 문맥에 따라 게이팅(context-aware gating)해 잔차 스트림에 합산한다.
- **U자형 스케일링 법칙과 추론 이득**: 비활성 파라미터 예산의 일부(약 20~25%)를 MoE 전문가 대신 Engram 테이블에 배분할 때 최적 성능이 나타나며, 초기 레이어가 단순 암기 부담에서 해방되면서 사실 QA뿐 아니라 일반 추론·코드·수학 성능까지 동반 향상된다 [5]. 또한 해시 인덱스가 토큰 ID만으로 결정되므로 추론 시 호스트 RAM(CXL 등)에서 미리 프리페치(prefetch)해 GPU HBM 병목을 우회할 수 있다.

## 4대 시퀀스 메모리 패러다임 비교

| 패러다임                          | 메모리 위치·형태                     | 메모리 복잡도    | 추론 중 가중치 갱신 | 강점                                  | 한계                                      |
| --------------------------------- | ------------------------------------ | ---------------- | ------------------- | ------------------------------------- | ----------------------------------------- |
| **Full Attention (KV Cache)**     | 토큰별 K/V 텐서                      | $O(N)$           | 없음                | 임의 위치 정밀 문자열 회상            | 초장문에서 HBM·대역폭 병목                |
| **Hybrid SSM / Linear Attention** | 고정 크기 상태 + 소수 Full Attention | $O(1)$ + 축소 KV | 없음                | 장문 처리량·효율 우수                 | 순수 SSM은 정밀 회상 저하                 |
| **TTT / Titans (Neural Memory)**  | Fast Weights (MLP 가중치)            | $O(1)$           | **예 (경사 스텝)**  | 초장문 압축, 스트리밍 적응            | 서빙 엔진 커널·배칭 생태계 초기 단계      |
| **Engram (Conditional Memory)**   | 해시 기반 정적 룩업 테이블           | $O(1)$ 조회      | 없음 (학습 시 구축) | 정적 지식 오프로딩, HBM 절감·프리페치 | 장기 대화 문맥 자체가 아닌 정적 지식 담당 |

## 경계 정리

| 문서                                                                                                                                                   | 다루는 것                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| **본 문서 (Neural_Memory_and_Test_Time_Training)**                                                                                                     | 모델 아키텍처 내부의 추론 시점 가중치 갱신(TTT·Titans/MIRAS) 및 $O(1)$ 조건부 메모리(Engram) |
| [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE\|Model_Architectures_and_MoE]]                           | Dense vs MoE, RoPE/YaRN, Hybrid SSM, MLA/NSA/DSA/mHC 등 코어 아키텍처 설계                   |
| [[ko/AI/Engineering/Context_Engineering/LLM_Memory\|LLM_Memory]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory\|Agent_Memory]] | 애플리케이션·외부 DB 계층의 세션/사용자 기억 관리                                            |
| [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Distributed_Serving\|Distributed_Serving]]                                              | 서빙 인프라 계층의 KV Cache 오프로딩(LMCache·Mooncake)과 분산 실행                           |

## AI Engineering에서의 역할

신경 메모리와 조건부 메모리는 "컨텍스트 창을 무한정 키우고 HBM에 KV Cache를 쌓는" 기존 스케일링의 물리적 한계에 대한 아키텍처 해답이다. 프로덕션 서빙 커널과 오픈웨이트 채택이 성숙할수록, 애플리케이션 팀이 외부 RAG·Compaction만으로 감당하던 장기 문맥 유지와 정적 지식 비용 중 상당 부분이 모델 내부 계층으로 흡수될 수 있다.

## 관련 개념

[[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model_Architectures_and_MoE]] · [[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Pre-training_and_Continual_Learning|Pre-training_and_Continual_Learning]] · [[ko/AI/Engineering/Context_Engineering/LLM_Memory|LLM_Memory]] · [[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic_Context_Management]] · [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals|Inference_Internals]] · [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Distributed_Serving|Distributed_Serving]]

## 출처

- **[1]** Sun et al. (2024) "Learning to (Learn at Test Time): RNNs with Expressive Hidden States" — [arXiv:2407.04620](https://arxiv.org/abs/2407.04620)
- **[2]** Feng et al. (2026) "In-Place Test-Time Training" — [arXiv:2604.06169](https://arxiv.org/abs/2604.06169)
- **[3]** Behrouz, Zhong & Mirrokni (Google Research, 2025) "Titans: Learning to Memorize at Test Time" — [arXiv:2501.00663](https://arxiv.org/abs/2501.00663)
- **[4]** Behrouz et al. (Google Research, 2025) "It's All Connected: A Journey Through Test-Time Memorization, Attentional Bias, Retention, and Online Optimization (MIRAS)" — [arXiv:2504.13173](https://arxiv.org/abs/2504.13173)
- **[5]** DeepSeek-AI & Peking University (2026) "Conditional Memory via Scalable Lookup: A New Axis of Sparsity for Large Language Models (Engram)" — [arXiv:2601.07372](https://arxiv.org/abs/2601.07372)
