---
order: 3
aliases:
  - ai/engineering/context_engineering/lost_in_the_middle
---

# Lost in the Middle

## 개요

**Lost in the Middle**은 LLM이 긴 컨텍스트를 처리할 때 **중간 부분의 정보를 앞/뒤 정보보다 현저히 덜 활용**하는 현상이다. Liu et al. (2023)이 처음 정량화하였으며, RAG 파이프라인과 장문 처리 시스템 설계에서 반드시 고려해야 하는 특성이다 [1].

```mermaid
flowchart LR
    A["앞 (첫 번째)<br/>활용도 높음 ↑"] --> B["중간<br/>활용도 낮음 ↓"] --> C["뒤 (마지막)<br/>활용도 높음 ↑"]
```

## 연구 배경: Liu et al. (2023)

원 논문 "Lost in the Middle: How Language Models Use Long Contexts" (arXiv:2307.03172) [1]은 두 가지 작업으로 현상을 측정했다:

1. **Multi-Document QA**: 여러 문서 중 정답 문서의 위치를 바꾸면서 성능 측정
2. **Key-Value Retrieval**: 키-값 쌍 목록에서 특정 키를 찾는 작업

### 핵심 발견

| 발견                         | 내용                                                                  |
| ---------------------------- | --------------------------------------------------------------------- |
| **U자형 성능 곡선**          | 정답이 컨텍스트 앞/뒤에 있을 때 성능이 가장 높고, 중간에 있을 때 최저 |
| **컨텍스트 길이 비례**       | 컨텍스트가 길수록 중간 활용도 저하가 심화됨                           |
| **Long-context 모델도 동일** | 긴 컨텍스트를 지원하도록 훈련된 모델도 동일한 패턴을 보임             |
| **성능 격차**                | 최적 위치(앞/뒤) vs 최악 위치(중간) 간 최대 20%p 이상 성능 차이       |

```python
# 실험 예시: 정답 문서 위치별 Exact Match 점수 (20개 문서 기준, Claude-2)
positions = [0, 4, 9, 14, 19]   # 앞 → 뒤 인덱스
em_scores  = [59, 41, 35, 38, 60]  # U자형 패턴 확인
```

## 발생 원인

### 1. 어텐션 편향 (Positional Attention Bias)

Transformer의 어텐션 메커니즘은 학습 데이터의 패턴을 반영한다. 대부분의 텍스트는 **결론이나 핵심 정보가 앞/뒤에 집중**되어 있어, 모델이 이를 내재화한 것으로 추정된다.

### 2. Primary Primacy / Recency 효과

- **Primacy Effect**: 첫 번째로 보인 정보에 높은 가중치 부여
- **Recency Effect**: 가장 최근(마지막)에 본 정보를 더 잘 기억

이 두 효과가 결합되어 중간 부분이 상대적으로 희석된다.

### 3. 컨텍스트 길이에 따른 정보 희석

토큰 수가 많아질수록 특정 위치의 어텐션 값이 분산되어, 중간의 개별 토큰이 받는 어텐션이 감소한다.

## 회피 전략

### 전략 1: 중요 정보를 컨텍스트 앞/뒤에 배치

가장 직접적인 대응. 답변에 핵심적인 문서나 정보는 컨텍스트의 앞부분 또는 끝부분에 배치한다.

```
# 권장 구조 (20개 문서 중 정답 문서가 1번인 경우)
[정답 문서]  ← 앞에 배치 (활용도 ↑)
[관련 문서2]
[관련 문서3]
...
[관련 문서20]

# 또는
[관련 문서1]
...
[관련 문서19]
[정답 문서]  ← 뒤에 배치 (활용도 ↑)
```

**RAG 파이프라인 적용**:

```python
def reorder_for_primacy_recency(docs: list, scores: list) -> list:
    """가장 관련성 높은 문서를 앞/뒤에, 낮은 문서를 중간에 배치"""
    ranked = sorted(zip(docs, scores), key=lambda x: x[1], reverse=True)
    top_docs = [d for d, _ in ranked[:3]]    # 상위 3개
    low_docs = [d for d, _ in ranked[3:]]    # 나머지
    # 상위 절반을 앞에, 나머지를 중간에, 나머지 상위를 뒤에
    mid = len(top_docs) // 2
    return top_docs[:mid] + low_docs + top_docs[mid:]
```

### 전략 2: Query-Aware Contextualization (쿼리 앞뒤 배치)

Liu et al. (2024)이 제안한 방식 [2]. 쿼리(질문)를 컨텍스트 **앞과 뒤 모두**에 배치하여 모델이 어느 위치에서든 목표를 인식하게 한다.

```
# 일반 방식
{context}
질문: {question}

# Query-Aware Contextualization
질문: {question}
---
{context}
---
위 내용을 바탕으로 다음 질문에 답하시오: {question}
```

### 전략 3: 구조화된 마크업으로 중요 정보 강조

XML 태그, 헤더, 구분자 등으로 중요 정보 구역을 명시적으로 표시한다. 모델이 구조적 신호를 어텐션 단서로 활용하기 때문이다.

```xml
<!-- 중요 정보를 마크업으로 강조 -->
<important>
이 섹션의 정보를 최우선으로 참고하시오.
[핵심 문서 내용]
</important>

<supporting_context>
[보조 문서들...]
</supporting_context>

<key_reminder>
앞의 <important> 섹션을 반드시 활용하여 답변하시오.
</key_reminder>
```

### 전략 4: 컨텍스트 크기 최소화 (Context Compression)

불필요한 문서 자체를 제거하면 중간 문제를 원천적으로 줄일 수 있다. [[ko/AI/Engineering/Context_Engineering/Context_Compression|Context_Compression]] 문서 참조.

```
원칙: "필요한 문서만 컨텍스트에 넣는다"

- Reranker로 관련성 낮은 문서 제거
- LLM Lingua로 각 문서 내 불필요한 토큰 제거
- 청크 크기 최소화
```

### 전략 5: 멀티-쿼리 및 분할 처리 (MapReduce)

전체 컨텍스트를 한 번에 처리하는 대신, 청크별로 분리하여 처리 후 결합한다. 각 청크에서는 정보가 앞/뒤에 위치하므로 Lost in the Middle 문제가 발생하지 않는다.

```mermaid
flowchart TD
    D1[문서1~5] -->|LLM| A1[부분 답변1]
    D2[문서6~10] -->|LLM| A2[부분 답변2]
    D3[문서11~15] -->|LLM| A3[부분 답변3]
    A1 & A2 & A3 -->|LLM| FIN[최종 답변]
```

### 전략 6: Reranking으로 문서 순서 최적화

[[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval|Advanced Retrieval]]의 Reranking 단계에서 relevance score를 기준으로 문서를 재정렬할 때, 단순히 내림차순으로 정렬하는 것이 아니라 전략 1의 앞/뒤 배치 원칙을 적용한다.

## 현재 상황: 현대 장문 벤치마크(RULER · NoLiMa)와 유효 컨텍스트

최신 장문 컨텍스트 모델들은 단순 문자열 찾기(Vanilla Needle-in-a-Haystack)에서는 거의 완벽한 점수를 기록하지만, **실제 추론·다중 홉 추적·집계가 필요한 과제에서는 여전히 중간 위치 저하와 유효 컨텍스트 축소가 발생한다** [3][4].

- **RULER** (Hsieh et al., NVIDIA, 2024) [6]: 단순 NIAH를 넘어 다중 키/값 검색, 다중 홉 참조 추적(multi-hop tracing), 분산 정보 집계, 방해 텍스트가 섞인 QA 등 4개 범주로 실질 컨텍스트 크기(effective context size)를 측정한 결과, 거의 모든 모델이 광고된 최대 길이보다 훨씬 짧은 구간에서 급격한 성능 저하를 보였다.
- **NoLiMa** (Modarressi et al., 2025) [7]: 질문과 정답(needle) 사이의 표면적 어휘 중복을 제거해 문자 그대로의 매칭(literal matching)이 아닌 잠재 의미 추론을 강제했을 때, 컨텍스트가 길어질수록 상위 모델들의 성능이 크게 하락함을 보였다.

즉 모델이 발전해도 **앞/뒤 배치 원칙, 불필요한 토큰 제거([[ko/AI/Engineering/Context_Engineering/Context_Compression|Context_Compression]]), 그리고 컨텍스트 총량 관리([[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management|Context Rot 대응]])는 여전히 유효한 설계 지침**이다.

## AI Engineering에서의 역할

Lost in the Middle은 RAG 파이프라인 설계에서 간과하기 쉬운 함정이다. 좋은 Retriever와 Reranker를 구축해도, 최종적으로 LLM에 전달하는 **문서 순서 설계를 소홀히 하면 성능이 저하**된다. 특히 컨텍스트 창이 수십만 토큰으로 커지는 환경일수록 이 문제가 두드러지므로, 컨텍스트 순서를 명시적으로 최적화하는 로직을 파이프라인에 포함시켜야 한다.

## 관련 개념

[[ko/AI/Engineering/Context_Engineering/Context_Engineering|Context Engineering]] · [[ko/AI/Engineering/Context_Engineering/Context_Compression|Context_Compression]] · [[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic_Context_Management]] · [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval|RAG/Advanced_Retrieval]] · [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Chunking_Strategies|RAG/Chunking_Strategies]]

## 출처

1. Liu et al. (2023) "Lost in the Middle: How Language Models Use Long Contexts" — [arXiv:2307.03172](https://arxiv.org/abs/2307.03172)
2. Towards AI: "Lost in the Middle: How Context Engineering Solves AI's Long-Context Problem" — [pub.towardsai.net](https://pub.towardsai.net/why-language-models-are-lost-in-the-middle-629b20d86152)
3. arXiv (2025): "Lost in the Middle: An Emergent Property from Information Retrieval Demands in LLMs" — [arxiv.org/html/2510.10276v1](https://arxiv.org/html/2510.10276v1)
4. arXiv (2025): "What Works for 'Lost-in-the-Middle' in LLMs? A Study on GM-Extract and Mitigations" — [arxiv.org/html/2511.13900v1](https://arxiv.org/html/2511.13900v1)
5. GitHub: "lost-in-the-middle (Nelson Liu)" — [github.com/nelson-liu/lost-in-the-middle](https://github.com/nelson-liu/lost-in-the-middle)
6. Hsieh et al. (NVIDIA, 2024) "RULER: What's the Real Context Size of Your Long-Context Language Models?" — [arXiv:2404.06654](https://arxiv.org/abs/2404.06654)
7. Modarressi et al. (2025) "NoLiMa: Long-Context Evaluation Beyond Literal Matching" — [arXiv:2502.05167](https://arxiv.org/abs/2502.05167)
