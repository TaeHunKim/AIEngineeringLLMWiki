---
order: 3
aliases:
  - ai/engineering/harness_engineering/permissions_and_hooks
---

# Permissions and Hooks

## 개요

에이전트의 **permission**은 어떤 주체가 어떤 도구와 리소스에 어떤 작업을 할 수 있는지 결정한다. **Hook**은 도구 호출 전후나 턴 종료 같은 시점에 정책 검사·기록·검증을 실행한다. 모델의 지시 준수만으로 권한을 강제할 수 없으므로 실행 환경에서 별도로 통제해야 한다.

## 권한과 승인

읽기 전용 탐색, 제한된 쓰기, 명시적 승인 후 실행은 위험과 작업 범위에 따라 선택할 수 있는 정책이다. 경로·명령·도구별 allow, ask, deny 규칙을 정하고, 최소 권한과 sandbox를 함께 적용한다. 자동 승인 모드는 모든 위험을 제거하지 않으며, 승인된 도구가 외부 입력을 해석할 때에도 경계가 필요하다.

| 정책 요소     | 질문                                                        |
| ------------- | ----------------------------------------------------------- |
| 주체와 리소스 | 어떤 agent가 어떤 파일·네트워크·자격 증명에 접근하는가?     |
| 작업과 범위   | 읽기·쓰기·명령 실행 중 무엇을 어디까지 허용하는가?          |
| 승인          | 비용이나 영향이 큰 작업을 누가 승인하는가?                  |
| 감사          | 요청·결정·실행 결과를 민감정보 노출 없이 어떻게 기록하는가? |

## Hook과 정책 엔진

Pre-tool hook은 실행 전에 요청을 검사해 허용·거부하거나 추가 승인을 요구할 수 있다. Post-tool hook은 결과를 기록하고 검증이나 후속 조치를 수행하지만 이미 발생한 부작용을 되돌리지는 못한다. 도구 정책은 모델 밖에서 집행하고, hook의 오류·시간 초과·우회 가능한 경로를 설계와 테스트에 포함해야 한다.

턴 종료 gate의 예는 변경 파일이 있으면 lint를 실행하고 위반을 에이전트에게 전달하는 것이다. Claude Code와 Codex의 Stop hook은 종료 코드 `2`와 stderr를 통해 재시도를 요청할 수 있다. OpenCode에서는 실행 완료 이벤트를 관찰하고 결과를 같은 세션에 전달하는 plugin 패턴을 사용할 수 있다. 반복 재시도 상한, 실패 알림과 실제 환경에서의 테스트가 필요하며, 이런 gate는 최종 CI 검증을 대체하지 않는다.

## 구현 비교

| 환경        | 권한·hook 특징                                                                                                                        |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Claude Code | permission mode와 allow·ask·deny 규칙을 제공하며 PreToolUse·PostToolUse·Stop hook을 설정할 수 있다.                                   |
| Codex       | sandbox와 승인 정책을 사용하며 신뢰된 hook을 PreToolUse·PostToolUse·Stop 등에 등록할 수 있다. 비관리형 hook은 검토와 신뢰가 필요하다. |
| OpenCode    | permission 설정과 plugin event를 이용할 수 있다. 구현과 이벤트 지원 범위는 설치된 버전의 문서와 API를 확인한다.                       |

## 경계 정리

| 인접 영역                                                                                             | 구분                                                          |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| [[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering\|Guardrail Engineering]]       | 입력·출력 등의 안전 검사는 실행 권한과 보완 관계다.           |
| [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense\|Prompt Injection Defense]] | 신뢰할 수 없는 입력이 권한이나 지시를 바꾸지 못하게 방어한다. |
| [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human-in-the-Loop]]                        | 사람이 언제 어떤 정보로 판단하는지의 승인 UX를 다룬다.        |
| [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes\|Agent Sandboxes]]                            | 운영체제나 격리 환경에서 실행 권한의 범위를 제한한다.         |

## 관련 개념

[[ko/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool Use and Function Calling]] · [[ko/AI/Engineering/Harness_Engineering/Agent_Workbench|Agent Workbench]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability and Tracing]]

## 출처

- Anthropic, "Configure permissions" — [code.claude.com](https://code.claude.com/docs/en/permissions)
- Anthropic, "Hooks reference" — [code.claude.com](https://code.claude.com/docs/en/hooks)
- OpenAI, "Hooks" — [developers.openai.com](https://developers.openai.com/codex/hooks)
- OpenCode, "Plugins" — [opencode.ai](https://opencode.ai/docs/plugins)
