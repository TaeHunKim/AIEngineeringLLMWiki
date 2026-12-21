---
order: 5
---

# Review, Security and Merge (리뷰, 보안과 병합)

## 개요

에이전트가 만든 변경이 main에 들어가기까지의 마지막 관문은 리뷰, 권한, 병합이다. 생성 속도가 빨라지면 리뷰 대기열이 늘고, 리뷰어는 코드를 덜 자세히 읽거나 자동 승인에 기대기 쉽다. 이 챕터는 리뷰에 무엇을 제공하고 누가 승인하며 어떤 권한으로 병합하는지, 그리고 그 판단을 팀 정책으로 어떻게 정할지를 다룬다.

## 문서 구성

- [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code_Review_and_Approval_Workflows]]: PR 증거 패키지, 사람 리뷰와 에이전트 사전 리뷰의 역할, 리뷰 운영 모델, 승인 피로와 조건부 승인, 수정 push 후 재승인과 merge 책임
- [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Change_Security_and_Zero_Trust|Change_Security_and_Zero_Trust]]: 비신뢰 입력과 변경 유형별 심사 순서, Vibe Diff와 사람 승인, GitHub Action의 실행 주체·설정 복원·후속 step 권한, 제품별 권한 규칙 이식 시험

## 핵심 질문

> 이 변경을 main에 넣어도 된다는 판단을, 누가 어떤 증거로, 어떤 권한으로 내리는가?

## 관통 예시

[[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_and_Architecture_Management|Spec_and_Architecture_Management]] 챕터의 **배송비 경계값 버그**(교육용 가상 사례)를 PR까지 따라간다. 코드와 수치는 실제로 실행해 검증한 것이 아니다.

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Implementation_and_Verification|Implementation_and_Verification]] · [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions_and_Hooks]] · [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]]

## 출처

- Kaggle 5-Day Vibe Coding Day 5, Lee Boonstra, May 2026 — https://www.kaggle.com/learn-guide/5-day-agents-vibecoding (확인일 2026-12-21)
