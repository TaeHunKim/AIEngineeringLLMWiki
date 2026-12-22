---
title: Instruction Architecture
order: 1
---

# Instruction Architecture

## 개요

에이전트는 작업을 시작할 때 저장소의 지침 파일을 읽고, 그 내용을 맥락 삼아 행동한다. 지침은 빌드 명령, 금지 사항, 팀 관례를 담는 가장 값싼 정비 수단이지만, 저장소가 커지면 두 문제가 생긴다. 지금 편집하는 파일에 어떤 지침이 적용되는지 모호해지고, 문장이 늘수록 어느 것도 지켜지지 않는다. 이 문서는 지침을 계층으로 배치하는 원칙, 적용 여부를 확인하는 방법, 그리고 지침으로 둘 것과 기계로 강제할 것을 나누는 기준을 다룬다.

## 계층 설계 원칙

지침 파일의 위치는 적용 범위를 설계하는 단서다. AGENTS.md 형식을 설명하는 사이트는 가장 가까운 파일의 우선순위를 안내하지만 [1], 실제 탐색 범위, 로드 시점과 충돌 처리는 런타임마다 다르다. 사용자 지시도 시스템 정책이나 강제 권한을 덮어쓰지는 못한다. 제품별 동작을 확인한 뒤 다음처럼 나눈다.

- **루트**: 저장소 전체에 공통인 것. 설치·빌드·테스트 명령, 커밋 관례, 보안상 금지 사항.
- **패키지나 모듈**: 그 경계 안에서만 참인 것. 사용하는 프레임워크, 계층 규칙, 패키지 고유 테스트 명령.
- **지침으로 두지 않을 것**: 가끔 쓰이는 긴 절차. 이것은 지침이 아니라 스킬이나 문서 링크가 맞다.

같은 내용을 루트와 하위에 모두 적으면 충돌이 생긴다. 하위 우선 규칙을 지원하는 런타임에서는 의도한 예외가 가능하지만, 대개는 한쪽이 낡은 채 남는다. 중복은 루트에 한 번만 쓰고 하위에서는 참조한다.

## 적용 여부를 확인하는 방법

"에이전트가 지침을 따랐는가"를 모델에게 물으면 증거가 되지 않는다. 확인은 런타임이 실제로 무엇을 읽었는지에 근거해야 한다. 세 가지를 함께 쓴다.

1. **후보 목록 생성**: 작업 대상 경로의 지침 파일을 나열한다. 파일 존재는 로드의 증거가 아니므로 런타임 로그나 관측 가능한 동작과 별도로 기록한다.
2. **첫 편집 시점 확인**: Claude Code 문서에 따르면 상위 디렉터리의 CLAUDE.md는 실행 시점에 로드되고, 하위 디렉터리의 CLAUDE.md는 에이전트가 그 디렉터리의 파일을 처음 읽거나 편집할 때 로드된다 [2]. 따라서 하위 패키지에만 있는 규칙은 세션 시작 시점에는 맥락에 없을 수 있다. 확인은 그 패키지 파일을 처음 건드리는 시나리오에서 해야 한다.
3. **규칙 하나짜리 테스트 작업**: 지침에 "이 디렉터리에서는 X를 쓴다"는 규칙이 있다면, 그 규칙이 실제로 결과를 바꾸는 작은 작업을 돌려 본다. 적용 여부는 결과물에서 확인된다.

같은 문서는 @import로 파일을 끌어오는 깊이를 최대 네 단계로 제한한다고 설명한다 [2]. 지침을 여러 파일로 나눌수록 실제로 무엇이 로드되는지 확인하는 비용도 커진다.

제품별 세부 동작은 도구 참조의 각 페이지를 확인한다. 후보 파일, 실제 로드, 결과물의 준수 여부와 도구 권한은 서로 다른 증거다.

## 규칙과 강제의 구분

지침 문장은 모델이 읽고 따르기를 기대하는 규칙이다. 강제는 규칙을 어기면 실패하도록 만든 장치다. Böckeler는 에이전트 자기 수정을 돕는 센서로 수정 지시를 담은 커스텀 린터 메시지를 들며, 이것이 강력한 방식이라고 설명한다 [3]. 그렇다고 모든 규칙을 린터로 옮길 수 있는 것은 아니다.

판단 기준은 하나다. **이 규칙을 기계가 판정할 수 있는가?** 판정할 수 있으면 린터, 구조 테스트, hook, CI 중 하나로 옮기고, 지침에는 "왜 있는지"와 "무엇이 막는지"만 남긴다. 판정할 수 없으면 지침에 두되 완료 기준과 함께 적는다. 예를 들어 "새 공용 함수에는 테스트를 추가하고 PR 설명에 테스트 위치를 적는다"처럼 확인 가능한 형태로 쓴다.

지침에 "항상 X를 하라"는 대문자 강조를 늘리는 것은 대개 역효과다. Kaggle 5-Day 과정의 Day 3 백서는 이런 명령이 쌓이면 모델이 무시하게 되는 context debt가 생긴다고 지적하고, 규칙 대신 이유를 설명하라고 권한다 [4, p.41, p.49].

## 문서 과잉

에이전트에게 지침과 명세를 많이 만들게 하면, 문서는 CI 같은 품질 게이트를 거치지 않고 쌓인다. Thoughtworks Technology Radar는 이를 "AI-driven documentation sprawl" 항목으로 두고 Caution 링에 올렸다(2026년 11월 판) [5]. 지침 파일이 이렇게 자라면 서로 모순되는 규칙이 생기고 어느 쪽도 검사되지 않는다. 지침은 짧게 유지하고, 긴 설명은 링크로 돌리며, 낡은 항목을 정기적으로 지운다.

## 실패 사례

가상 사례(실제 저장소가 아니다): 루트 AGENTS.md가 900줄로 늘어나 모든 패키지의 규칙을 담고 있다. 에이전트는 작업 파일과 무관한 절반을 읽고, 정작 패키지 고유의 테스트 명령은 찾지 못해 루트 전체 테스트를 돌린다. 한 패키지에는 "vitest", 루트에는 "jest"라고 적혀 있다. 아무도 어느 쪽이 맞는지 검사하지 않아 에이전트는 그때마다 다른 쪽을 따른다.

수정은 세 단계다. 패키지 고유 규칙을 루트에서 빼 하위로 옮기고, 충돌하는 항목은 하나로 정해 나머지를 지우고, 테스트 명령은 패키지 스크립트로 두어 지침에는 이름만 적는다.

## 산출물 예시

가상 예시: 작업별 지침 적용 확인 카드(PR 설명에 붙이는 형식).

```text
작업: services/billing/refund.ts 수정 (가상 예시)
지침 후보: AGENTS.md (루트), services/billing/AGENTS.md (하위)
적용 지침: 대상 런타임의 로딩 로그와 우선순위 규칙으로 별도 확인
충돌 확인: 루트와 패키지 명령이 다르면 런타임 규칙과 팀 의도를 확인
확인 방법: 첫 편집 시 로드 여부를 세션 로그에서 확인
기계 검사: lint:arch (계층 규칙), test:billing (패키지 테스트)
```

## 경계 정리

| 주제                         | 이 문서가 다루는 것                       | 다른 문서가 다루는 것                                                                                                              |
| ---------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 지침 파일의 계층과 적용 확인 | 배치 원칙과 확인 방법                     | [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference\|Tool Reference]]: 제품별 파일 이름과 탐색 규칙                 |
| 맥락 관리 일반               | 지침이 맥락의 정적 부분을 차지한다는 관점 | [[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management\|Agentic Context Management]]                                   |
| 코딩 에이전트 제품 개요      | 지침 파일 선택이 결과에 주는 영향         | [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents\|Coding Agents]]                                            |
| 규칙을 기계로 강제하는 장치  | 규칙을 강제로 옮길지 정하는 기준          | [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks\|Permissions and Hooks]]                                             |
| 재사용 절차                  | 지침과 스킬을 나누는 기준                 | [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Skills_and_Reusable_Workflows\|Skills and Reusable Workflows]] |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Repository_Context_and_Harness|Repository Context and Harness]] · [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Codebase_Harness_and_Sensors|Codebase Harness and Sensors]] · [[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic Context Management]]

## 출처

- **[1]** agents.md, "AGENTS.md" 형식 안내(가장 가까운 파일 우선, monorepo 하위 파일 예시) — https://agents.md/ (확인일 2026-12-21)
- **[2]** Anthropic, Claude Code 메모리 문서(CLAUDE.md 로드 방식, @import 깊이) — https://docs.claude.com/en/docs/claude-code/memory (확인일 2026-12-21)
- **[3]** Birgitta Böckeler, "Harness engineering for coding agent users", martinfowler.com, 2026-04-02 — https://martinfowler.com/articles/harness-engineering.html (확인일 2026-12-21)
- **[4]** Kaggle 5-Day Vibe Coding, Day 3 "Agent Skills" 백서(2026년 5월), 쪽수는 백서 인쇄 쪽수 — https://kaggle.com/whitepaper-agent-skills (확인일 2026-12-21)
- **[5]** Thoughtworks, "AI-driven documentation sprawl", Technology Radar Vol. 35(2026년 11월), Caution 링 — https://www.thoughtworks.com/en-de/radar/techniques/ai-driven-documentation-sprawl (확인일 2026-12-21)
