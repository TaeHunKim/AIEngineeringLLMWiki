---
order: 4
---

# Implementation and Verification (구현과 검증)

## 개요

에이전트가 코드를 쓰는 속도가 빨라질수록, 그 결과를 판정하는 일이 병목이 된다. 구현 단계의 질문은 "에이전트가 코드를 만들었는가"가 아니라 "그 변경이 의도한 동작을 하고, 기존 동작을 깨지 않으며, 근거를 제시할 수 있는가"다. 이 챕터는 패치 하나를 판정하는 방법을 다룬다.

## 문서 구성

- [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]]: 테스트 품질의 양방향 오류, 생성 테스트의 분모 문제, 자동 검증 통과와 merge 가능성의 차이, 검증 증거의 종류와 미실행 검사 기록

## 핵심 질문

> 이 패치가 통과했다는 사실은 무엇을 보장하고, 무엇은 보장하지 않는가?

테스트 통과는 "테스트가 확인한 범위에서 동작이 유지되었다"는 뜻이다. 테스트가 확인하지 않은 범위, 테스트 자체의 결함, 테스트로 측정하기 어려운 의도 적합성은 별도 증거로 채워야 한다.

## 관통 예시

[[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_and_Architecture_Management|Spec_and_Architecture_Management]] 챕터와 같은 **배송비 경계값 버그**(교육용 가상 사례)를 쓴다. 코드와 수치는 실제로 실행해 검증한 것이 아니다.

## 관련 개념

[[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval_Driven_Development]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Validity_and_Benchmark_Auditing|Eval_Validity_and_Benchmark_Auditing]]

## 출처

- Kaggle 5-Day Vibe Coding Day 4, Kartakis 외, May 2026 — https://www.kaggle.com/whitepaper-vibe-coding-agent-security-and-evaluation (확인일 2026-12-21)
