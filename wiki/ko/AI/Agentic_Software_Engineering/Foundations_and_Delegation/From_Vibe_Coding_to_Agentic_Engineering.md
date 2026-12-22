---
order: 1
---

# From Vibe Coding to Agentic Engineering

## 개요

Vibe Coding은 2025년 2월 Andrej Karpathy가 제안한 표현이다. 빠르게 퍼지면서 "AI로 코드를 쓰는 모든 방식"을 가리키는 말로 넓어졌고, 그 결과 용어가 무엇을 구분하는지 흐려졌다. 이 문서는 용어가 어떤 출처에서 어떻게 정의되었는지 정리하고, 이 트랙이 뒤 장에서 쓰는 기준, 즉 **검증과 책임**을 중심으로 한 위치 짓기를 설명한다.

## 출처별 정의

### Karpathy (2025-02-02): 원래 정의

Simon Willison의 2025-03-19 글은 Karpathy 게시글 전문을 인용한다. 핵심 문장은 다음과 같다. "There's a new kind of coding I call 'vibe coding', where you fully give in to the vibes, embrace exponentials, and forget that the code even exists."

- 확인 상태: X 원문 페이지는 이 환경에서 열리지 않았다(스크립트 비활성 응답). 인용문은 Willison 글과 2차 블로그가 전한 문구로 교차 확인했다.
- 날짜 주의: Willison 글은 용어가 Karpathy에게서 나온 날을 "February 6th"로 적지만, 다른 자료는 2025-02-02로 표기한다. 이 문서는 2025-02-02를 쓴다.

### Willison (2025-03-19): 검토 여부로 좁힌 정의

Willison은 vibe coding을 "LLM으로 소프트웨어를 만들되, LLM이 쓴 코드를 검토하지 않는 것"으로 좁힌다. 원문 취지는 다음과 같다. 생성된 코드를 검토하고, 테스트하고, 다른 사람에게 작동 원리를 설명할 수 있다면 AI가 쓴 코드라도 그것은 vibe coding이 아니라 소프트웨어 개발이라는 것이다. 즉 판단 기준은 도구가 아니라 **검토 여부**다.

### Karpathy (2026): Agentic Engineering 제안

2026년 초 Karpathy는 X 게시글에서 "agentic engineering"을 제안했고, 같은 해 4월 Sequoia AI Ascent 발표에서 이를 설명했다고 2차 자료들이 전한다. 원문은 열어 보지 못했다. Kaggle Day 1 자료도 같은 개념을 2026년 출처로 인용한다. 이 문서는 세부 정의를 확정하지 않고, 두 용어의 대비만 쓴다.

### Böckeler (2025-10-15): SDD의 세 수준

Birgitta Böckeler는 Martin Fowler 사이트에 spec-driven development(SDD)를 세 수준으로 나눠 정리했다. **spec-first**는 구현 전에 spec을 작성해 그 작업에만 쓰는 방식이다. **spec-anchored**는 작업이 끝난 뒤에도 spec을 유지하고 갱신하는 방식이다. **spec-as-source**는 spec이 원본이고 사람은 spec만 편집하는 방식이다. 이 분류는 용어 수준의 구분이며, SDD의 절차 자체는 [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]]의 spec-driven 절과 3장에서 다룬다.

### Kaggle Day 1 (2026-05): 스펙트럼

Kaggle Day 1 자료는 Vibe Coding과 Agentic Engineering을 이분법이 아니라 양 끝으로 하는 스펙트럼으로 본다. 가운데에 Structured AI-Assisted Coding을 둔다. 자료의 Table 1(PDF p.13)은 여섯 차원으로 비교하며, 아래 표는 그 내용을 요약한 것이다. 원문 표현을 그대로 옮기지 않았다.

| 차원            | Vibe Coding                     | Structured AI-Assisted             | Agentic Engineering                                    |
| --------------- | ------------------------------- | ---------------------------------- | ------------------------------------------------------ |
| 의도 명세       | 짧은 자연어 프롬프트            | 예시와 제약이 있는 상세 프롬프트   | 정식 명세, 아키텍처 문서, 메모리 파일                  |
| 검증            | 동작하는 것 같은지 확인         | 수동 테스트와 샘플 확인            | 자동 테스트, CI 게이트, LLM 심사                       |
| 코드베이스 이해 | 생성 코드를 읽지 않을 수 있음   | 핵심 경로 선택 검토                | 아키텍처 전면 검토, 구현 세부는 AI                     |
| 오류 처리       | 오류 메시지를 다시 붙여넣기     | 개발자가 원인을 진단하고 AI가 수정 | 정해진 범위에서 에이전트가 자가 진단, 설계 문제는 사람 |
| 적합한 범위     | 프로토타입, 개인 프로젝트       | 기존 코드베이스의 기능             | 운영 시스템, 팀 규모 개발                              |
| 위험 프로파일   | 높음, 버려도 되는 코드에만 적합 | 중간, 핵심 지점에서 사람 판단      | 낮음, 단계마다 체계적 검증                             |

Kaggle 자료는 두 끝의 가장 큰 차이를 검증 방식으로 본다(PDF p.14). 테스트는 결정적인 부분을, eval은 비결정적인 부분(에이전트의 경로, 도구 선택, 최종 응답의 품질)을 검증한다. 이 입장은 Kaggle 자료의 정의다. 다른 정의에서는 명세와 리뷰만으로 구조적 개발로 볼 수도 있다.

## 핵심 개념

### 1. 스펙트럼의 축은 구조와 검증이다

Kaggle 자료는 "핵심 차이는 AI를 쓰는지가 아니라, AI 출력 주변에 얼마나 많은 구조, 검증, 사람의 판단이 있는지"라고 쓴다(PDF p.12). 같은 에이전트를 쓰더라도 하네스(지침, 도구, 검증 장치)를 얼마나 의도적으로 구성했는지에 따라 두 끝 중 어디에 놓일지가 정해진다(PDF p.31).

### 2. 세 질문으로 위치 재기

이 트랙은 Kaggle 표에 없는 **책임** 축을 추가해 세 질문으로 작업의 위치를 잰다.

| 방식                   | 누가 이해하는가                                       | 누가 검증하는가                                           | 누가 책임지는가                                   |
| ---------------------- | ----------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------- |
| Vibe Coding            | 의도만 알고 생성 코드는 읽지 않을 수 있음             | 실행 결과를 보고 사람이 판단하며, 판단의 근거가 남지 않음 | 이름상 사람이지만, 검증 근거 없이 배포될 수 있음  |
| Structured AI-Assisted | 사람이 핵심 경로를 읽음                               | 사람 검토와 일부 자동 테스트                              | 사람이 변경 단위로 승인                           |
| Agentic Engineering    | 사람은 아키텍처와 명세를, 에이전트는 구현 세부를 맡음 | 결정적 테스트와 eval, 사람의 리뷰를 병행                  | 팀이 명세와 검증 체계를 설계하고 승인 기록을 남김 |

### 3. 역할 전환: conductor와 orchestrator

Kaggle 자료는 개발자가 두 모드를 오가며 일한다고 본다(PDF p.31–33). **conductor**는 IDE에서 에이전트와 실시간으로 함께 쓰며 모든 변경을 세밀하게 지시한다. 복잡한 로직이나 낯선 코드베이스에 적합하지만, 개발자가 모든 입력을 직접 지시하면 처리량 향상이 제한된다. **orchestrator**는 목표를 정해 에이전트에 할당하고, 에이전트가 비동기로 병렬 작업한 결과를 검토한다. 이 모드는 명세를 작성하고, 작업을 분해하고, 결과를 평가하고, 제약과 테스트와 피드백 루프를 설계하는 능력을 요구한다(PDF p.33–34).

## 실패 사례 또는 반례

1. **잘 명세된 기능을 AI로 구현한 시니어 엔지니어.** Willison 기준으로 검토와 테스트가 있다면 vibe coding이 아니다. Kaggle 기준으로는 자동 검증이 없으면 Structured 쪽에 머문다. 같은 행위가 두 기준에서 다르게 분류되므로, 용어 다툼이 아니라 기준을 먼저 정해야 한다.
2. **명세 파일은 있는데 테스트가 없는 저장소.** Kaggle 자료는 테스트와 eval이 둘 다 없으면 프롬프트가 아무리 정교해도 항상 vibe coding이라고 본다. 명세만 있고 검증이 없는 경우를 Structured로 볼지는 팀이 정한다.
3. **프로토타입의 결과물을 결제 로직에 재사용.** 적합한 범위가 맞지 않는 경우다. Kaggle 자료는 주말 프로토타입은 순수한 vibe coding일 수 있지만, 금융 거래를 처리하는 프로덕션 API는 Agentic Engineering을 요구한다고 쓴다(PDF p.14).

## 산출물 예시: 작업의 위치 점검표

이 점검표는 이 트랙의 권장 편집 기준이며, 외부 표준이 아니다.

```text
[ ] 생성된 변경을 사람이 읽고 다른 사람에게 설명할 수 있는가?   (Willison 기준)
[ ] 기대 동작이 실행 가능한 테스트 또는 eval로 표현되었는가?    (Kaggle 기준)
[ ] 실패했을 때 롤백 경로와 담당자가 정해졌는가?
[ ] 영향 범위 분류: 프로토타입 / 운영 데이터·결제·권한

방식 분류: 첫 두 항목은 검토와 검증 수준을 설명한다.
승인 판단: 위험도에 필요한 검증과 책임자, 되돌림 경로가 없으면 진행하지 않는다.
고위험 변경은 다른 항목이 충족돼도 누락된 필수 조건을 보완해야 한다.
```

## 경계 정리

| 주제                                      | 이 문서가 다루는 것        | 다른 문서가 다루는 것                                                                                         |
| ----------------------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------- |
| spec-driven 워크플로 (spec, plan, tasks)  | spec의 세 수준 구분        | [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents\|Coding Agents]]의 spec-driven 절, 3장 |
| 에이전트 설계 (루프, 도구, 워크플로 대비) | 용어 구분                  | [[ko/AI/Engineering/Agent_Engineering/Agent_Architectures\|Agent Architectures]]                              |
| 평가 체계                                 | 검증 축의 한 요소로서 eval | [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval-Driven Development]]       |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Foundations_and_Delegation|Foundations and Delegation]] · [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Task_Scoping_and_Delegation|Task Scoping and Delegation]] · [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_and_Architecture_Management|Spec and Architecture Management]]

## 출처

- **[1]** Andrej Karpathy, 2025-02-02 게시글 ("vibe coding"). X 원문은 열지 못했다. 인용문은 아래 [2]와 2차 자료 https://questera.ai/blogs/history-of-vibe-coding-karpathy-tweet 로 교차 확인했다. 확인일 2026-12-21.
- **[2]** Simon Willison, "Not all AI-assisted programming is vibe coding (but vibe coding rocks)", 2025-03-19 — https://simonwillison.net/2025/Mar/19/vibe-coding (확인일 2026-12-21)
- **[3]** Birgitta Böckeler, "Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl", Martin Fowler 사이트, 2025-10-15 — https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html (확인일 2026-12-21)
- **[4]** Karpathy, 2026년 초 "agentic engineering" X 게시글. 원문은 열지 못했고, 2차 자료 https://elevatex.de/blog/ai/what-is-agentic-engineering/ 의 2026-02-04 표기를 따랐다. 확인일 2026-12-21.
- **[5]** Addy Osmani, Shubham Saboo, Sokratis Kartakis, "The New SDLC with Vibe Coding", Kaggle Day 1, 2026년 5월, 51쪽, pp. 12–15, 31–34 — https://kaggle.com/whitepaper-the-new-SDLC-with-vibe-coding (확인일 2026-12-21).
