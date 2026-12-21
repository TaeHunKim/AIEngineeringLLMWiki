---
title: Repository Context and Harness
order: 2
---

# Repository Context and Harness

## 개요

에이전트가 저장소 안에서 일을 제대로 하려면 세 가지가 맞아야 한다. 첫째, 지금 작업에 어떤 지침이 적용되는지 알 수 있어야 한다. 둘째, 반복되는 절차가 스킬로 묶여 필요할 때만 불려 와야 한다. 셋째, 에이전트가 낸 결과를 사람보다 먼저 도구가 검사해야 한다. 이 장은 그 셋을 저장소 쪽에서 정비하는 방법을 다룬다.

같은 주제를 모델과 런타임 쪽에서 보는 내용은 [[ko/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]]이 담당한다. 이 장은 "이 저장소에서 무엇을 어떻게 고칠 것인가"에 답한다.

## 세 문서

- [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Instruction_Architecture|Instruction Architecture]]: 지침 파일을 계층으로 배치하는 원칙, 지침이 실제로 적용되는지 확인하는 방법, 규칙(모델이 읽음)과 강제(hook·CI)의 구분.
- [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Skills_and_Reusable_Workflows|Skills and Reusable Workflows]]: SKILL.md 구조, progressive disclosure, 트리거·실행·토큰 예산·회귀 평가, 버전 고정과 PR 검토.
- [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Codebase_Harness_and_Sensors|Codebase Harness and Sensors]]: guides와 sensors, 빠른 로컬 검증, 구조 테스트, 수정 방법을 담은 린터 메시지, worktree별 관측, 로컬 hook과 원격 CI의 관계.

## 핵심 질문

**에이전트가 이 저장소에서 무엇을 읽고, 무엇을 재사용하고, 무엇으로 자기 결과를 확인하도록 정비할 것인가?**

세 문서는 입력에서 검증으로 이어진다. 지침은 작업을 시작할 때 읽는 맥락이고, 스킬은 작업 중에 불러오는 절차이며, 센서는 작업이 끝난 뒤 결과를 판정하는 장치다.

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/index|Agentic Software Engineering]] · [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Foundations_and_Delegation|Foundations and Delegation]] · [[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic Context Management]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills and Protocols]] · [[ko/AI/Engineering/Harness_Engineering/Agent_Workbench|Agent Workbench]]
