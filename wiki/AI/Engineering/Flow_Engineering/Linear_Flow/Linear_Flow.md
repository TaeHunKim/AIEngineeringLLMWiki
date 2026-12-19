---
order: 0
---

# Linear Flow (선형 플로우)

## 개요

**Linear Flow**는 입력이 들어와서 고정된 순서의 단계를 거쳐 출력이 나오는 **방향성 비순환 그래프(DAG)** 형태의 LLM 파이프라인이다. 조건 분기나 루프 없이 한 방향으로만 흐른다.

```mermaid
flowchart TD
    IN[사용자 입력] --> S1[Step 1: 입력 전처리] --> S2[Step 2: 문서 검색] --> S3[Step 3: 프롬프트 구성] --> S4[Step 4: LLM 호출] --> S5[Step 5: 출력 포매팅] --> OUT[최종 응답]
```

## 하위 문서

| 문서 | 내용 |
|------|------|
| [[AI/Engineering/Agent_Engineering/Agent_Frameworks/LangChain\|LangChain]] | LCEL, v1 create_agent·Middleware, legacy API 구분 |
| [[AI/Engineering/Agent_Engineering/Agent_Frameworks/LlamaIndex\|LlamaIndex]] | 5단계 인덱싱-질의 파이프라인 (Jerry Liu, 2022) |
| [[AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling\|Tool_Use_and_Function_Calling]] | Tool 호출·결과 계약, 권한 검증, retry·idempotency |

## Linear vs Graph Flow

| 비교 | Linear Flow | Graph Flow |
|------|------------|-----------|
| 구조 | 순차적 단계 | 노드와 엣지 |
| 루프 | 없음 | 가능 |
| 조건 분기 | 제한적 | 자유로움 |
| 디버깅 | 쉬움 | 복잡 |
| 적합 케이스 | RAG QA, 요약 | Agent, HITL |

## 언제 Linear Flow를 선택하는가

```
✅ Linear Flow 적합:
  - 고정된 RAG 파이프라인 (검색 → 생성)
  - 문서 요약/변환
  - 단순 질의응답
  - 비용 예측이 중요한 서비스

❌ Graph Flow가 필요한 경우:
  - 품질 검증 후 재시도
  - 사람 승인 필요
  - 동적으로 다음 단계 결정
  - 멀티에이전트 협업
```

## AI Engineering에서의 역할

Linear Flow는 **가장 단순하고 신뢰할 수 있는 결정론적 워크플로 패턴**이다. 예측 가능한 동작, 쉬운 디버깅, 낮은 레이턴시가 장점이며, 많은 프로덕션 RAG·추출·변환 파이프라인의 기반이 된다. 참고로 하위 문서의 LangChain v1(`create_agent`)과 LlamaIndex(`Workflows 1.0`)는 역사적으로 선형 체인에서 출발해 현재는 이벤트·상태 기반 에이전트 오케스트레이션까지 포괄하므로, 그래프형 실행 패턴은 [[AI/Engineering/Flow_Engineering/Graph_Flow/Graph_Flow|Graph Flow]]와 함께 살펴본다.

## 관련 개념
[[AI/Engineering/Flow_Engineering/Graph_Flow/Graph_Flow|Graph Flow]] · [[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG|RAG]]
