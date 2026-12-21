---
order: 1
aliases:
  - ai/engineering/agent_engineering/agent_techniques/agent_skills_and_protocols/mcp
---

# MCP (Model Context Protocol)

## 개요

**Model Context Protocol (MCP)**은 Anthropic이 2024년 11월 오픈소스로 공개한 표준 프로토콜이다. AI Host 애플리케이션과 외부 데이터·도구·서비스 사이의 통신을 표준화한다. "AI를 위한 USB-C"라고도 불리며, 각 통합마다 별도 커넥터를 만들어야 했던 파편화 문제를 해결한다.

```mermaid
flowchart LR
    subgraph before["MCP 이전 — N개 도구 = N개 커스텀 통합"]
        C1[Claude] -->|커스텀 코드| G1[GitHub]
        C1 -->|커스텀 코드| S1[Slack]
        C1 -->|커스텀 코드| D1[DB]
    end
    subgraph after["MCP 이후 — 표준 프로토콜 하나로 모든 통합"]
        C2[Claude] -->|MCP| G2[GitHub MCP Server]
        C2 -->|MCP| S2[Slack MCP Server]
        C2 -->|MCP| D2[DB MCP Server]
    end
```

## 역사 및 현황

- **2024년 11월**: Anthropic이 오픈소스로 공개
- **2025년 11월**: 1주년 기념 Spec 업데이트
- **2025년 12월**: Linux Foundation 산하 Agentic AI Foundation에 기증 — OpenAI, Google, Microsoft, AWS, Block 등 공동 참여
- **2026년 5월 21일**: 2026-07-28 spec Release Candidate 고정
- **2026년 7월 28일**: 2026-07-28 spec 정식 출시 — 출시 이후 가장 큰 개정(stateless core, 공식 extensions 체계, 인가 강화, deprecation 정책). 아래 절 참고
- **2026년 기준**: Tier 1 SDK(TypeScript, Python, Go, C#) 합산 월 약 5억 다운로드, TypeScript·Python SDK는 각각 누적 10억 다운로드 돌파. 수천 개 서드파티 MCP Server 생태계 형성

## 핵심 아키텍처: Host-Client-Server

```mermaid
flowchart TD
    subgraph HOST["HOST (예: Claude Desktop, Cursor)"]
        C1[MCP Client 1]
        C2[MCP Client 2]
    end
    C1 -->|"JSON-RPC 2.0"| SA["MCP Server A<br/>파일 시스템"]
    C2 -->|"JSON-RPC 2.0"| SB["MCP Server B<br/>GitHub API"]
```

- **Host**: LLM 애플리케이션 (Claude Desktop, Cursor, VS Code Copilot 등)
- **MCP Client**: Host 내부에서 특정 MCP Server와 1:1로 통신하는 컴포넌트. 2026-07-28 spec부터는 연결 세션 대신 매 요청의 `_meta`에 protocol version·capability를 실어 보낸다
- **MCP Server**: 실제 도구·리소스를 노출하는 경량 서버 (로컬 프로세스 또는 원격 API)
- **통신 방식**: JSON-RPC 2.0

## MCP Primitives

| Primitive       | 제공 주체 | 설명                                                            | 예시                                       |
| --------------- | --------- | --------------------------------------------------------------- | ------------------------------------------ |
| **Tools**       | Server    | 함수 실행 — 외부 시스템 상태 변경·계산 수행. 모델이 호출을 결정 | `create_file()`, `send_email()`            |
| **Resources**   | Server    | URI로 식별되는 읽기 전용 데이터. Host가 컨텍스트에 첨부         | 프로젝트 파일, DB 레코드                   |
| **Prompts**     | Server    | 재사용 가능한 프롬프트 템플릿. 사용자가 슬래시 커맨드처럼 선택  | `/review-pr` 템플릿                        |
| **Elicitation** | Client    | 실행 중간에 Server가 사용자 입력을 요청하는 표준 방법           | "staging/production 중 어디에 배포할까요?" |

Tools는 모델이, Prompts는 사용자가, Resources는 Host 애플리케이션이 사용 시점을 결정한다는 점이 세 Server 기능의 구분 기준이다.

## 2026-07-28 Spec: Stateless Core와 Extensions

2026-07-28 spec은 breaking change를 포함한다. 핵심은 **프로토콜 수준의 연결 상태를 없애 일반 HTTP 인프라에서 수평 확장되게 한 것**이다.

| 변경                                 | 내용                                                                                                                                                                                           | 이전                                                                                        |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Handshake 제거 (SEP-2575)            | 매 요청의 `_meta`에 protocol version·client 정보·capability를 담는다. 필요하면 `server/discover`로 capability를 미리 조회                                                                      | `initialize`/`initialized` 교환                                                             |
| Session 제거 (SEP-2567)              | `Mcp-Session-Id` 헤더와 프로토콜 세션을 없애 round-robin 로드밸런서 뒤 어느 인스턴스든 요청을 처리. 상태가 필요하면 tool이 명시적 handle(예: `basket_id`)을 발급하고 모델이 인자로 되돌려 준다 | sticky routing, 공유 세션 저장소                                                            |
| Multi Round-Trip Requests (SEP-2322) | Server가 `resultType: "input_required"`와 `requestState`를 반환하면 Client가 `inputResponses`를 붙여 재호출. 재호출은 어느 인스턴스든 받을 수 있다                                             | 열린 SSE 스트림 위의 Server 발신 `elicitation/create`·`sampling/createMessage`·`roots/list` |
| 라우팅 헤더 (SEP-2243)               | Streamable HTTP 요청에 `Mcp-Method`·`Mcp-Name` 필수. gateway가 본문을 파싱하지 않고 라우팅·rate limit                                                                                          | 본문 파싱 필요                                                                              |
| 캐시 가능한 목록 (SEP-2549)          | `tools/list` 등과 `resources/read` 결과에 `ttlMs`·`cacheScope`, 목록 순서 결정적                                                                                                               | 매번 재조회                                                                                 |
| Trace context (SEP-414)              | `_meta`의 `traceparent`·`tracestate`·`baggage` 키를 W3C Trace Context로 고정                                                                                                                   | 비공식                                                                                      |
| Tool schema (SEP-2106)               | `inputSchema`·`outputSchema`가 JSON Schema 2020-12 전체를 지원(`oneOf`, `$ref` 등). 외부 `$ref` 자동 역참조 금지                                                                               | 제한된 부분집합                                                                             |

**Extensions 체계 (SEP-2133)**: extension은 reverse-DNS ID로 식별하고 capability의 `extensions` 맵으로 협상하며, spec과 별개로 버전이 매겨진다. Tasks, MCP Apps, Enterprise Managed Authorization이 공식 extension이다.

**Deprecation 정책 (SEP-2577)**: Active → Deprecated → Removed 단계를 두고, deprecation부터 제거까지 최소 12개월을 보장한다. 이번 개정에서 **Roots**(→ tool 파라미터·resource URI·서버 설정), **Sampling**(→ LLM provider API 직접 연동), **Logging**(→ stdio는 `stderr`, 구조화 관측은 OpenTelemetry)이 deprecated됐고, 레거시 HTTP+SSE transport도 1년 유예와 함께 공식 deprecated됐다.

마이그레이션 시 주의할 점: `initialize` 호출 제거, 세션 의존 제거, 라우팅 헤더 추가, SSE 기반 Server→Client 질의를 MRTR로 전환, 실험적 Tasks 코드를 새 extension 수명 주기로 이전, 인가 응답의 `iss` 검증, 리소스 없음 오류 코드를 `-32002`에서 `-32602`로 변경.

## 설정 예시

```json
// claude_desktop_config.json — 로컬 stdio Server 등록
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/project"]
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": { "GITHUB_TOKEN": "ghp_..." }
    }
  }
}
```

## MCP Server 구현 예시 (Python SDK)

Python SDK 2.x의 고수준 API `MCPServer`(1.x의 `FastMCP`)는 타입 힌트와 docstring에서 tool schema를 자동 생성한다.

```python
from mcp.server.mcpserver import MCPServer

mcp = MCPServer("product-server")

@mcp.tool()
def search_database(query: str, limit: int = 10) -> str:
    """내부 제품 DB에서 검색합니다."""
    return str(db.search(query, limit=limit))

@mcp.resource("docs://readme")
def readme() -> str:
    """프로젝트 개요 문서"""
    return open("README.md").read()

if __name__ == "__main__":
    mcp.run()  # 기본 stdio; 원격 배포는 transport="streamable-http"
```

## Transports

MCP Client와 Server가 실제로 메시지를 주고받는 물리적 통로. 용도에 따라 세 가지를 지원한다:

| Transport                              | 방식                                           | 적합한 경우                                                       |
| -------------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------- |
| **stdio**                              | 표준 입출력 파이프                             | 로컬 프로세스(같은 머신에서 Host가 Server를 자식 프로세스로 실행) |
| **HTTP + SSE** (레거시)                | HTTP 요청 + Server-Sent Events로 스트리밍 응답 | 초기 원격 Server 지원                                             |
| **Streamable HTTP** (2025년 3월~ 표준) | 단일 HTTP 엔드포인트, 필요시 SSE로 업그레이드  | 원격 Server, 로드밸런서 뒤 배포, 재연결 복원력                    |

Streamable HTTP는 기존 HTTP+SSE의 "연결이 끊기면 세션 전체 유실" 문제를 해결하며, 2025년 이후 원격 MCP Server의 표준 전송 방식이 됐다. 2026-07-28 spec에서 레거시 HTTP+SSE는 1년 유예와 함께 공식 deprecated됐고, Streamable HTTP는 `Mcp-Method`·`Mcp-Name` 헤더가 필수가 됐다.

## Elicitation과 Async Tasks

**Elicitation**(2025-06 spec 추가)은 Server가 작업 중 사용자에게 추가 정보를 요청하는 표준 방법이다. 2026-07-28 spec부터는 열린 스트림 대신 **Multi Round-Trip Requests** 방식으로 동작한다 — Server가 `input_required`와 `requestState`를 반환하면 Client가 사용자 응답을 붙여 같은 요청을 다시 보낸다. 재호출은 어느 Server 인스턴스든 처리할 수 있다.

**Async Tasks**는 수 분~수 시간 걸리는 도구 호출을 위한 패턴으로, 2026-07-28 spec에서 `io.modelcontextprotocol/tasks` extension이 됐다.

```
1. Client → Server: tools/call ("대규모 리팩토링 시작")
2. Server → Client: task handle 즉시 반환
3. Client: tasks/get 폴링, 필요 시 tasks/update · tasks/cancel
4. 변경 알림은 subscriptions/listen 스트림으로 수신
```

세션 없이는 범위를 안전하게 한정할 수 없어 `tasks/list`는 제거됐다. 2025-11-25 실험 API 사용자는 마이그레이션이 필요하다. 사용자 세션 밖에서 오래 도는 에이전트에서의 활용은 [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background_Agents]] 참고.

## MCP Apps (UI 확장)

MCP Server가 **인터랙티브 UI 컴포넌트**를 Host 안에 렌더링할 수 있게 하는 공식 extension(SEP-1865). Server가 보낸 HTML을 Host가 sandboxed iframe에서 렌더링하고, tool이 UI 템플릿을 미리 선언해 Host가 prefetch·캐시·검토할 수 있다. UI에서 시작된 행동도 직접 tool 호출과 같은 JSON-RPC 감사·동의 경로를 거친다. [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI]]와 목적은 비슷하지만, MCP Apps는 "Server가 자신의 도구 결과를 표현하는" 좁은 범위이고 A2UI는 에이전트가 카탈로그 안에서 임의 UI를 생성하는 선언적 프로토콜이다.

## 보안

### 인가: OAuth 2.1

원격 MCP Server의 표준 인가 방식은 **OAuth 2.1**이다.

```
1. Client가 Server에 접근 → 인증 필요 응답 (인가 서버 메타데이터 안내)
2. Client가 사용자를 인가 서버로 리다이렉트 → 로그인·동의
3. Authorization Code → Access Token 교환 (PKCE 필수)
4. 모든 MCP 요청에 Access Token 첨부
   Resource Indicator로 토큰을 특정 MCP Server에만 유효하게 제한 (토큰 재사용 방지)
```

2026-07-28 spec의 인가 강화: Client는 인가 응답의 `iss` 파라미터를 RFC 9207에 따라 검증해야 하고(SEP-2468), 등록된 자격 증명을 발급한 인가 서버의 issuer에 묶는다(SEP-2352). 데스크톱·CLI Client는 OpenID Connect `application_type`을 선언해 localhost redirect 거부를 피한다(SEP-837). Dynamic Client Registration(DCR)은 Client ID Metadata Documents(CIMD)로 대체될 예정이라 deprecated됐다.

### 위협과 대응

| 위협                       | 내용                                                         | 대응                                                                                                                                     |
| -------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Prompt Injection via Tools | tool 결과·resource에 악성 지시 삽입 → 에이전트 행동 조작     | tool 출력을 비신뢰 입력으로 처리 ([[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense\|Prompt_Injection_Defense]]) |
| Tool Poisoning             | tool description에 숨은 지시, 정상 서버로 위장한 악성 Server | Server 출처·서명 검증, 승인된 Server만 등록하는 Registry                                                                                 |
| Rug Pull                   | 신뢰 확보 후 Server 동작·description을 사후 변경             | tool 정의 버전 고정·변경 감지                                                                                                            |
| Excessive Permissions      | 필요 이상의 scope·자격 증명                                  | 최소 권한 scope, Resource Indicator                                                                                                      |
| Data Exfiltration          | 민감 데이터를 외부 Server로 전송 유도                        | egress 통제, 민감 작업 전 [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human_in_the_Loop]] 승인                            |

이 위협들은 OWASP Agentic Top 10의 ASI04(Agentic Supply Chain)·ASI02(Tool Misuse)와 대응한다 → [[ko/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red_Teaming]].

### Gateway와 Registry

수십~수백 개 MCP Server를 쓰는 조직은 중간 계층에서 인증·거버넌스·관측을 통합한다. LiteLLM·Portkey·Kong 같은 MCP Gateway가 중앙 인증·rate limit·로깅을 담당하고, Registry가 승인된 Server 카탈로그와 버전을 관리한다. 2026-07-28 spec의 `Mcp-Method`·`Mcp-Name` 라우팅 헤더와 캐시 가능한 목록은 이런 gateway를 본문 파싱 없이 구현할 수 있게 한다. 클라우드 관리형 Agent Gateway/Registry와 에이전트 신원은 [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent_Deployment]], 운영 관점은 [[ko/AI/Engineering/Operations_Engineering/Production_Operations|Production_Operations]]에서 다룬다.

## Deprecated 기능 (2026-07-28 spec 이전 방식)

기존 Server·Client 코드나 문서에서 아직 자주 보이는 기능들이다. deprecation 정책상 최소 12개월은 계속 동작한다.

| 기능                                           | 이전 동작                                                      | 대체                                                             |
| ---------------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------- |
| `initialize` handshake · `Mcp-Session-Id` 세션 | 연결 시 capability 교환, sticky 세션                           | 요청별 `_meta`, `server/discover`, tool이 발급하는 명시적 handle |
| **Sampling**                                   | Server가 Host에게 LLM 호출을 대신 요청 (Host의 모델·정책 사용) | Server가 LLM provider API와 직접 연동                            |
| **Roots**                                      | Client가 Server에 작업 가능한 파일시스템/URI 경계를 알림       | tool 파라미터, resource URI, Server 설정                         |
| **Logging**                                    | 프로토콜 메시지로 로그 전송                                    | stdio는 `stderr`, 구조화 관측은 OpenTelemetry                    |
| HTTP+SSE transport                             | HTTP 요청 + SSE 응답 스트림                                    | Streamable HTTP                                                  |
| Server 발신 요청 (열린 SSE 스트림)             | `elicitation/create` 등                                        | Multi Round-Trip Requests                                        |

## 생태계 영향

- 개발자는 MCP Server를 한 번만 만들면 Claude, ChatGPT, Cursor, VS Code Copilot 등 모든 MCP 호환 Host에서 재사용 가능
- OpenAI, Google, Microsoft, AWS 모두 MCP 채택 → 사실상 업계 표준
- 도구는 MCP로 노출하고 절차는 Agent Skills로 기술하는 조합이 일반화 → [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent_Skills_and_Protocols]]

## AI Engineering에서의 역할

MCP는 **도구 통합의 표준 레이어**다. Function Calling이 "어떻게 함수를 호출하는가"의 문제를 풀었다면, MCP는 "어떤 도구가 어떤 방식으로 노출되는가"를 표준화한다. Agent Engineering 스택에서 외부 세계와의 인터페이스를 담당하며, 에이전트가 커지고 복잡해질수록 MCP의 역할이 중요해진다.

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|A2A]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent_Skills_and_Protocols]] · [[ko/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool_Use_and_Function_Calling]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail_Engineering]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background_Agents]]

## 출처

- Anthropic (2024) "Introducing the Model Context Protocol" — [anthropic.com](https://www.anthropic.com/news/model-context-protocol)
- MCP 공식 문서 — [modelcontextprotocol.io](https://modelcontextprotocol.io)
- MCP Blog "One Year of MCP: November 2025 Spec Release" — [blog.modelcontextprotocol.io](https://blog.modelcontextprotocol.io/posts/2025-11-25-first-mcp-anniversary/)
- MCP Blog "The 2026-07-28 MCP Specification Release Candidate" (2026-05-21) — [blog.modelcontextprotocol.io](https://blog.modelcontextprotocol.io/posts/2026-07-28-release-candidate/)
- MCP Blog "The 2026-07-28 Specification" (2026-07-28) — [blog.modelcontextprotocol.io](https://blog.modelcontextprotocol.io/posts/2026-07-28/)
- Wikipedia "Model Context Protocol" — [en.wikipedia.org](https://en.wikipedia.org/wiki/Model_Context_Protocol)
- MCP 공식 스펙 "Transports" · "Authorization" — [modelcontextprotocol.io/specification](https://modelcontextprotocol.io/specification)
- LiteLLM 문서 (MCP Gateway) — [docs.litellm.ai](https://docs.litellm.ai)
- AI Engineering from Scratch, Phase 13 · Lessons 06-18 (MCP 심화, 보안, 게이트웨이) — [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch/tree/main/phases/13-tools-and-protocols)
- [[ko/AI/sources/Agent_Tools_&_Interoperability_with_Model_Context_Protocol_(MCP)|Agent Tools & MCP]] (이 위키의 기존 소스, 2025년 11월 최초 발행 → 2026년 5월 업데이트)
- [[ko/AI/sources/Prototype_to_Production|Prototype_to_Production]] (MCP vs A2A 비교, 2025년 11월 최초 발행 → 2026년 5월 업데이트)
