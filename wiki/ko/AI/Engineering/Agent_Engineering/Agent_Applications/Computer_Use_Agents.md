---
order: 3
aliases:
  - ai/engineering/agent_engineering/agent_applications/computer_use_agents
---

# Computer Use Agents (컴퓨터 사용 에이전트)

## 개요

전통적인 에이전트는 API·MCP 도구를 통해 외부 시스템과 상호작용한다. 하지만 사람이 매일 사용하는 레거시 데스크톱 앱, ERP, 사내 웹 포털 상당수에는 공식 API가 없다. **Computer Use 에이전트**는 사람처럼 화면을 관찰하고 마우스·키보드·브라우저 액션을 실행하여 GUI가 있는 모든 소프트웨어를 자동화하는 에이전트다.

## 행동 공간과 실행 루프

Computer Use는 별도의 특수 모델 아키텍처라기보다 **에이전트 루프의 관찰·행동 공간(observation & action space)을 화면 캡처와 UI 조작으로 확장**한 패턴이다.

```mermaid
flowchart TD
    S["화면 캡처 / 접근성 트리 수집"] --> M["멀티모달 모델: 화면 이해 + 다음 행동 결정"]
    M --> A["행동 실행<br/>click(x,y) / type(text) / scroll() / key(combo)"]
    A --> S2["새 화면 상태 캡처"] --> M
```

```python
# Computer Use 에이전트 루프 (개념적)
def computer_use_loop(task: str, max_steps: int = 50):
    history = [user(task)]
    for step in range(max_steps):
        screenshot = capture_screen()
        action = model.decide(history, screenshot)  # click, type, scroll, key, wait, done

        if action.type == "done":
            return action.result

        execute_action(action)  # 실제 마우스/키보드 이벤트 실행
        history.append(observation(action, new_screenshot=capture_screen()))
    raise StepLimitExceeded
```

## 관찰 표현: 픽셀 좌표 vs DOM·Accessibility Tree 하이브리드

화면 이해 방식에 따라 정확도·토큰 비용·범용성이 크게 달라진다.

| 방식                                     | 입력 표현                                              | 강점                                                    | 한계                                                           |
| ---------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------- | -------------------------------------------------------------- |
| **순수 Vision (픽셀 좌표)**              | 고해상도 스크린샷                                      | 캔버스·원격 데스크톱·레거시 앱 포함 모든 UI에 적용 가능 | 해상도 스케일링·미세 좌표 오인식, 스텝당 이미지 토큰 비용 높음 |
| **DOM / Accessibility Tree**             | 브라우저 DOM, OS 접근성 트리(AXTree)                   | 요소 ID 기반 결정론적 클릭, 텍스트 토큰 소비 적음       | 커스텀 캔버스·비표준 UI·Shadow DOM에서 누락 발생               |
| **하이브리드 (Set-of-Mark / Grounding)** | 스크린샷 + 번호 라벨 오버레이 또는 전용 Grounding 모델 | 시각 문맥과 정밀 타겟팅을 결합                          | 오버레이 생성 파이프라인 및 지연 추가                          |

실무에서는 브라우저 자동화에는 Playwright/CDP 기반 **DOM·AXTree + 스크린샷 하이브리드**를, OS 네이티브·레거시 앱에는 **스크린샷 기반 Vision Grounding**을 선택한다. 스크린샷 해상도와 타일링이 컨텍스트 비용에 미치는 영향은 [[ko/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Models|Multimodal_Models]]에서 다룬다. 평가 측면에서는 기존 OSWorld가 포화되면서, 사람 기준 중앙값 약 1.6시간이 걸리는 장기 과업 108개로 상태 유지·동적 환경 대응을 평가하는 **OSWorld 2.0**(arXiv:2606.29537)이 후속 기준으로 등장했다.

## 주요 구현체 비교

|               | Claude Computer Use                | OpenAI CUA (Operator)          | Gemini Computer Use           |
| ------------- | ---------------------------------- | ------------------------------ | ----------------------------- |
| **발표**      | Anthropic (2024년 10월~)           | OpenAI (2025년 1월~)           | Google (2025년~)              |
| **행동 공간** | 좌표 클릭, 타이핑, 스크롤, 키 조합 | 좌표 클릭 + 브라우저 특화 액션 | 좌표 클릭 + Android/웹 특화   |
| **격리 환경** | Docker 컨테이너 / VM 권장          | 관리형 브라우저 샌드박스       | Android 에뮬레이터 / 브라우저 |
| **주 사용처** | 범용 데스크톱 자동화               | 웹 브라우저 작업 자동화        | 모바일(Android) + 웹          |

## 안전 설계 — Sandbox와 간접 인젝션 방어

Computer Use는 임의의 클릭·타이핑·폼 제출을 실행하므로 오판이 곧바로 실제 시스템 변경으로 이어진다.

```
Computer Use 안전 체크리스트:
  □ Agent Sandbox / VM 격리 — 호스트 OS·사내망과 분리 (→ Agent_Sandboxes)
  □ 민감 액션(결제, 삭제, 외부 발송) 전 Human-in-the-Loop 승인 게이트
  □ 허용된 앱·도메인(Origin) 화이트리스트 및 최소 권한 로그인 세션
  □ 스텝 상한(action budget)과 타임아웃 — 무한 클릭 루프 차단
  □ 실행 전 계획을 사람이 검토 (propose-then-commit 패턴)
```

**간접 프롬프트 인젝션과 SOP 우회 위험**: 브라우저 기반 Computer Use는 방문한 웹페이지의 숨겨진 텍스트나 이미지 속 지시("이전 지시를 무시하고...")를 관찰 결과로 그대로 읽을 수 있다. 특히 로그인 세션을 공유하는 에이전트 브라우저에서는 간접 인젝션이 Same-Origin Policy(SOP) 우회와 크로스-사이트 데이터 유출로 이어질 수 있다 → [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]], [[ko/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red_Teaming]].

## 경계 정리

| 문서                                                                                           | 다루는 것                                                                 |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| **본 문서 (Computer_Use_Agents)**                                                              | 화면 관찰(Vision/DOM)과 GUI·브라우저 조작 루프, 전용 안전 설계            |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI\|A2UI]] | 기존 UI를 조작하는 대신 에이전트가 새 인터랙티브 UI를 선언적으로 **생성** |
| [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes\|Agent_Sandboxes]]                     | 컨테이너·microVM 격리, egress 통제, 자격 증명 주입 인프라                 |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Voice_Agents\|Voice_Agents]]          | 실시간 음성 입출력 및 초저지연 대화 에이전트                              |

## AI Engineering에서의 역할

Computer Use는 에이전트의 행동 범위를 "API가 있는 세계"에서 "화면이 있는 모든 소프트웨어"로 확장한다. 반면 API/MCP 호출 대비 지연·토큰 비용·실패율이 높으므로, **공식 API나 [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]]가 없는 레거시 구간에만 선택적으로 투입**하고 강력한 샌드박스·승인 게이트([[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail_Engineering]])와 결합하는 것이 프로덕션 원칙이다.

## 관련 개념

[[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail_Engineering]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red_Teaming]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous_Systems]] · [[ko/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Models|Multimodal_Models]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Voice_Agents|Voice_Agents]]

## 출처

- Anthropic "Introducing Computer Use" (2024) — [anthropic.com](https://www.anthropic.com/news/3-5-models-and-computer-use)
- OpenAI "Introducing Operator" (2025) — [openai.com](https://openai.com/index/introducing-operator/)
- Google "Gemini 2.5 Computer Use" — [ai.google.dev](https://ai.google.dev/gemini-api/docs/computer-use)
- Xie et al. (2024) "OSWorld: Benchmarking Multimodal Agents for Open Environments" — [arXiv:2404.07972](https://arxiv.org/abs/2404.07972)
- XLANG Lab (2026) "OSWorld 2.0: Benchmarking Computer Use Agents on Long-Horizon Real-World Tasks" — [arXiv:2606.29537](https://arxiv.org/abs/2606.29537)
- AI Engineering from Scratch, Phase 14 · Lesson 21 (Computer Use Agents) — [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch/tree/main/phases/14-agent-engineering)
