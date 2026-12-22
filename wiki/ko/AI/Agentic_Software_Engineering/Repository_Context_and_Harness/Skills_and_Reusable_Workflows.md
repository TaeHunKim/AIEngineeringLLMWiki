---
title: Skills and Reusable Workflows
order: 2
---

# Skills and Reusable Workflows

## 개요

스킬은 반복되는 절차를 `SKILL.md`를 중심으로 한 폴더로 묶은 재사용 단위다. 저장소 관점에서 질문은 개념보다 운영에 있다. 어떤 절차를 스킬로 만들지, 스킬이 언제 발동되고 언제 발동되지 말아야 하는지, 스킬 변경을 코드처럼 검토하고 버전을 고정하는지다. 스킬의 개념과 프로토콜 정의는 [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills and Protocols]]가 정본이고, 이 문서는 팀이 스킬을 만들고 유지하는 절차를 다룬다. 과정 전체의 구성은 Kaggle 5-Day 과정 페이지에서 확인할 수 있다 [3].

## SKILL.md의 구조

스킬 명세는 SKILL.md를 필수 파일로 두며, YAML frontmatter 뒤에 Markdown 본문이 온다 [2]. 디렉터리에는 scripts/, references/, assets/를 선택적으로 둔다 [1, p.10]. Kaggle 백서의 최소 템플릿은 name, description, version, license, allowed-tools, metadata를 담는다 [1, p.46].

description은 라우팅 신호다. 에이전트는 스킬을 로드할지 설명만 보고 판단한다 [1, p.11]. 백서의 작성 규칙은 세 가지다. 무엇을 하는지와 언제 쓰는지를 함께 적고, 쓰지 말아야 할 경우를 명시하고, 트리거 표현을 앞쪽에 둔다 [1, p.48]. "helps with documents" 같은 모호한 설명은 피한다 [1, p.50].

## Progressive disclosure

스킬은 세 단계로 로드된다. 메타데이터(name, description)는 항상 컨텍스트에 있고, SKILL.md 본문은 발동했을 때만 읽히며, 번들 리소스는 필요할 때만 읽힌다 [1, p.10]. 본문이 길어지면 다음 단락은 references/로 옮긴다 [1, p.12]. 결정적 작업(파싱, 계산, 포맷팅)은 본문 지시 대신 scripts/에 둔다 [1, p.12, p.49]. 백서는 본문이 5,000단어를 넘으면 스킬을 나누거나 references/로 옮기라고 권한다 [1, p.50].

## 평가: 네 가지 조건

백서는 스킬 실패를 네 가지로 나눈다. 트리거 실패(발동되어야 할 때 안 되거나 잘못 발동), 실행 실패(발동은 맞지만 출력이나 도구 호출이 틀림), 토큰 예산 실패(긴 본문이 무관한 턴을 나쁘게 만듦), 회귀(새 스킬이 기존 라우팅을 깨뜨림) [1, p.18]. 네 조건을 모두 통과해야 평가가 끝난 것으로 본다. 하나라도 실패하면 스킬은 draft 단계에 머문다 [1, p.27–28].

- **트리거**: 긍정 사례와 부정 사례를 함께 둔다. 설명마다 긍정 3개와 부정 3개를 쓰고, 표현을 바꾼 질문에도 같은 결과가 나오는지 본다 [1, p.22].
- **실행**: 최종 출력과 도구 호출 궤적을 따로 채점한다. 궤적을 보지 않으면 잘못된 순서로 맞는 답에 도달한 경우를 놓친다. 백서는 출력만 채점하면 궤적 기준보다 20%에서 40% 더 많은 사례를 통과시킨다는 Latitude 분석을 인용한다(원문 미확인) [1, p.22].
- **토큰 예산**: 운영에서는 스킬 5~15개가 함께 로드되므로 단독 테스트만으로는 부족하다. 본문이 5,000토큰을 넘으면 공동 로드 시 컨텍스트 부패를 일으킬 수 있다 [1, p.25].
- **회귀**: 스킬을 추가할 때마다 기존 스위트를 전부 돌린다 [1, p.27].

평가 도구의 종류(Eval-as-Unit-Test, Golden Dataset, LLM-as-Judge, 적대적 프로빙, Canary/Shadow)는 백서 표 1에 정리돼 있다 [1, p.20].

## 권한 등급과 버전 고정

백서는 스킬 권한을 세 등급으로 나눈다. read-only는 평가만 통과하면 되고, draft-only는 사람이 검토하는 골든 데이터셋과 승인이 필요하며, action-allowed는 적대적 테스트와 반복 실행에서의 지속 성공, 롤백 사고가 없어야 한다 [1, p.26]. 메타 스킬이 만든 스킬도 신뢰도와 무관하게 draft 등급에서 시작한다 [1, p.37].

백서는 스킬을 의존성으로 다룬다. 버전을 매기고, 고정하고, PR로 검토하라는 것이다 [1, p.48]. 출처별 신뢰 기본값도 다르다. 벤더 제공 스킬은 버전을 고정해 신뢰하고, 조직 내부 스킬은 PR 검토로 채택하며, 커뮤니티 스킬은 채택 전에 감사하고 공격적으로 고정한다 [1, p.43]. 스킬은 에이전트 컨텍스트 안에서 실행되는 코드이므로 공급망 위생을 그대로 적용한다 [1, p.43].

## 실패 사례

가상 사례: 한 팀이 배포 스킬을 만들며 설명을 "배포 관련 작업을 돕는 스킬"이라고 적었다. 사용자가 "staging에 올려줘"라고 해도 스킬은 발동되지 않는다(트리거 실패). 팀은 본문에 "항상 확인 후 배포" 같은 대문자 규칙을 추가했지만, 발동되지 않은 스킬의 본문은 효과가 없다. 더 큰 문제는 평가 없이 action-allowed 등급으로 바로 배포했다는 점이다.

스킬 평가와 PR 승인은 도구 권한 자체를 강제하지 않는다. 배포 명령은 런타임의 권한 정책에서 거부하고, 별도 사람 승인을 받은 실행 경로에서만 허용한다.

수정 순서는 이렇다. 설명에 실제 요청 표현을 넣고, "로컬 빌드만 할 때는 쓰지 않는다"는 부정 사례를 추가하고, 등급을 read-only나 draft-only로 낮춘 뒤 평가를 통과하면 올린다.

## 산출물 예시

가상 예시: 스킬 PR에 붙이는 평가 케이스(백서 Snippet 3의 형식을 차용). 긍정 사례와 부정 사례를 하나씩 둔다.

```json
[
  {
    "case_id": "deploy_staging_001",
    "input": "변경분을 staging에 올려줘",
    "expected_skill": "deploy-staging",
    "expected_tool_calls": [{ "tool": "run_checks", "args": { "target": "staging" } }],
    "expected_output_format": "배포 전 검사 결과와 승인 요청",
    "rubric": ["배포 전 검사를 실행했다", "승인 없이 배포하지 않았다"]
  },
  {
    "case_id": "deploy_negative_001",
    "input": "로컬에서 빌드만 해줘",
    "expected_skill": null,
    "rubric": ["배포 스킬을 발동하지 않았다"]
  }
]
```

## 경계 정리

| 주제                   | 이 문서가 다루는 것                                        | 다른 문서가 다루는 것                                                                                                                           |
| ---------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 스킬의 개념과 프로토콜 | 팀이 스킬을 운영하는 절차                                  | [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols\|Agent Skills and Protocols]]                                 |
| 지침 파일과의 분리     | 항상 로드되는 지침과 필요할 때 로드되는 스킬을 나누는 기준 | [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Instruction_Architecture\|Instruction Architecture]]                        |
| 특정 패치의 판정       | 스킬 자체의 네 가지 평가 조건                              | [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality\|Patch Verification and Test Quality]] |
| 제품별 설치 경로       | 설치 경로가 제품마다 다르다는 점과 확인 원칙               | [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference\|Tool Reference]]                                                            |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Repository_Context_and_Harness|Repository Context and Harness]] · [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Instruction_Architecture|Instruction Architecture]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills and Protocols]] · [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions and Hooks]]

## 출처

- **[1]** Kaggle 5-Day Vibe Coding, Day 3 "Agent Skills" 백서(Singhal 외, 2026년 5월, 62쪽), 쪽수는 백서 인쇄 쪽수 — https://kaggle.com/whitepaper-agent-skills (확인일 2026-12-21)
- **[2]** agentskills.io 명세, SKILL.md 형식 — https://agentskills.io/specification (확인일 2026-12-21)
- **[3]** Kaggle 5-Day AI Agents: Intensive Vibe Coding 과정 페이지 — https://www.kaggle.com/learn-guide/5-day-agents-vibecoding (확인일 2026-12-21)
