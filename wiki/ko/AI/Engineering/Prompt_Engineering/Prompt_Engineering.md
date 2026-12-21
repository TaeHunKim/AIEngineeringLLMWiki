---
order: 0
nav_order: 20
aliases:
  - ai/engineering/prompt_engineering
---

# Prompt Engineering (프롬프트 엔지니어링)

## 개요

**Prompt Engineering**은 LLM에게 전달하는 입력 텍스트(프롬프트)를 설계하여 원하는 출력을 이끌어내는 기술이다. 모델 가중치를 변경하지 않고 **입출력 인터페이스만으로 모델 동작을 제어**한다.

## 하위 문서

| 문서                                                                                                  | 내용                                                  |
| ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| [[ko/AI/Engineering/Prompt_Engineering/System_and_Role_Prompting\|System_and_Role_Prompting]]         | System Prompt 구조 설계, 역할 부여, Constitutional AI |
| [[ko/AI/Engineering/Prompt_Engineering/Few_shot_Prompting\|Few_shot_Prompting]]                       | 예시로 가르치기 — Zero/One/Few-shot (Brown 2020)      |
| [[ko/AI/Engineering/Prompt_Engineering/Chain_of_Thought\|Chain_of_Thought]]                           | 단계적 추론 유도 — CoT/ToT/Self-Consistency           |
| [[ko/AI/Engineering/Prompt_Engineering/Sampling_Controls\|Sampling_Controls]]                         | Temperature/Top-K/Top-P/Min-P로 출력 다양성 제어      |
| [[ko/AI/Engineering/Prompt_Engineering/Structured_Output\|Structured_Output]]                         | JSON·Schema·의미 검증 구분, provider 계약과 실패 처리 |
| [[ko/AI/Engineering/Prompt_Engineering/Automatic_Prompt_Optimization\|Automatic_Prompt_Optimization]] | APE/OPRO/TextGrad·GEPA, DSPy 선택·컴파일·독립 평가    |

정적 prefix를 재사용하는 방법은 [[ko/AI/Engineering/Context_Engineering/Prompt_Caching|Prompt_Caching]], 추론 시점 연산을 늘리는 방법은 [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/Test_Time_Compute_Scaling|Test_Time_Compute_Scaling]]에서 다룬다.

## 프롬프트 설계 원칙

```
1. 명확한 역할 부여     "당신은 시니어 Python 개발자입니다."
2. 구체적 지시         "3단계로 나누어 설명하세요."
3. 형식 명세           "JSON 형식으로 반환하세요: {key: value}"
4. 예시 제공           "예시: [입력] → [출력]"
5. 제약 조건           "200자 이내로, 전문 용어 없이"
```

## Model Engineering과의 차이

```
Model Engineering:  모델 가중치 변경 (비용 높음, 효과 영구적)
Prompt Engineering: 입력 텍스트 변경 (비용 낮음, 즉시 적용)

실무 순서:
  1. 먼저 Prompt Engineering으로 목표 달성 시도
  2. 부족하면 Fine-Tuning 검토
  3. 그래도 부족하면 Model Engineering 전체 고려
```

## Reasoning 모델 시대의 변화

o1/o3, Claude Extended Thinking, Gemini Deep Think 같은 reasoning 모델은 CoT를 내부적으로 수행하므로, "단계별로 생각해" 같은 유도 문구의 역할이 줄어들고 thinking budget 같은 API 파라미터 제어로 무게중심이 옮겨가고 있다. reasoning 모델이 반환한 thinking/reasoning은 버리거나 고치지 말고 그대로 다음 요청에 돌려주는 것(preserved thinking, append-only)이 원칙이며, 일부 모델은 앞선 히스토리를 바꾸면 오류를 낸다([Anthropic 문서](https://platform.claude.com/docs/en/build-with-claude/preserved-thinking), [OpenAI 문서](https://developers.openai.com/api/docs/guides/reasoning)). 자세한 내용은 [[ko/AI/Engineering/Prompt_Engineering/Chain_of_Thought|Chain_of_Thought]] 참고.

## AI Engineering에서의 역할

Prompt Engineering은 가중치 변경 없이 동작을 조정하는 수단이다. 개선 효과는 task와 실패 원인에 따라 다르며, retrieval·tool·학습 데이터 문제와 구분해 평가한다.

## 관련 개념

[[ko/AI/Engineering/Model_Engineering/Model_Engineering|Model Engineering]] · [[ko/AI/Engineering/Context_Engineering/Context_Engineering|Context Engineering]] · [[ko/AI/Engineering/Loop_Engineering/Continuous_Optimization|Loop_Engineering/Continuous_Optimization]]

## 출처

- Anthropic "Preserved thinking" — [platform.claude.com](https://platform.claude.com/docs/en/build-with-claude/preserved-thinking)
- OpenAI "Reasoning models" — [developers.openai.com](https://developers.openai.com/api/docs/guides/reasoning)
