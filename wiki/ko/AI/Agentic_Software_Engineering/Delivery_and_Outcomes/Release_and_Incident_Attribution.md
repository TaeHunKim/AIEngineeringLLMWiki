---
order: 1
---

# Release and Incident Attribution (릴리스와 장애 귀속)

## 개요

에이전트가 만든 변경이 production에서 장애를 일으키면 사후 회고의 첫 질문은 보통 "그 코드가 원인이었는가"다. 이 질문만으로는 절반만 답한다. 같은 기간 변경량이 늘고 검증 시간이 줄었다면, 생성 코드에 결함이 없어도 검증 체계가 변경량을 따라가지 못해 장애가 날 수 있다. 이 문서는 릴리스 안전성의 세 축(호환성, 롤백, 되돌리기 어려운 데이터 변경)을 정리하고, 장애를 두 차원으로 귀속하는 방법을 다룬다.

## 핵심 개념

### 1. 릴리스 안전성의 세 축

- **호환성(compatibility)**: 각 변경이 단독으로 검증을 통과해도 다른 변경과 결합되면 깨질 수 있다. Spotify의 2026-11-27 장애 보고서는 배포 시스템의 두 변경이 각각 독립적으로 테스트되었지만 결합되자 Argo CD가 autoscaler가 관리하는 replica 수를 반복해서 덮어썼다고 기록한다 [3]. 이 보고서는 AI 생성 코드를 원인으로 지목하지 않는다. 여기서는 "단독 검증과 결합 검증의 차이"를 보여주는 일반 사례로만 쓴다.
- **롤백(rollback)**: 롤백은 코드를 되돌리는 것으로 끝나지 않는다. 이미 실행된 마이그레이션, 캐시 상태, 발급된 토큰이 있으면 이전 코드가 현재 상태를 읽지 못할 수 있다. Spotify의 2026-09-16 글은 자동화된 dependency upgrade가 검사를 통과했지만 production에서 실패한 사례를 적고, 대응으로 rollback 용량 확대를 든다 [1].
- **되돌리기 어려운 데이터 변경(irreversible data change)**: 컬럼 삭제, 데이터 형식 변환, 외부 시스템으로 전송된 메시지는 코드 롤백으로 복구되지 않는다. 일반적인 설계 관행은 이런 변경을 확장, 이전, 축소 단계로 나누고 단계 사이에 되돌릴 수 있는 지점을 두는 것이다. 이 관행은 본 검증에서 특정 출처로 확인하지 못했다(근거 공백).

### 2. 장애의 이중 귀속

장애 회고 기록에는 두 질문을 따로 적는다.

| 귀속 차원                        | 질문                                                               | 증거                                                     | 대응                                                 |
| -------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------- | ---------------------------------------------------- |
| 결함 귀속 (defect attribution)   | 장애를 만든 변경에 결함이 있었는가, 그 결함이 생성 코드에서 왔는가 | 원인 커밋, 재현 테스트, 리뷰 기록                        | 생성 코드 검증 강화, 테스트 보강                     |
| 용량 귀속 (capacity attribution) | 변경량이나 빈도가 검증·롤아웃·관측 용량을 넘었는가                 | 기간별 merged 변경량, 리뷰 대기 시간, 생략된 롤아웃 단계 | 배포 단계, 자동 게이트, 변경 크기 제한, 리뷰 큐 관리 |

두 차원은 배타적이지 않다. 결함이 없어도 용량 귀속은 성립할 수 있고, 결함이 있었더라도 용량 문제가 장애를 키웠을 수 있다. 한 차원만 기록하면 다른 차원의 대응이 빠진다.

Spotify의 2026-09-16 글은 이 구분을 실제 회고 질문으로 사용한다. 글에 따르면 회사는 월간 major incident 회고에서 두 질문을 추가로 던졌다. AI가 작성한 코드가 장애에 직접 기여했는가, 그리고 늘어난 변경량이 리뷰, 테스트, 롤아웃, 관측에 추가 압력을 주었는가. 검토한 incident 중에는 AI 작성 코드를 "직접 기여 요인"으로 식별하지 않았지만, 변경량이 일부 검증 통제가 따라갈 수 있는 속도보다 빠르게 늘었다고 보고했다 [1]. 이 결론은 한 회사의 내부 incident 집합에 대한 보고이며, 다른 조직으로 일반화할 근거는 이 글에 없다.

### 3. 검증을 통과한 결함: Anthropic 사례

Anthropic은 2026-04-23 Claude Code 품질 보고서에서 한 변경이 "여러 번의 사람 리뷰와 자동 리뷰, unit test, end-to-end test, automated verification, dogfooding을 통과했다"고 적었다. 발생 조건은 오래된 세션(stale session)이라는 구석 경우였고, 원인을 확정하는 데 일주일 이상 걸렸다. 사후 점검으로 회사는 해당 PR에 Code Review 도구를 역으로 적용했고, 저장소 맥락을 제공했을 때 Opus 4.7이 버그를 찾았다고 보고했다 [2]. 이는 리뷰 도구가 볼 수 있는 맥락의 범위가 탐지율을 바꿀 수 있다는 관찰이다. 한 사례의 back-test이므로 일반 효과로 읽지 않는다.

같은 회사의 2025년 9월 글도 평가의 범위를 문제로 든다. 평가 세트가 사용자가 보고한 품질 저하를 잡아내지 못했고, 일부 감지를 실제 production에서 연속 실행하는 쪽으로 옮긴다고 밝혔다 [4].

이 사례들에서 얻는 기준은 다음과 같다. 검증 통과는 "탐지하도록 설계된 결함이 없다"는 뜻이지 "결함이 없다"는 뜻이 아니다. 장애 회고는 "테스트가 없었다"가 아니라 "현재 테스트와 리뷰가 이 조건을 볼 수 없었다"로 기록해야 다음 조치가 나온다.

## 실패 사례와 반례

**사례 1: 귀속 없이 "AI 탓" 또는 "AI 무관"으로 결론 (가상).** 회고가 "생성 코드가 아니므로 AI와 무관하다"로 끝나면, 변경량이 두 배가 된 주간에 롤아웃 단계가 생략되었다는 사실이 기록되지 않는다.

**사례 2: 결합 검증 누락 (가상, Spotify 2026-11-27 사례의 구조를 차용).** 설정 변경 A는 test 환경에서만, 변경 B는 자동 diff 규칙에서만 검증되었다. 둘이 결합되자 production에서 자동화가 반복해서 값을 덮어썼다. 두 PR은 각각 리뷰를 통과했고 결함은 두 PR 사이에 있었다.

**반례: 되돌릴 수 있는 변경을 모두 단계 배포할 필요는 없다.** 문구 수정이나 feature flag 뒤의 변경처럼 즉시 끌 수 있는 변경은 단계 배포 비용을 치를 가치가 작을 수 있다. 다만 "끌 수 있다"의 기준은 팀이 명시해야 하며, flag가 데이터 쓰기를 막지 못한다면 그것은 되돌리기가 아니다.

## 산출물 예시

장애 회고에 붙이는 귀속 기록 (가상 예시, 교육용):

```markdown
## 장애 귀속 기록 (가상)

- 증상: 배송비 계산 API 5xx 증가 (14:05–14:40 UTC)
- 직접 원인 변경: PR #482 (정산 배치 설정), PR #477 (캐시 TTL). 각각 단독 검증 통과
- 장애 메커니즘: 두 설정의 상호작용으로 API가 5xx 반환 (가상)
- 검증 누락: 두 변경을 함께 실행한 테스트 없음
- 원인 변경의 AI 작성 여부: unknown (작성 이력 확인 필요)
- 용량 근거: 해당 주 merged 변경 2배, 승인 큐 지연으로 롤아웃 단계 1개 생략
- 되돌림 가능성: 설정은 즉시 롤백 가능, 캐시는 재발행 필요, 데이터 변경 없음
- 조치: 결합 시나리오 테스트 추가, 롤아웃 단계 생략 금지 규칙, 승인 큐 시간 한도
```

## 경계 정리

| 문서                                                                                                                                    | 다루는 것                                | 이 문서와의 관계                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------- |
| [[ko/AI/Engineering/Operations_Engineering/AgentOps\|AgentOps]]                                                                         | 에이전트 실행 자체의 배포·관찰·평가·개선 | 이 문서는 배포된 변경의 장애 귀속을, AgentOps는 에이전트 런타임의 운영을 다룬다 |
| [[ko/AI/Engineering/Operations_Engineering/Production_Operations\|Production_Operations]]                                               | 조직 전체의 LLM 트래픽 배포·라우팅·관측  | 이 문서는 변경 단위의 원인 기록을, 그 문서는 트래픽 인프라를 다룬다             |
| [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows\|Code_Review_and_Approval_Workflows]] | 병합 전 리뷰와 승인                      | 리뷰는 병합 전 판단이고, 이 문서는 병합 후 결과를 본다                          |
| [[ko/AI/Engineering/Loop_Engineering/Loop_Networks_and_Anchors\|Loop_Networks_and_Anchors]]                                             | 지표가 목표가 될 때의 왜곡(Goodhart)     | 장애 건수를 KPI로 삼을 때의 왜곡은 그 문서에서 다룬다                           |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Delivery_and_Outcomes|Delivery_and_Outcomes]] · [[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Productivity_Quality_and_DORA_Metrics|Productivity_Quality_and_DORA_Metrics]] · [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]] · [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code_Review_and_Approval_Workflows]]

## 출처

- **[1]** Spotify Engineering (Tyson Singer), "AI Changed How Spotify Builds. What We Learned (and Fixed) About Quality at Higher Velocity", 2026-09-16 — https://engineering.atspotify.com/2026/9/ai-changed-how-spotify-builds-what-we-learned-and-fixed-about-quality-at-higher-velocity (확인일 2026-12-21)
- **[2]** Anthropic, "An update on recent Claude Code quality reports", 2026-04-23 — https://www.anthropic.com/research/april-23-postmortem (확인일 2026-12-21)
- **[3]** Spotify Engineering, "September 29 Outage Incident Report: What we learnt", 2026-11-27 — https://engineering.atspotify.com/2026/11/september-29-outage-incident-report-what-we-learnt (확인일 2026-12-21)
- **[4]** Anthropic, "A postmortem of three recent issues", 2025년 9월 (발행 일자는 페이지에서 확인하지 못함) — https://www.anthropic.com/research/a-postmortem-of-three-recent-issues (확인일 2026-12-21)
