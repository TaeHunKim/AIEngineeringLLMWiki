---
order: 3
---

# Spec and Architecture Management (명세와 아키텍처 관리)

## 개요

코딩 에이전트에게 맡기는 작업이 커질수록 두 질문이 중요해진다. 첫째, 이번 변경에서 **무엇이 참이어야 하는가**(명세). 둘째, 기존 시스템에서 **무엇이 그대로 남아야 하는가**(보존). 에이전트는 빈칸을 그럴듯하게 채우므로, 명세와 보존 조건이 문서로 고정되지 않으면 결과가 사람의 의도에서 조용히 벗어난다. 이 챕터는 그 고정 방법과 기존 시스템에서 변경하는 방법을 다룬다.

## 문서 구성

- [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec_Driven_Development]]: SDD의 정의, 세 가지 엄격도, 표준 워크플로, 적용 기준
- [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD|Executable_Specs_and_BDD]]: 모호성, 경계값, Given/When/Then과 EARS 같은 표기, 명세 권위와 실행 검증의 관계
- [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions|Brownfield_and_Architecture_Decisions]]: 현재·변경·보존 동작의 분리, characterization test, 영향 분석, 결정 기록(ADR)

도구별 산출물 구조와 설정은 이 챕터가 아니라 [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD_Tools]]에서 다룬다. 이 챕터는 도구와 무관한 개념과 선택 기준만 다룬다.

## 핵심 질문

> 이 변경에서 참이어야 할 것은 무엇이고, 그대로 남아야 할 것은 무엇이며, 그 판단을 누가 어떤 근거로 승인하는가?

명세는 "무엇을"을 고정하고, 보존 조건은 "무엇을 건드리면 안 되는가"를 고정한다. 둘 중 하나만 있으면 에이전트는 빈 곳에서 가정을 만든다.

## 관통 예시

챕터 전체에서 **배송비 경계값 버그**를 쓴다. 이는 교육용 가상 사례다. 주문 금액 50,000원 이상이면 배송비가 0원이어야 하는데, 정확히 50,000원일 때 3,000원이 부과된다고 가정한다. 코드와 수치는 실제로 실행해 검증한 것이 아니다. 명세 → 보존 조건 → 테스트 → 리뷰 증거 순서로 이 사례를 따라간다.

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding_Agents]] · [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]] · [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD_Tools]]

## 출처

- Birgitta Böckeler, "Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl", martinfowler.com, 2025-10-15 — https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html (확인일 2026-12-21)
- Kaggle 5-Day Vibe Coding Day 4 "Vibe Coding Agent Security and Evaluation", Kartakis 외, May 2026 — https://www.kaggle.com/whitepaper-vibe-coding-agent-security-and-evaluation (확인일 2026-12-21)
