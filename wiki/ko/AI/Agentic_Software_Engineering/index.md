---
title: Agentic Software Engineering
order: 0
---

# Agentic Software Engineering

## 개요

Agentic Software Engineering 트랙은 **소프트웨어 변경을 만드는 과정에 AI 에이전트를 넣을 때, 무엇을 맡기고, 결과를 무엇으로 확인하며, 누가 책임지는지**를 다룬다. 코딩 에이전트가 여러 파일을 읽고 고치고 테스트를 실행하는 일은 이제 흔하지만, 그렇게 만들어진 변경을 받아들일지 판단하는 기준은 모델 벤치마크 점수만큼 정리되어 있지 않다.

이 트랙의 중심 질문은 하나다. **에이전트가 만든 변경을 무엇으로 받아들일 수 있는가?** 답은 모델이 얼마나 강한지보다, 변경이 명세를 만족하는지, 그 사실을 보여 주는 증거가 있는지, 사람이 그 변경을 책임질 수 있는 상태인지에 달려 있다. 일곱 개 장은 이 질문을 작업 흐름 순서대로 나눈다.

처음 읽는다면 [[ko/AI/Agentic_Software_Engineering/A_First_Change_End_to_End|A First Change, End to End]]에서 작은 버그 한 건을 이슈부터 배포 후 확인까지 따라가 보는 것이 장 구성을 가장 빨리 이해하는 방법이다.

## 용어 정리

아래 세 용어는 표준 정의가 아니라 이 트랙이 문서 전체에서 쓰는 **편집상 작업 정의(editorial working definition)**다.

| 용어                         | 이 트랙에서의 작업 정의                                                                                                                           | 주된 출처                                                           |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Vibe Coding                  | 생성된 코드를 읽거나 검증하지 않고, 실행 결과가 그럴듯하면 받아들이는 개발 방식                                                                   | Karpathy 게시글(2025-02-02), Willison 해설(2025-03-19)              |
| Agentic Engineering          | 에이전트를 쓰되, 명세·자동 검증·사람의 판단과 책임을 설계해 결과를 통제하는 개발 방식                                                             | Kaggle Day 1 자료(2026-05), Karpathy 2026년 게시글(2차 자료로 확인) |
| Agentic Software Engineering | Agentic Engineering의 실무를 소프트웨어 변경 단위로 묶은 이 트랙의 범주. 요구 정리, 위임, 명세, 구현, 검증, 리뷰, 배포 후 확인까지 전 과정을 포함 | 이 트랙의 정의                                                      |

Vibe Coding에서 Agentic Engineering으로 넘어가는 축은 "AI를 쓰는가"가 아니라 "출력 주변에 구조, 검증, 사람의 판단이 얼마나 있는가"다. Kaggle Day 1 자료도 같은 축을 쓴다.

## AI Engineering과의 경계

| 구분      | AI Engineering                                                                                                                                           | Agentic Software Engineering                                |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| 질문      | AI 시스템을 어떻게 설계, 구축, 운영하는가                                                                                                                | 소프트웨어를 에이전트와 함께 어떻게 만들고 검증하는가       |
| 검증 대상 | AI 시스템의 동작 품질 (예: [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval-Driven Development]]의 에이전트 버전 비교) | 특정 변경이 명세를 만족하고 회귀를 일으키지 않았는지        |
| 산출물    | 모델, 프롬프트, 검색, 에이전트 런타임, 평가 체계                                                                                                         | 저장소의 변경과 그 증거 (테스트 결과, 리뷰 기록, 배포 확인) |
| 대표 문서 | [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents\|Coding Agents]] (에이전트 구성 요소)                                             | 이 트랙의 각 장                                             |

같은 도구가 두 트랙에 모두 등장한다. 코딩 에이전트의 내부 구조는 AI Engineering의 주제이고, "이 저장소에서 이 변경을 받아들일지"는 이 트랙의 주제다.

## 목차

### 시작점

- [[ko/AI/Agentic_Software_Engineering/A_First_Change_End_to_End|A First Change, End to End]] — 배송비 경계값 버그 한 건을 이슈부터 배포 후 확인까지 (가상 사례)

### 1. Foundations and Delegation

- [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Foundations_and_Delegation|Foundations and Delegation]] — 챕터 허브
  - [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/From_Vibe_Coding_to_Agentic_Engineering|From Vibe Coding to Agentic Engineering]]
  - [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Task_Scoping_and_Delegation|Task Scoping and Delegation]]
  - [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]]

### 2. Repository Context and Harness

### 3. [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_and_Architecture_Management|Spec and Architecture Management]]

### 4. [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Implementation_and_Verification|Implementation and Verification]]

### 5. [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Review_Security_and_Merge|Review, Security and Merge]]

### 6. Long-Running and Parallel Work

### 7. Delivery and Outcomes

## 읽는 경로

- **개인 개발자**: 시작점 → 1장 → 4장. 명세를 직접 써야 할 때 3장을 본다.
- **리뷰어**: 5장 → 4장의 패치 검증 → 1장의 Task Scoping(요청에 완료 조건이 있는지 판단하는 기준).
- **팀 리드**: 1장 → 2장 → 5장 → 6장 → 7장. 장 단위의 조직 운영 판단은 6장과 7장에서 다룬다.

## 참조 영역

제품별 동작(권한 모드의 실제 이름, 지침 파일의 탐색 범위, 기본 샌드박스 설정 등)은 개념 장에 두지 않는다. 개념 장은 도구 중립 원칙을 설명하고, [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool Reference]]는 확인일이 붙은 제품 사실을 모은다. 제품 사실은 자주 바뀌므로 개념 장에서는 인용하지 않고 링크로만 연결한다.

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]] · [[ko/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval-Driven Development]]

## 출처

- [1] Kaggle, "The new SDLC with vibe coding" (Day 1, 2026-05 표기). 로컬 사본 `Day_1_v3.pdf` 기준, 공개 URL은 확인하지 못함. 확인일 2026-12-21.
- [2] Simon Willison, "Not all AI-assisted programming is vibe coding (but vibe coding rocks)", 2025-03-19 — https://simonwillison.net/2025/Mar/19/vibe-coding (확인일 2026-12-21)
- [3] Birgitta Böckeler, "Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl", Martin Fowler 사이트, 2025-10-15 — https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html (확인일 2026-12-21)
