---
order: 5
title: Other SDD Approaches
---

# Other SDD Approaches

이 문서는 Spec Kit, Kiro, OpenSpec 밖의 SDD 접근법 가운데 **1차 자료를 직접 확인한 항목만** 다룬다. 확인하지 못한 항목은 제외했다. 확인일은 2026-12-21이다.

## 포함 항목

### BMAD-METHOD

- 저장소: https://github.com/bmad-code-org/BMAD-METHOD. 읽은 commit은 `466d3822ba28eeff215d08a52500b2aa4df06cf3`(2026-12-13), 최신 release는 v7.2.1(2026-12-07).
- 문서: https://docs.bmad-method.org/start/how-bmad-works/ (웹 페이지, 버전 미지정).
- 라이선스: README는 MIT라고 적는다. GitHub API의 라이선스 판정은 NOASSERTION이므로, LICENSE 파일의 정확한 문구는 미확인이다.
- 실행 여부: 미실행(공식 문서 기준).

접근 방식: README는 작은 변경은 한 단계로 처리하고, 큰 작업은 필요할 때 공유 spec, UX, architecture, ticket으로 확장한다고 설명한다. 문서 목차는 네 단계(Clarify, Plan, Build and Verify, Learn and Adjust)와 역할 agent(Business Analyst, Product Manager, Product Owner, UX Designer, System Architect, Developer)로 구성된다. 공식 문서는 각 수준에서 ticket이 그 수준의 spec 역할을 한다고 설명한다.

Spec Kit이나 OpenSpec과 비교하면 산출물 파일보다 역할 agent의 분업과 단계별 ticket 구조가 중심에 있다(해석).

## 제외 항목

- **Tessl**: 공식 문서(https://docs.tessl.io/)를 읽었으나 확인된 내용은 skill, plugin, factory 중심이었다. SDD 산출물 구조와 명령을 공식 문서에서 확인하지 못해 제외했다.
- **GitHub Copilot Plan mode**: 공식 문서는 IDE의 읽기 전용 조사와 계획 승인 단계를 설명한다. 이는 계획 워크플로의 근거이며 별도의 SDD 산출물 생명주기를 입증하지는 않는다. 직접 실행하지 않았다.
- **Cursor의 plan 모드**: 시도한 URL이 다른 제품의 문서를 돌려주었다. 근거로 쓰지 않는다.

## 관련 개념

- [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]: 원칙과 판단 기준
- [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD Tools]]: 도구 비교

## 출처

- BMAD-METHOD README (commit 466d3822ba28eeff215d08a52500b2aa4df06cf3)
- BMAD-METHOD 문서, How BMad Works (https://docs.bmad-method.org/start/how-bmad-works/)
- https://docs.github.com/en/copilot/how-tos/copilot-in-your-ide/use-copilot-agents/use-plan-mode
