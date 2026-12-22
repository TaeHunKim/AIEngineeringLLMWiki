---
order: 3
title: Kiro Specs
---

# Kiro Specs

Kiro는 IDE 중심의 agentic 개발 제품이고, 그 spec 기능은 요구사항 또는 설계에서 시작해 `tasks.md`까지 이어지는 구조화된 작업 흐름이다. 이 문서는 공식 문서에 근거해 Feature Spec, Bugfix Spec, steering, hooks를 정리한다.

> 근거 유형: **공식 문서 기준, 직접 미실행.** 이 검토에서는 IDE·CLI·Web·Mobile 중 어느 환경에서도 실행하지 않았다. 확인일 2026-12-21.

## 근거

| 항목                  | 값                                                                                                                                                                                                                                                                                        |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 공식 문서             | https://kiro.dev/docs/specs/ (Feature Specs: https://kiro.dev/docs/specs/feature-specs/ 의 requirements-first, tech-design-first 하위 페이지. Bugfix Specs: https://kiro.dev/docs/specs/bugfix-specs/ . steering: https://kiro.dev/docs/steering/ . hooks: https://kiro.dev/docs/hooks/ ) |
| 버그 페이지 갱신 표시 | "Page updated: August 4, 2026" (bugfix 페이지 하단)                                                                                                                                                                                                                                       |
| 기능 도입일           | 2026-02-18. 블로그 "New spec types: fix bugs and build on top of existing apps"와 IDE 0.10 changelog가 같은 날짜로 Design-First와 Bugfix 워크플로를 소개한다                                                                                                                              |
| 버전 고정             | 없음(웹 문서). IDE 버전별 기능 차이는 확인하지 않았다                                                                                                                                                                                                                                     |

## Feature Spec

산출물은 `requirements.md`, `design.md`, `tasks.md` 세 개다. 워크플로는 두 가지다.

- **Requirements-First**: 요구사항 → 설계 → 작업. 만들 시스템의 동작을 알고 있고 아키텍처를 설계 과정에서 정할 때 쓴다.
- **Design-First**: 설계 → 요구사항 → 작업. 아키텍처나 저수준 설계가 먼저 있고, 그 설계에서 실현 가능한 요구사항을 도출할 때 쓴다. 성능이나 규정 준수처럼 비기능 요구가 엄격한 경우를 공식 문서는 예로 든다.

Quick Spec은 승인 게이트 없이 세 산출물을 한 번에 만든다. 공식 문서는 잘 이해된 기능에 쓰라고 권한다.

## EARS 표기

`requirements.md`는 EARS(Easy Approach to Requirements Syntax) 표기로 테스트 가능한 요구사항을 쓴다고 공식 문서에 적혀 있다. Bugfix 문서가 보이는 형식은 다음과 같다.

```text
WHEN [condition] THEN the system SHALL [expected behavior]
```

## Bugfix Spec

산출물은 `bugfix.md`, `design.md`, `tasks.md`다.

- **Current Behavior (Defect)**: `WHEN [condition] THEN the system [incorrect behavior]`. 결함을 명시한다.
- **Expected Behavior (Correct)**: `... THEN the system SHALL [correct behavior]`. 기대 동작을 명시한다.
- **Unchanged Behavior (Regression Prevention)**: `... THEN the system SHALL CONTINUE TO [existing behavior]`. 바뀌면 안 되는 동작을 명시한다.

design 단계는 원인을 분석하고 속성(property)을 정한다. 공식 문서가 드는 속성은 세 가지다. 현재 구현이 잘못된 동작을 보인다는 것, 수정 후에는 올바르게 동작한다는 것, 수정되지 않은 동작은 계속 작동한다는 것이다. tasks 단계는 property-based test(PBT)를 포함하며, 버그 재현, 수정 검증, 회귀 없음을 확인하도록 구성된다.

## steering

Steering은 프로젝트의 규칙을 markdown 파일로 두어 매 대화에서 같은 설명을 반복하지 않게 하는 기능이다. 작업공간 steering은 `.kiro/steering/`, 전역 steering은 `~/.kiro/steering/`에 둔다. 공식 표는 AGENTS.md 지원도 표시한다. 공식 steering 문서의 포함 방식은 `always`(매 상호작용), `fileMatch`(파일 패턴 일치), `manual`(명시적 참조), `auto`(요청과 설명 일치)다. Custom agent에서는 steering을 resources에 명시해야 한다.

## hooks

Hook은 세션에서 이벤트가 발생할 때 shell 명령이나 agent prompt를 자동 실행한다. 공식 문서가 드는 용도는 다음과 같다. 파일 변경 뒤 린터나 포매터 실행, 도구 실행 차단(PreToolUse 게이트), 새 소스 파일에 대한 테스트 생성, 커밋 전 검사.

## tasks 실행과 wave

공식 문서에 따르면 Kiro는 `tasks.md`의 의존성을 분석해 작업을 wave로 나눈다. Wave 1은 의존성이 없는 작업이고, Wave 2는 Wave 1이 끝나 실행 가능해진 작업이다. 같은 wave 안의 작업은 동시에, wave는 순서대로 실행된다. `*`가 붙은 선택 하위 작업은 완료 조건에 들어가지 않는다.

## 플랫폼 지원 (공식 표)

| 기능                                 | IDE  | CLI    | Web    | Mobile |
| ------------------------------------ | ---- | ------ | ------ | ------ |
| Feature Specs                        | 지원 | 지원   | 지원   | 지원   |
| Bugfix Specs                         | 지원 | 지원   | 지원   | 지원   |
| Quick Spec                           | 지원 | 지원   | 지원   | 지원   |
| Parallel task execution              | 지원 | 지원   | 지원   | 지원   |
| Analyze Requirements                 | 지원 | 지원   | 미지원 | 미지원 |
| Correctness (property-based testing) | 지원 | 미지원 | 미지원 | 미지원 |

Mobile에서는 spec 화면이 requirements.md, design.md, tasks.md만 보여 준다. bugfix.md는 Web이나 agent와의 대화에서 읽어야 한다고 공식 표에 적혀 있다.

## 시점에 따른 노후화

Kiro는 IDE 버전과 함께 기능이 바뀐다. 2026-02-18 이전의 Kiro 비교 자료에는 Design-First와 Bugfix가 없을 수 있다. 이 문서의 기능 서술은 2026-12-21에 읽은 공식 페이지 기준이다.

## 한계

- 이 검토에서는 IDE·CLI·Web·Mobile 어느 환경에서도 직접 실행하지 않았다. 워크플로 화면과 실제 산출물 형식은 확인하지 못했다.
- 라이선스와 플랫폼별 세부 동작은 미확인이다.
- 가격과 플랜은 본문에 쓰지 않는다.

## 관련 개념

- [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]: 원칙과 판단 기준
- [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD Tools]]: 도구 비교
