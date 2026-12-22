---
title: Agentic Software Engineering
order: 0
---

# Agentic Software Engineering

## 개요

Agentic Software Engineering 트랙은 **소프트웨어 변경을 만드는 과정에 AI 에이전트를 넣을 때, 무엇을 맡기고, 결과를 무엇으로 확인하며, 누가 책임지는지**를 다룬다. 코딩 에이전트가 여러 파일을 읽고 고치고 테스트를 실행하는 일은 이제 흔하지만, 그렇게 만들어진 변경을 받아들일지 판단하는 기준은 모델 벤치마크 점수만큼 정리되어 있지 않다.

이 트랙의 중심 질문은 하나다. **에이전트가 만든 변경을 무엇으로 받아들일 수 있는가?** 답은 모델이 얼마나 강한지보다, 변경이 명세를 만족하는지, 그 사실을 보여 주는 증거가 있는지, 사람이 그 변경을 책임질 수 있는 상태인지에 달려 있다. 일곱 개 장은 이 질문을 작업 흐름 순서대로 나눈다.

처음 읽는다면 [[ko/AI/Agentic_Software_Engineering/A_First_Change_End_to_End|A First Change, End to End]]에서 작은 버그 한 건을 이슈부터 배포 후 확인까지 따라가 보는 것이 장 구성을 가장 빨리 이해하는 방법이다.

## 트랙 지도

<img src="assets/agentic-software-engineering-map.svg" alt="위임부터 명세, 구현·검증, 사람의 리뷰와 병합, 배포 및 개선까지 이어지는 흐름과 이를 뒷받침하는 저장소 환경·병렬 작업">

한 변경의 흐름을 중심으로 저장소 환경과 장기·병렬 작업이 각 단계를 지원한다. 번호는 장 번호이며 반드시 고정된 실행 순서는 아니다.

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

### 2. [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Repository_Context_and_Harness|Repository Context and Harness]]

- [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Instruction_Architecture|Instruction Architecture]]
- [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Skills_and_Reusable_Workflows|Skills and Reusable Workflows]]
- [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Codebase_Harness_and_Sensors|Codebase Harness and Sensors]]

### 3. [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_and_Architecture_Management|Spec and Architecture Management]]

- [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]
- [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD|Executable Specs and BDD]]
- [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions|Brownfield and Architecture Decisions]]

### 4. [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Implementation_and_Verification|Implementation and Verification]]

- [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Agentic_TDD_and_Bugfixing|Agentic TDD and Bugfixing]]
- [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Refactoring_and_System_Migration|Refactoring and System Migration]]
- [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch Verification and Test Quality]]

### 5. [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Review_Security_and_Merge|Review, Security and Merge]]

- [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code Review and Approval Workflows]]
- [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Change_Security_and_Zero_Trust|Change Security and Zero Trust]]

### 6. [[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Long_Running_and_Parallel_Work|Long-Running and Parallel Work]]

- [[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Session_Handoff_and_Long_Horizon_Tasks|Session Handoff and Long-Horizon Tasks]]
- [[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Parallel_Worktrees_and_Integration|Parallel Worktrees and Integration]]
- [[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Async_CI_and_Remote_Agents|Async CI and Remote Agents]]

### 7. [[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Delivery_and_Outcomes|Delivery and Outcomes]]

- [[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Release_and_Incident_Attribution|Release and Incident Attribution]]
- [[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Productivity_Quality_and_DORA_Metrics|Productivity, Quality and DORA Metrics]]
- [[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Team_Culture_and_Developer_Growth|Team Culture and Developer Growth]]

### 참조. [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool Reference]]

- [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Coding_Agent_Tools|Coding Agent Tools]]
  - [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Claude_Code|Claude Code]]
  - [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Codex|Codex]]
  - [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Antigravity|Antigravity]]
  - [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/OpenCode|OpenCode]]
  - [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Other_Coding_Agents|Other Coding Agents]]
- [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD Tools]]
  - [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/GitHub_Spec_Kit|GitHub Spec Kit]]
  - [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/OpenSpec|OpenSpec]]
  - [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/Kiro_Specs|Kiro Specs]]
  - [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/Other_SDD_Approaches|Other SDD Approaches]]

## 읽는 경로

- **개인 개발자**: 시작점 → 1장 → 4장. 명세를 직접 써야 할 때 3장을 본다.
- **리뷰어**: 5장 → 4장의 패치 검증 → 1장의 Task Scoping(요청에 완료 조건이 있는지 판단하는 기준).
- **팀 리드**: 1장 → 2장 → 5장 → 6장 → 7장. 장 단위의 조직 운영 판단은 6장과 7장에서 다룬다.

## 참조 영역

제품별 동작(권한 모드의 실제 이름, 지침 파일의 탐색 범위, 기본 샌드박스 설정 등)은 개념 장에 두지 않는다. 개념 장은 도구 중립 원칙을 설명하고, [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool Reference]]는 확인일이 붙은 제품 사실을 모은다. 제품 사실은 자주 바뀌므로 개념 장에서는 인용하지 않고 링크로만 연결한다.

## 분야별 주요 자료

자료 노트마다 요약이 있으므로 여기서는 이 트랙을 읽을 때 먼저 볼 자료만 고르고, 읽는 이유를 한 줄로 적었다.

### 용어와 정의

- [[ko/AI/sources/Spec_Driven_and_Agentic_Engineering_Literature|Spec-Driven and Agentic Engineering Literature]]: vibe coding과 agentic engineering 용어의 출처 목록. 주장마다 어디까지 뒷받침되는지 확인할 때 본다.
- [[ko/AI/sources/Kaggle_Vibe_Coding_Day1_The_New_SDLC|Kaggle Vibe Coding Day 1]]: 바이브 코딩에서 Agentic Engineering으로 넘어가는 스펙트럼과 SDLC 재편. 1장의 용어 축이 여기서 왔다.

### 명세와 검증

- [[ko/AI/sources/Kaggle_Vibe_Coding_Day5_Spec_Driven_Development|Kaggle Vibe Coding Day 5]]: 명세, BDD, 리뷰 운영 단계. 3장과 5장의 실무 흐름을 대조할 때 본다.
- [[ko/AI/sources/Kaggle_Vibe_Coding_Day4_Security_and_Evaluation|Kaggle Vibe Coding Day 4]]: Underspecification Gap과 보안·평가 체계. 4장과 5장의 판단 기준에 대응한다.

### 도구 기능

- [[ko/AI/sources/Kaggle_Vibe_Coding_Day3_Agent_Skills|Kaggle Vibe Coding Day 3]]: 스킬 구조, progressive disclosure, 평가. 2장의 스킬 절과 함께 읽는다.
- [[ko/AI/sources/Coding_Agent_Vendor_Docs|Coding Agent Vendor Docs]]: Tool Reference 제품 페이지가 근거로 쓰는 1차 문서 목록. 제품 사실을 확인할 때 먼저 본다.
- [[ko/AI/sources/SDD_Tools_Primary_Docs|SDD Tools Primary Docs]]: Spec Kit, OpenSpec, Kiro, BMAD-METHOD의 확인 버전과 commit 기록.

### 실증 연구와 사례

- [[ko/AI/sources/AI_Assisted_Development_Empirical_Studies|AI-Assisted Development Empirical Studies]]: 생산성과 병합 판정 실증을 증거 등급으로 나눈 노트. 등급이 같아도 결과를 직접 비교하지 않는다는 한계가 적혀 있다.
- [[ko/AI/sources/Production_Engineering_Case_Studies|Production Engineering Case Studies]]: 기업이 코딩 에이전트를 제품 개발에 쓴 사례 여섯 건. 모두 회사 자신의 글이므로 주장과 글이 밝힌 한계를 나눠 읽는다.

### 운영과 품질

- [[ko/AI/sources/Prototype_to_Production|Prototype to Production]]: 프로토타입을 프로덕션으로 옮길 때의 평가, CI/CD, 관측. 6장과 7장의 운영 질문에 연결된다.
- [[ko/AI/sources/Agent_Quality|Agent Quality]]: 비결정적 에이전트의 trajectory 평가와 관측 기반 품질 관리. 5장의 증거 패키지 설계에 참고한다.

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]] · [[ko/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval-Driven Development]]

## 출처

- **[1]** Addy Osmani, Shubham Saboo, Sokratis Kartakis, "The New SDLC with Vibe Coding", Kaggle Day 1, 2026년 5월, 51쪽 — https://kaggle.com/whitepaper-the-new-SDLC-with-vibe-coding (확인일 2026-12-21).
- **[2]** Simon Willison, "Not all AI-assisted programming is vibe coding (but vibe coding rocks)", 2025-03-19 — https://simonwillison.net/2025/Mar/19/vibe-coding (확인일 2026-12-21)
- **[3]** Birgitta Böckeler, "Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl", Martin Fowler 사이트, 2025-10-15 — https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html (확인일 2026-12-21)
