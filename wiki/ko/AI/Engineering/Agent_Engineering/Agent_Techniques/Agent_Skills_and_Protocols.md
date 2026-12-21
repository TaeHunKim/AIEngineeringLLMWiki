---
order: 7
aliases:
  - ai/engineering/agent_engineering/agent_techniques/agent_skills_and_protocols
---

# Agent Skills & Protocols

## 개요

에이전트가 실세계에서 유용하게 작동하려면 두 가지 인프라가 필요하다. 하나는 **재사용 가능한 능력 단위**인 Agent Skills이고, 다른 하나는 **에이전트 간·에이전트-도구 간 통신을 표준화**하는 Protocol이다.

```
도구(Tool):      단순 함수 호출 → get_stock_price("005930.KS")
스킬(Skill):     절차적 지식 묶음 → 지침(SKILL.md) + 스크립트 + 참고 자료
프로토콜(Protocol): 에이전트 생태계 표준 → MCP, A2A, AG-UI, A2UI, 커머스 프로토콜
```

---

## Agent Skills

### 개념

Agent Skill은 에이전트가 특정 작업을 수행하는 **방법**(절차, 도메인 지식, 보조 스크립트)을 폴더 하나로 묶은 재사용 단위다. 도구가 "무엇을 호출할 수 있는가"를 제공한다면, 스킬은 "그 도구들로 이 일을 어떻게 하는가"를 제공한다. Anthropic이 2025-10에 Claude 제품군에 도입했고, 2025-12에 오픈 표준(agentskills.io)으로 공개한 뒤 2026-10-22 MCP와 같은 Linux Foundation 산하 **Agentic AI Foundation(AAIF)**에 기증했다. OpenAI Codex 등 다른 에이전트 런타임도 같은 형식을 읽는다.

### SKILL.md 형식

스킬은 `SKILL.md` 하나를 필수로 갖는 디렉터리다. `SKILL.md`는 YAML frontmatter + Markdown 본문이며, 필요하면 스크립트·참고 문서·템플릿을 함께 둔다.

```
pdf-processing/
├── SKILL.md          # 필수: frontmatter + 지침
├── scripts/          # 선택: 에이전트가 실행하는 코드
│   └── fill_form.py
├── references/       # 선택: 필요할 때만 읽는 상세 문서
│   └── FORMS.md
└── assets/           # 선택: 템플릿, 스키마 등
```

```markdown
---
name: pdf-processing
description: PDF에서 텍스트·표를 추출하고 폼을 채운다. 사용자가 PDF, 폼, 문서 추출을 언급할 때 사용.
---

# PDF Processing

## 텍스트 추출

pdfplumber로 페이지별 텍스트를 읽는다 ...

## 폼 채우기

필드 목록은 references/FORMS.md 참고. 채우기는 scripts/fill_form.py 실행 ...
```

`name`과 `description`이 필수 필드이고, `description`은 에이전트가 "언제 이 스킬을 쓸지" 판단하는 유일한 근거이므로 **무엇을 하는지 + 언제 쓰는지**를 함께 적는다.

### Progressive Disclosure (단계적 로딩)

스킬의 핵심 설계는 컨텍스트를 단계적으로 쓰는 것이다.

| 단계          | 로딩 시점                    | 내용                                | 대략적 비용         |
| ------------- | ---------------------------- | ----------------------------------- | ------------------- |
| 1. 메타데이터 | 에이전트 시작 시 모든 스킬   | `name` + `description`              | 스킬당 ~100 토큰    |
| 2. 지침       | 작업이 description과 맞을 때 | `SKILL.md` 본문                     | 수천 토큰 이하 권장 |
| 3. 리소스     | 본문이 가리킬 때만           | `references/`, `scripts/` 실행 결과 | 필요한 만큼         |

덕분에 수십~수백 개 스킬을 설치해도 평소 컨텍스트 비용은 메타데이터 몇 줄뿐이다. 스크립트는 코드 자체가 아니라 **실행 결과만** 컨텍스트에 들어오므로, 결정론적으로 처리할 수 있는 일은 스크립트로 빼는 편이 토큰·정확도 모두 유리하다([[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Deterministic_Task_Scriptification|Deterministic_Task_Scriptification]]와 같은 원리).

### 스킬 vs 도구 vs MCP

|                | 도구(Function Calling) | MCP 서버                       | Agent Skill                             |
| -------------- | ---------------------- | ------------------------------ | --------------------------------------- |
| 제공하는 것    | 호출 가능한 함수 1개   | 외부 시스템의 도구·리소스 묶음 | 작업 절차와 지식                        |
| 형태           | JSON Schema            | 프로토콜 서버 프로세스         | 파일 시스템 디렉터리                    |
| 컨텍스트 비용  | 스키마가 항상 로드     | 도구 목록이 항상 로드          | 메타데이터만 상시, 본문은 필요 시       |
| 실행 환경 요구 | 없음                   | MCP 클라이언트                 | 파일 읽기 + (스크립트용) 코드 실행 환경 |

세 가지는 경쟁이 아니라 층위가 다르다. MCP 서버가 Jira API를 노출하고, 스킬이 "우리 팀의 버그 트리아지 절차"를 담아 그 도구를 어떤 순서로 쓸지 알려 주는 식으로 조합한다.

### 스킬 설계 원칙

- **단일 책임**: 하나의 스킬은 하나의 작업 유형. "문서 처리 전반"보다 "PDF 폼 채우기"가 트리거 정확도가 높다.
- **본문은 짧게, 상세는 references로**: 본문이 길어질수록 활성화 비용이 커진다. 드물게 필요한 내용은 별도 파일로 분리하고 본문에서 경로로 가리킨다.
- **취약한 단계는 스크립트로**: 파싱·변환·검증처럼 LLM이 틀리기 쉬운 결정론적 단계는 스크립트로 제공한다.
- **신뢰 경계**: 스킬은 지침과 실행 코드를 함께 가져오므로 서드파티 스킬은 설치 전 검토 대상이다. 출처가 불분명한 스킬은 [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]] 안에서만 실행한다.

---

## 프로토콜 표준

에이전트가 외부 세계와 통신하기 위한 주요 오픈 표준:

|              | [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP\|MCP]] | [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A\|A2A]] | [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/AG_UI\|AG-UI]] | [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI\|A2UI]] | [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce\|커머스 프로토콜]] |
| ------------ | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **대상**     | LLM ↔ 도구/서비스                                                                            | 에이전트 ↔ 에이전트                                                                          | 에이전트 ↔ 사용자 UI                                                                             | 에이전트 → UI 컴포넌트 생성                                                                    | 에이전트 ↔ 판매자·결제 시스템                                                                |
| **발표**     | Anthropic, 2024년 11월                                                                       | Google, 2025년 4월                                                                           | CopilotKit, 2025년 6월                                                                           | Google                                                                                         | ACP(OpenAI·Stripe), UCP(Google), AP2(Google)                                                 |
| **거버넌스** | AAIF / Linux Foundation (2025년 12월~)                                                       | Linux Foundation (2025년 6월~)                                                               | ag-ui-protocol 오픈소스 조직                                                                     | 오픈소스 (github.com/google/A2UI)                                                              | AP2는 FIDO Alliance로 이관(2026-04~)                                                         |
| **역할**     | 도구 통합                                                                                    | 에이전트 간 위임                                                                             | 이벤트 스트림·상태 동기화                                                                        | 선언적 생성 UI                                                                                 | 결제 의도 증명·체크아웃                                                                      |

다섯 계층은 상호 보완 관계다 — MCP로 도구를 호출하고, A2A로 다른 에이전트에 위임하고, AG-UI로 사용자와 실시간 상호작용하며, A2UI로 동적 UI 컴포넌트를 제공하고, 커머스 프로토콜로 구매·결제를 처리한다.

---

## AI Engineering에서의 역할

Agent Skills는 절차적 지식의 **모듈화와 재사용**을 가능하게 하고, Progressive Disclosure 덕분에 능력의 수를 늘려도 컨텍스트 비용이 거의 늘지 않는다. MCP·A2A·AG-UI·A2UI·커머스 프로토콜은 에이전트 생태계의 **상호운용성**을 확보한다. 실무에서는 "도구는 MCP로 노출, 절차는 스킬로 기술, 위임은 A2A로, 사용자 경험은 AG-UI/A2UI로" 계층을 나누는 것이 기본 설계가 되고 있다.

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent_Architectures]] · [[ko/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool_Use_and_Function_Calling]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Core_Pillars|Agent_Core_Pillars]] · [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent_Deployment]] · [[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic_Context_Management]] · [[ko/AI/Engineering/Context_Engineering/Open_Knowledge_Format|Open_Knowledge_Format]]

## 출처

- Anthropic (2025) "Equipping Agents for the Real World with Agent Skills" — [anthropic.com](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
- Agent Skills Specification — [agentskills.io](https://agentskills.io/specification)
- Anthropic (2026-10-22) "Donating Agent Skills to the Agentic AI Foundation" — [anthropic.com](https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation)
- Anthropic (2025-12) "Donating the Model Context Protocol and establishing the Agentic AI Foundation" — [anthropic.com](https://www.anthropic.com/news/donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation)
