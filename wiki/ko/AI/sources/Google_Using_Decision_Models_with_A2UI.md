---
aliases:
  - ai/sources/google_using_decision_models_with_a2ui
---

# Using Decision Models with A2UI

## 메타데이터

- **저자**: Greg Spencer, Vishal Motwani
- **발행 시점**: 2026-12-21
- **자료 유형**: 기술 블로그
- **관련 분야**: AI Engineering
- **출처 (URL)**: [Google Developers Blog — Using decision models with A2UI](https://developers.googleblog.com/using-decision-models-with-a2ui/)
- **확인일**: 2026-12-22

## 요약

Google은 `a2ui-agent-experimental` Python SDK 확장으로 UI 선택과 콘텐츠 생성을 분리하는 패턴을 소개한다. Decision Model이 사전 정의된 선택지를 판정하고, 필요한 경우 생성형 LLM이 콘텐츠를 작성한다. SDK는 표준 A2UI 메시지를 출력하며, 확장의 API는 실험적이다. 이 패턴은 프로토콜 자체의 필수 기능이 아니다.

## 선택과 콘텐츠 생성의 분리

- `DecisionBatch`는 공유 입력에 대한 yes/no, 고정 후보 choice, score 질문을 묶는다. 모델은 질문별 답과 확률을 반환하며, 앞선 선택에 따라 후속 batch의 질문을 정할 수 있다.
- `DecisionCascadeRouter`는 LLM 호출 전에 UI 필요 여부와 template을 판단하고 필요한 catalog 범위를 좁힐 수 있다. 이후에도 Express가 화면을 생성하는 구성이 가능하다.
- `DecisionFormat`은 LLM이 작성한 콘텐츠를 바탕으로 등록된 template의 선택적 component와 data slot을 결정한다. 대상 template이 없거나 판정이 불확실할 때의 fallback은 설정에 달려 있으며 Express fallback에는 `fallbackDsl` 또는 호출자가 제공한 생성 함수 등 필요한 구성이 있어야 한다. 텍스트 응답도 가능한 경로다.
- 등록된 선택지는 구조를 제한하지만 선택·binding의 정답을 보장하지 않는다. 도메인 데이터로 정확성과 threshold를 평가해야 한다. 구현 세부와 변경 가능성은 [공식 가이드](https://a2ui.org/guides/decision-models/)를 참조한다.

## 사례와 평가의 범위

- **Typeahead**: [공식 데모](https://github.com/a2ui-project/labs/tree/main/samples/typeahead)는 부분 입력에서 회의 template을 고르고 추출한 참석자·날짜·시간을 채운다. 비생성 extractor를 쓰고 template이 맞는 경로에서는 LLM 없이 동작할 수 있다.
- **Card Dealer**: [공식 데모](https://github.com/a2ui-project/labs/tree/main/samples/card-dealer)는 LLM이 텍스트 답변을 쓴 뒤 카드로 표현할 레코드인지 판정한다. 필수 정보가 없으면 텍스트를 유지한다.
- **선행 사례**: [Apparite / jev2ui](https://developers.googleblog.com/fast-reliable-a2ui/)는 Jev의 UI 구조 선택과 Gemini의 콘텐츠 생성을 분리한 Google 소개 데모다.
- **독립 프로토타입**: [Midori A2UI 1.0 예제](https://yosuke4061.com/new_toppage/briefings/brief178_en/)는 `gemini-decision-1`로 화면 유형과 선택적 control을 고르고 코드로 A2UI 메시지를 만든다. 공개 예제이지 여기서 검증한 운영 배포 사례는 아니다.
- **인접 사례**: [Open Forms + Camunda](https://open-forms.readthedocs.io/en/3.5.6/manual/forms/examples/camunda7.html#examples-camunda)는 OMG DMN 결정표로 기존 폼의 진행 가능 여부를 제어한다. 학습형 Decision Model이나 A2UI 생성 사례와는 다르다.

Google 팀의 자체 평가에서는 구조화된 화면 16개에 대해 `DecisionFormat`과 Express가 각각 93.8%를 통과했고 `DecisionFormat`의 입력 토큰은 약 1/12이었다. 이는 해당 테스트의 결과이지 다른 workload에 일반화할 수 있는 보장은 아니다. 원문의 decision batch 지연은 전체 응답이나 렌더링 지연과 다르다.

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI]] · [[ko/AI/Engineering/Model_Engineering/Model_Types/Decision_Models|Decision Models]]
