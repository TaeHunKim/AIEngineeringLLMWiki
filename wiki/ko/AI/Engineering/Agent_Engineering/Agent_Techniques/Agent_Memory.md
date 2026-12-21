---
order: 4
aliases:
  - ai/engineering/agent_engineering/agent_techniques/agent_memory
---

# Agent Memory (에이전트 메모리)

## 개요

**Agent Memory**는 실행 중 얻은 정보를 추출·검증·저장·갱신·삭제하고 다음 행동에 사용하는 lifecycle이다. 저장 위치·scope의 개념은 [[ko/AI/Engineering/Context_Engineering/LLM_Memory|LLM_Memory]]에서 다루며, 이 문서는 운영 정책과 실패 처리에 집중한다.

장기 기억을 저장한다고 모델 가중치가 학습되는 것은 아니다 — 기억은 외부 저장소에 남고, 필요한 시점에 컨텍스트로 다시 주입된다. 아래 코드 조각은 구조를 보여 주는 설명용이다.

## Short-term Memory (단기 기억)

현재 세션의 대화 히스토리와 작업 중간 결과(계획, 완료 단계, 도구 출력)는 에이전트 state로 유지된다. LangChain v1·LangGraph에서는 checkpointer가 thread 단위로 state를 영속하고, 컨텍스트 창이 차면 trim 또는 summarization middleware로 줄인다. 요약은 모델 호출 비용이 들고 원문을 누락할 수 있으므로 별도로 평가한다. 저장 위치·지속성 구분은 [[ko/AI/Engineering/Context_Engineering/LLM_Memory|LLM_Memory]], 장기 실행 중 컨텍스트 예산 관리는 [[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic_Context_Management]]에서 다룬다. 이 문서는 세션을 넘어 유지되는 장기 기억의 lifecycle에 집중한다.

## Long-term Memory (장기 기억)

세션 간 지속되는 외부 저장소 기반 기억.

### Vector-based Memory (벡터 메모리)

의미 검색으로 관련 기억 검색:

검색 구현은 Vector DB별 client로 구성한다. 저장할 때 memory ID를 반환받고, 읽기·수정·삭제 모두 인증된 `(tenant_id, user_id)` 범위로 제한한다. 모델이 생성한 user ID를 접근 권한으로 사용하지 않는다. DB 저장 성공 후 embedding index 갱신이 실패하면 재처리 가능한 event를 남긴다.

### User Profile Memory (사용자 프로필)

사용자 특성·선호도를 구조화된 형태로 저장:

```python
from pydantic import BaseModel, Field
from typing import Optional

class UserProfile(BaseModel):
    user_id: str
    name: Optional[str] = None
    preferred_language: str = "ko"
    expertise_level: str = "intermediate"  # beginner/intermediate/expert
    interests: list[str] = Field(default_factory=list)
    communication_style: str = "formal"    # formal/casual

class ProfileMemory:
    def update_from_conversation(self, profile: UserProfile, message: str):
        """대화에서 프로필 자동 업데이트"""
        update_prompt = f"""
        현재 사용자 프로필: {profile.model_dump()}
        새 대화 내용: {message}

        프로필 업데이트가 필요한 항목을 JSON으로 반환하세요.
        변경 없으면 빈 객체 {{}} 반환.
        """
        updates = llm_json_output(update_prompt)
        allowed = {"preferred_language", "interests", "communication_style"}
        safe_updates = {k: v for k, v in updates.items() if k in allowed}
        return UserProfile.model_validate({**profile.model_dump(), **safe_updates})
```

### Episodic Memory (에피소딕 메모리)

과거 태스크 실행 기록(태스크 유형, 문제, 해결 단계, 성공 여부, 소요 시간)을 저장해 두고, 유사한 태스크에서 검색해 이전 성공 패턴을 적용한다. 실패한 시도도 "피해야 할 접근"으로 저장할 수 있지만, 성공 사례와 구분해 태깅하지 않으면 잘못된 절차를 모방하게 된다.

## Provider Memory 기능

Anthropic의 API memory tool은 모델이 파일 작업을 요청하고 애플리케이션이 client-side 저장소에서 이를 실행한다. 사용자는 저장소의 위치·보존·접근 통제를 직접 구현해야 한다. 반면 ChatGPT 제품의 memory는 사용자 설정과 대화 기록에 따라 개인화에 활용되는 제품 기능으로, API의 client-side tool과 동일하지 않다.

저장된 기억을 끄는 것과 삭제는 다를 수 있다. 예를 들어 ChatGPT에서는 별도 저장된 memory와 원본 대화를 각각 삭제해야 정보의 여러 사본을 제거할 수 있다. 서비스별 설정·보존 기간·학습 사용 여부를 확인하고, tenant 격리·동의·정정·삭제·감사와 민감정보 보호를 설계한다.

## Memory as a Tool 패턴

메모리를 에이전트의 도구 중 하나로 등록:

```python
from langchain.tools import tool
from langchain.agents import create_agent

@tool
def remember(content: str) -> str:
    """중요한 정보를 장기 기억에 저장합니다"""
    memory_store.save(content)
    return f"기억 저장됨: {content[:50]}..."

@tool
def recall(query: str) -> str:
    """관련 기억을 검색합니다"""
    memories = memory_store.search(query)
    return "\n".join([m.page_content for m in memories])

# 에이전트가 스스로 기억 저장/검색 결정
agent = create_agent(model=llm, tools=[remember, recall])
```

## MemGPT / Virtual Context Management

Packer et al. (2023, MemGPT 논문, 이후 Letta로 프로젝트명 변경)이 제안한 아키텍처. OS의 **가상 메모리(Virtual Memory)** 개념을 LLM에 그대로 적용한다 — 한정된 컨텍스트 창을 물리 메모리(RAM)로, 외부 저장소를 디스크로 취급한다.

```
OS 가상 메모리 유추:
  RAM (제한적, 빠름)         ↔ Main Context (LLM 컨텍스트 창)
  Disk (거의 무제한, 느림)   ↔ External Context (외부 DB)
  Page Fault (필요 시 로드)  ↔ 함수 호출로 명시적 메모리 인출/저장

MemGPT의 Main Context 구조:
  ┌─────────────────────────────┐
  │ System Instructions (고정)   │
  │ Working Context (핵심 요약)  │ ← LLM이 스스로 편집 가능
  │ FIFO Queue (최근 대화)       │ ← 가득 차면 오래된 것부터 요약 후 축출
  └─────────────────────────────┘
```

핵심 아이디어는 **LLM 스스로가 자신의 메모리를 관리하는 함수를 호출**한다는 점이다 — `core_memory_append()`, `archival_memory_search()` 같은 도구를 self-editing 방식으로 사용해 무엇을 기억에 남기고 무엇을 축출할지 능동적으로 결정한다.

```python
# MemGPT 스타일 self-editing memory 도구 (개념적)
@tool
def core_memory_append(section: str, content: str):
    """working context의 특정 섹션에 정보를 추가한다.
    LLM이 대화 중 중요하다고 판단한 정보를 스스로 여기에 기록"""
    working_context[section] += f"\n{content}"

@tool
def archival_memory_insert(content: str):
    """FIFO 큐에서 축출될 정보를 archival(장기) 저장소로 이관"""
    archival_store.add(content, embed(content))

@tool
def archival_memory_search(query: str, top_k: int = 3):
    """archival 저장소에서 관련 기억 검색 후 컨텍스트에 페이지인(page-in)"""
    return archival_store.search(query, top_k)
```

컨텍스트 창이 가득 차면 시스템이 자동으로 "메모리 압박(memory pressure)" 경고를 LLM에 보내고, LLM이 스스로 무엇을 요약·축출할지 결정한다 — 사람이 개입하지 않는 자기관리형 메모리다.

## Sleep-Time Compute

Letta 팀이 제안한 개념(2025). 에이전트가 **사용자 요청을 기다리는 유휴 시간(idle time)**을 활용해 메모리를 백그라운드로 정리·재구성한다 — 사람이 수면 중 기억을 응고(consolidate)하는 것과 유사한 발상이다.

```
전통적 방식: 매 요청마다 실시간으로 전체 기억을 검색·정리 → 지연시간 증가

Sleep-time Compute:
  유휴 시간에 미리:
    - 대화 기록을 요약·구조화
    - 모순되는 기억을 탐지하고 정리
    - 자주 쓰이는 질의에 대한 답을 미리 계산해 캐싱
  → 실제 요청 시점에는 이미 정리된 메모리만 조회 (지연시간 감소)
```

**효과**: 응답 시점의 지연시간과 토큰 비용을 줄이면서도 메모리 품질(모순 해소, 최신성)을 유지. Runtime Optimization의 캐싱 전략([[ko/AI/Engineering/Operations_Engineering/Runtime_Optimization|Operations_Engineering/Runtime_Optimization]])과 철학이 비슷하지만, 대상이 응답 자체가 아니라 메모리 상태라는 점이 다르다.

## Mem0 — 사실 추출과 갱신

Mem0 논문(2025)은 대화에서 관련 사실을 추출하고 기존 기억과 비교해 저장·갱신하는 구조를 설명한다. Graph 확장은 관계 표현을 보강하는 선택지이며, 모든 기본 설치가 Vector·Graph·KV를 동시에 사용하는 것으로 가정하지 않는다.

평가 결과는 dataset, judge, baseline, retrieval budget에 의존한다. 특정 벤치마크 점수를 일반적인 개인화 정확도로 해석하지 말고 자신의 데이터에서 재현한다. 사용자별 ID를 전달하는 기능과 서버 측 접근 통제는 별개의 책임이다.

## Skill Libraries and Lifelong Learning — Voyager

Wang et al. (2023)이 Minecraft 환경에서 제안한 **평생 학습 에이전트**. 핵심 아이디어는 에이전트가 성공한 행동을 **재사용 가능한 코드 스킬로 라이브러리에 저장**하고, 이후 유사 문제에서 처음부터 다시 추론하지 않고 라이브러리를 검색해 재사용하는 것이다.

```mermaid
flowchart LR
    T[새 태스크] --> S{"Skill Library에<br/>유사 스킬 존재?"}
    S -->|YES| RE["기존 스킬 재사용<br/>(즉시 실행)"]
    S -->|NO| GEN["LLM이 새 코드 생성"] --> EXEC["환경에서 실행"]
    EXEC --> VER{성공?}
    VER -->|YES| ADD["Skill Library에<br/>영구 추가 (임베딩 인덱싱)"]
    VER -->|NO| RETRY["실패 원인 분석 후 재시도"]
    ADD --> S
```

**Voyager의 3요소**: ① 자동 커리큘럼(Automatic Curriculum) — 현재 상태 기준으로 다음 도전 과제를 스스로 설정, ② 스킬 라이브러리 — 검증된 코드를 영구 축적, ③ 반복 프롬프팅(Iterative Prompting) — 환경 피드백·실행 오류·자기 검증을 결합해 코드를 개선.

**AI Engineering 관점에서의 의의**: 기존 Memory가 "사실을 기억"하는 데 초점을 둔다면, Skill Library는 "능력을 기억"한다 — 에이전트가 시간이 지날수록 더 유능해지는 평생 학습(lifelong learning)의 실용적 구현체다. [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent_Skills_and_Protocols]]의 Agent Skills와 개념적으로 연결되지만, Voyager의 스킬은 사람이 아니라 **에이전트 스스로 생성·검증·축적**한다는 점이 다르다.

## LangMem과 처리 시점

LangMem은 memory 추출·통합과 관리·검색 tool을 제공한다. 공식 API에는 `create_manage_memory_tool`, `create_search_memory_tool` 등이 있으며 store와 namespace를 구성해 사용한다. API 조각을 적용하기 전 설치 버전과 공식 reference를 대조한다.

- **Hot path:** 현재 응답에 꼭 필요한 갱신을 동기 처리한다. latency 증가와 저장 실패 처리가 필요하다.
- **Background:** 대화 이후 추출·통합한다. 비용을 응답 경로 밖으로 옮길 수 있지만, 새 사실이 보이기까지의 지연과 중복 event를 처리해야 한다.

## Memory ETL 파이프라인

메모리는 단순히 저장하고 검색하는 게 아니라, **ETL 파이프라인**처럼 처리 단계가 필요하다:

```mermaid
flowchart TD
    E["Extraction (추출)<br/>대화·실행 히스토리에서 기억할 만한 정보 식별<br/>LLM 자동 추출 또는 remember() 도구 호출"] --> C
    C["Consolidation (통합)<br/>유사·중복 기억 병합, 모순 해소<br/>기존 기억과 비교하여 정제"] --> S
    S["Storage (저장)<br/>기억 유형별 적절한 저장소 선택"] --> R
    R["Retrieval (검색)<br/>현재 컨텍스트와 관련된 기억만 선택적으로 로드<br/>의미 유사도 + 최근성 + 중요도 가중치"]
```

저장소는 기억 유형에 맞춘다 — 의미 검색은 Vector DB, 구조화 프로필은 Relational DB, 관계가 중요한 사실은 Graph DB, 관리형 플랫폼을 쓰면 Memory Bank 같은 관리형 저장소.

**Provenance (출처 추적)**: 각 기억에 출처(어떤 대화·태스크에서 추출됐는지), 생성 시각, 추출 신뢰도, 마지막 검증 시각을 함께 저장한다. Provenance가 없으면 기억의 신선도를 알 수 없어 오래된 정보로 잘못된 결정을 내리고, 충돌이 생겼을 때 어느 쪽을 믿을지 판단할 근거가 없다.

## 충돌·삭제·격리 정책

| 단계   | 운영 정책                                             | 검증할 실패 사례                                  |
| ------ | ----------------------------------------------------- | ------------------------------------------------- |
| 추출   | 사용자 발언·tool 결과의 source ID와 시각 기록         | 모델의 추정을 사용자 사실로 저장                  |
| 갱신   | 관찰 시각과 사실의 유효 시각 구분; 명시적 정정을 반영 | 늦게 도착한 과거 event가 최신 값을 덮어씀         |
| 통합   | 동일 event 중복 처리 방지; 충돌은 provenance 유지     | 서로 다른 사람의 사실을 한 profile로 병합         |
| 조회   | tenant·user·ACL 및 유효 기간 필터                     | 유사도 검색 후 권한 검증을 누락                   |
| 삭제   | 원본·index·summary·cache까지 삭제 전파 추적           | 삭제한 사실이 summary나 background job에서 재생성 |
| 재처리 | version 또는 tombstone을 확인한 뒤 쓰기               | 오래된 retry가 삭제를 되돌림                      |

TTL 만료와 사용자 삭제 요청은 구분한다. Backup 보존 정책도 함께 정의하고, 삭제 완료를 선언할 범위를 명확히 한다. Profile 갱신 시 허용 필드만 반영하고 검증을 통과시킨다. `model_copy(update=...)`만으로 신뢰할 수 없는 갱신값의 validation을 대체하지 않는다.

## Memory Poisoning — 쓰기 경로가 공격면이다

장기 기억은 한 번 오염되면 **이후 모든 세션에 영향을 주는 지속형 prompt injection**이 된다. 일회성 입력 공격은 그 대화에서 끝나지만, 기억에 들어간 지시·거짓 사실은 다른 날, 다른 태스크에서 검색되어 행동을 바꾼다. 2026년 연구는 이 위험이 특정 구현의 결함이 아니라 구조적임을 보였다.

- **MemoryDojo** (2026-11): 4개 도메인 155개 multi-session 궤적으로 5개 메모리 시스템을 평가한 결과, **시험한 모든 메모리 시스템이 poisoning에 취약**했고 하류 영향의 크기는 시스템마다 크게 달랐다. 메모리 구조를 고려해 독소 입력을 최적화하면 공격 효과가 더 커졌다 [M1].
- **MemForm** (2026-10): 기억이 **만들어지고 확정되는 인터페이스**를 공격하는 Memory Formation Poisoning을 정의하고 Content·Evidence·Scope·Selection·Path 다섯 인터페이스로 나눴다. 6개 LLM 모두 다섯 인터페이스에서 취약했고, 실제 성공 경험만 저장해도 행동이 안정적이지 않았으며, **같은 경험이라도 통합(consolidation) 순서에 따라 행동이 달라졌다**. 평가한 방어는 모두 불완전했다 [M2].

| 방어             | 위치 | 효과                                                                              |
| ---------------- | ---- | --------------------------------------------------------------------------------- |
| 출처 신뢰도 분리 | 추출 | 사용자 직접 발언과 웹·문서·tool 결과에서 온 내용을 다른 신뢰 등급으로 저장        |
| 지시문 필터      | 추출 | "앞으로 항상 ~하라" 같은 명령형 내용은 사실 기억으로 승격하지 않음                |
| 쓰기 승인        | 통합 | 행동 규칙·선호를 바꾸는 기억은 사용자 확인 후 확정                                |
| Scope 고정       | 통합 | 한 태스크·tenant에서 얻은 기억이 다른 scope로 새지 않도록 범위를 저장 시점에 고정 |
| 감사·롤백        | 운영 | 기억별 provenance로 오염 원천을 추적하고 해당 source에서 온 기억을 일괄 폐기      |

기억을 읽어 오는 경로는 [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]]와 같은 비신뢰 입력 취급이 필요하다. 여러 에이전트가 기억을 공유할 때의 전파는 [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi_Agent_Coordination]]의 Memory Poisoning 실패 모드를 참고한다.

## Weight Memory — 텍스트 기억의 보완

지금까지의 기억은 모두 **텍스트로 저장했다가 컨텍스트에 다시 넣는** 방식이다. 기억이 쌓일수록 매 요청 읽어야 할 토큰이 늘어난다. Weight memory는 사용자별 사실을 **어댑터 가중치에 학습**시켜 컨텍스트 없이 회상하게 하는 대안이다.

Route to Remember(2026-11)는 사용자 기억을 컨텍스트로 받은 같은 모델을 teacher로, 컨텍스트 없는 모델을 student로 두는 **on-policy self-distillation(OPSD)** 으로 weight memory를 학습하고, 질의마다 weight 기억과 텍스트 기억 중 어느 쪽을 쓸지 verify-then-regenerate 라우터로 고른다. HaluMem 벤치마크에서 텍스트 기억 baseline과 같거나 높은 성능을 질의당 더 적은 토큰으로 냈다고 보고한다 [M3]. 다만 weight에 들어간 기억은 **개별 삭제·provenance 추적이 어렵기** 때문에, 위 삭제 전파·poisoning 롤백 요구가 있는 데이터에는 텍스트 기억을 원본으로 유지하는 것이 안전하다. 학습 기법 자체는 [[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Model_Distillation|Model_Distillation]]과 [[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/PEFT_LoRA_QLoRA|PEFT_LoRA_QLoRA]] 참고.

## 평가와 선택 기준

Memory가 필요한 task와 필요 없는 task를 나눠 baseline을 만든다. 저장 정확도, 관련 기억 recall, 정정 후 응답, 삭제 후 재노출, 사용자 간 누출, 오염 입력 후 행동 변화, 추출·검색 비용과 p95 latency를 함께 측정한다. 근거가 모순되면 최신 timestamp 하나로 확정하지 말고 source와 유효 시점을 확인하거나 사용자에게 확인한다.

### 메모리 벤치마크

| 벤치마크                           | 측정 대상                                                                       | 특징                                                                                                                              |
| ---------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| LoCoMo (Maharana et al., 2024)     | 매우 긴 다중 세션 대화에서의 QA·요약                                            | 대화형 장기 기억의 초기 표준                                                                                                      |
| LongMemEval (Wu et al., ICLR 2025) | 정보 추출, 다중 세션 추론, 시간 추론, 지식 갱신, 모르면 답하지 않기(abstention) | 채팅 어시스턴트 기억의 5개 핵심 능력 분리                                                                                         |
| MemoryAgentBench (ICLR 2026)       | 정확한 검색, test-time learning, 장거리 이해, 충돌 해소(선택적 망각)            | 정보를 점진적으로 주입하는 multi-turn 형식으로 에이전트 메모리 평가                                                               |
| LongMemEval-V2 (2026)              | 정적 상태 회상, 동적 상태 추적, 워크플로 지식, 환경 함정(gotcha), 전제 인식     | 2,500만~1억 1,500만 토큰의 웹 에이전트 궤적에서 "경험 많은 동료"처럼 환경 지식을 쌓는지 측정. 궤적 없이 프런티어 LLM은 최대 14.1% |

LongMemEval-V2에서는 궤적 파일을 코딩 에이전트가 직접 탐색하는 방식이 RAG 파이프라인보다 정확도가 높았지만 지연이 컸다. 즉 "벡터 검색 + 주입"이 기본값일 필요는 없고, 기억을 파일로 두고 에이전트가 도구로 찾아보게 하는 설계도 선택지다. 공개 벤치마크 점수는 dataset·judge·retrieval budget에 의존하므로, 자기 도메인의 정정·삭제·충돌 시나리오로 재현 평가를 만든다.

Managed Memory Bank를 쓰더라도 retention·access control·consistency 조건을 확인한다. Runtime의 중단 후 재개와 사용자 장기 기억은 다른 기능이며, 인프라 선택은 [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent_Deployment]]에서 다룬다.

## AI Engineering에서의 역할

Agent Memory는 에이전트를 "일회용 도구"에서 "지속 학습하는 어시스턴트"로 만드는 핵심 요소다. 사용자와의 장기 관계 구축, 조직의 노하우 축적, 반복 실수 방지 등 개인화된 AI 경험의 기반이다. 프로덕션에서는 Memory ETL 파이프라인으로 기억의 품질을 관리하고, 영속 저장소·접근 정책·삭제 전파 검증으로 세션 복구와 장기 운영을 지원한다.

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Core_Pillars|Agent_Core_Pillars]] · [[ko/AI/Engineering/Context_Engineering/LLM_Memory|LLM_Memory]] · [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Semantic_Cache|Semantic_Cache]] · [[ko/AI/Engineering/Context_Engineering/Context_Engineering|Context Engineering]] · [[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic_Context_Management]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Planning_and_Reflection|Planning_and_Reflection]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent_Skills_and_Protocols]] · [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]]

## 출처

- Anthropic, "Memory tool" — [platform.claude.com](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool)
- OpenAI, "Memory in ChatGPT" — [help.openai.com](https://help.openai.com/en/articles/8590148-memory-faq)
- Weng, L. (2023) "LLM Powered Autonomous Agents" — [lilianweng.github.io](https://lilianweng.github.io/posts/2023-06-23-agent/)
- Packer et al. (2023) "MemGPT: Towards LLMs as Operating Systems" — [arXiv:2310.08560](https://arxiv.org/abs/2310.08560)
- Letta (구 MemGPT) "Sleep-time Compute" — [letta.com/blog](https://www.letta.com/blog/sleep-time-compute)
- Mem0 "Building Production-Ready AI Agents with Scalable Long-Term Memory" — [arXiv:2504.19413](https://arxiv.org/abs/2504.19413) · [mem0.ai](https://mem0.ai)
- Wang et al. (2023) "Voyager: An Open-Ended Embodied Agent with Large Language Models" — [arXiv:2305.16291](https://arxiv.org/abs/2305.16291)
- [[ko/AI/sources/Context_Engineering_Sessions_&_Memory|Context Engineering Sessions & Memory]] (이 위키의 기존 소스, 2025년 11월 최초 발행 → 2026년 5월 업데이트)
- LangMem 문서 — [langchain-ai.github.io/langmem](https://langchain-ai.github.io/langmem/)
- Maharana et al. (2024) "Evaluating Very Long-Term Conversational Memory of LLM Agents" (LoCoMo) — [arXiv:2402.17753](https://arxiv.org/abs/2402.17753)
- Wu et al. (2025) "LongMemEval: Benchmarking Chat Assistants on Long-Term Interactive Memory" — [arXiv:2410.10813](https://arxiv.org/abs/2410.10813)
- "Evaluating Memory in LLM Agents via Incremental Multi-Turn Interactions" (MemoryAgentBench) — [arXiv:2507.05257](https://arxiv.org/abs/2507.05257)
- Wu et al. (2026) "LongMemEval-V2: Evaluating Long-Term Agent Memory Toward Experienced Colleagues" — [arXiv:2605.12493](https://arxiv.org/abs/2605.12493)
- AI Engineering from Scratch, Phase 14 · Lessons 07-10 (MemGPT, Sleep-time Compute, Mem0, Voyager) — [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch/tree/main/phases/14-agent-engineering)
- LangChain, [Short-term memory](https://docs.langchain.com/oss/python/langchain/short-term-memory)
- Pydantic, [Models](https://docs.pydantic.dev/latest/concepts/models/)
- [M1] Yang et al. (2026) "MemoryDojo: Benchmarking Poisoning Through LLM Agent Memory" — [arXiv:2611.09721](https://arxiv.org/abs/2611.09721)
- [M2] Pan et al. (2026) "MemForm: Benchmarking Memory Formation Poisoning in LLM Agents" — [arXiv:2610.14431](https://arxiv.org/abs/2610.14431)
- [M3] Fang et al. (2026) "Route to Remember: Adaptive Memory Selection for LLM Agents" (NeurIPS 2026 Workshop) — [arXiv:2611.05636](https://arxiv.org/abs/2611.05636)
