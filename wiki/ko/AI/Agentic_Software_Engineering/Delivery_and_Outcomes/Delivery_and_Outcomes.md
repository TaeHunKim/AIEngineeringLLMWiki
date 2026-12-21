---
order: 7
---

# Delivery and Outcomes (배포와 성과)

## 개요

에이전트가 만든 변경은 병합과 배포가 끝나도 질문을 남긴다. 배포된 변경이 호환성을 깨지 않았는지, 장애가 나면 되돌릴 수 있는지, 그리고 "에이전트 도입으로 생산성이 올랐다"는 주장이 어떤 단위로 측정되었는지다. 이 챕터는 배포 이후의 결과인 release, incident, 생산성, 품질, 팀 역량을 다룬다. 결과 지표는 쉽게 과장되므로 각 주장에 어떤 근거가 있고 근거가 어디서 끊기는지를 함께 적는다.

## 문서 구성

- [[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Release_and_Incident_Attribution|Release_and_Incident_Attribution]]: 호환성, 롤백, 되돌리기 어려운 데이터 변경, 장애 원인의 이중 귀속(생성 코드 결함 vs 변경량이 검증 용량을 넘은 경우)
- [[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Productivity_Quality_and_DORA_Metrics|Productivity_Quality_and_DORA_Metrics]]: 결과 단위의 구분, METR·Cui 외·NBER 연구의 범위, DORA 5지표 정의, 측정 설계와 근거 없는 영역
- [[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Team_Culture_and_Developer_Growth|Team_Culture_and_Developer_Growth]]: 리뷰 지적의 규칙·skill 환류, 타인의 후속 유지보수 연구, 학습 영향 실험과 교육 맥락의 반례

## 핵심 질문

> 배포 이후의 결과를 무엇으로 셀 것이며, 그 숫자를 에이전트 탓 또는 공로로 돌릴 수 있는가?

## 관통 예시

[[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Review_Security_and_Merge|Review_Security_and_Merge]] 챕터의 배송비 경계값 PR이 병합되어 배포된 뒤의 상황을 가상으로 따른다. 사건과 수치는 교육용 가상 사례이며 실제로 실행해 확인한 것이 아니다.

## 관련 개념

[[ko/AI/Engineering/Operations_Engineering/AgentOps|AgentOps]] · [[ko/AI/Engineering/Operations_Engineering/Production_Operations|Production_Operations]] · [[ko/AI/Engineering/Loop_Engineering/Loop_Networks_and_Anchors|Loop_Networks_and_Anchors]] · [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code_Review_and_Approval_Workflows]] · [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]]

## 출처

- Spotify Engineering, "AI Changed How Spotify Builds. What We Learned (and Fixed) About Quality at Higher Velocity", 2026-09-16 — https://engineering.atspotify.com/2026/9/ai-changed-how-spotify-builds-what-we-learned-and-fixed-about-quality-at-higher-velocity (확인일 2026-12-21)
- Becker, Rush, Barnes, Rein, "Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity", arXiv:2507.09089, 2025-07 — https://arxiv.org/abs/2507.09089 (확인일 2026-12-21)
- DORA, "DORA's software delivery performance metrics" — https://dora.dev/guides/dora-metrics/ (확인일 2026-12-21)
