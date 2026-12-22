---
order: 1
---

# Release and Incident Attribution

## Overview

When a change written by an agent causes an incident in production, the first question in the postmortem is usually "was that code the cause?" That question answers only half of it. If change volume rose and verification time shrank over the same period, verification may have failed to keep pace with the volume even when the generated code had no defect. This document organizes three axes of release safety (compatibility, rollback, and irreversible data changes) and explains how to attribute an incident along two dimensions.

## Core Concepts

### 1. Three Axes of Release Safety

- **Compatibility**: Each change may pass verification on its own yet break when combined with another change. Spotify's 2026-11-27 outage report records that two deployment-system changes, each tested independently, conflicted when combined: Argo CD repeatedly overwrote replica counts managed by the autoscaler [3]. The report does not attribute the incident to AI-generated code. Here it is used only as a general example of the gap between isolated and combined verification.
- **Rollback**: Rollback is not just reverting code. If migrations have already run, cache state has changed, or tokens have been issued, the previous code may not be able to read the current state. Spotify's 2026-09-16 post describes an automated dependency upgrade that passed its checks but failed in production, and lists expanded rollback capacity as a response [1].
- **Irreversible data changes**: Dropping columns, transforming data formats, and messages sent to external systems cannot be recovered by reverting code. A common design practice is to split such changes into expand, migrate, and contract steps, with points where a change can still be reversed between steps. This practice could not be tied to a specific source in this verification, so it is a gap in the evidence.

### 2. Dual Attribution of Incidents

An incident record should answer two questions separately.

| Attribution dimension | Question                                                                                                | Evidence                                                                  | Response                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Defect attribution    | Did the change that caused the incident contain a defect, and did that defect come from generated code? | Causal commit, reproduction test, review record                           | Stronger verification of generated code, added tests                            |
| Capacity attribution  | Did change volume or frequency exceed verification, rollout, or observability capacity?                 | Merged change volume per period, review wait time, skipped rollout stages | Deployment stages, automated gates, change size limits, review queue management |

The two dimensions are not mutually exclusive. Capacity attribution can hold even without a defect, and capacity problems may have amplified an incident caused by a defect. Recording only one dimension leaves the response to the other missing.

Spotify's 2026-09-16 post uses this distinction as an actual incident review question. According to the post, the company added two questions to its monthly review of major incidents: did AI-authored code directly contribute to the incident, and did the increased volume of change add pressure on review, testing, rollout, or observability? Among the incidents reviewed, it did not identify AI-authored code as a material direct contributor, but it reported that change volume grew faster than some verification controls could adapt [1]. This is a report on one company's internal set of incidents. The post provides no basis for generalizing it to other organizations.

### 3. Defects That Passed Verification: The Anthropic Case

In its 2026-04-23 Claude Code quality report, Anthropic wrote that one change "made it past multiple human and automated code reviews, as well as unit tests, end-to-end tests, automated verification, and dogfooding." The trigger was a corner case, stale sessions, and it took more than a week to confirm the root cause. As a follow-up check, the company back-tested its Code Review tool against the relevant pull requests and reported that Opus 4.7 found the bug when given the complete repository context [2]. This shows that the context a review tool can see may change its detection rate. It is a back-test of one case and is not read as a general effect.

Anthropic's September 2025 post also names the scope of evaluations as a problem. Its evaluations did not capture the degradation users reported, and the company said it would move some detection to run continuously on production systems [4].

The criterion drawn from these cases is that passing verification means that no defect the checks were designed to detect was found. It does not mean that no defect exists. An incident review should record not "there were no tests" but "the current tests and reviews could not see this condition," because only then does the next action follow.

## Failure Cases and Counterexamples

**Case 1: Concluding "AI caused it" or "AI is irrelevant" without attribution (hypothetical).** If the review concludes "the code was not generated, so AI is unrelated," the fact that rollout stages were skipped during a week when change volume doubled goes unrecorded.

**Case 2: Missing combined verification (hypothetical, borrowing the structure of Spotify's 2026-11-27 case).** Configuration change A was tested only in the test environment, and change B only against the automated diff rules. Combined, they caused automation to repeatedly overwrite values in production. Each PR passed review; the defect sat between the two PRs.

**Counterexample: not every reversible change needs staged deployment.** Changes that can be switched off immediately, such as copy edits or changes behind a feature flag, may not justify the cost of staged rollout. However, the team must define what "can be switched off" means. If a flag does not block data writes, it is not a rollback.

## Deliverable Example

Attribution record attached to an incident review (hypothetical example, for teaching):

```markdown
## Incident attribution record (hypothetical)

- Symptom: 5xx increase on shipping fee calculation API (14:05–14:40 UTC)
- Direct causal changes: PR #482 (settlement batch config), PR #477 (cache TTL). Each passed verification alone
- Failure mechanism: the two settings interact and the API returns 5xx (hypothetical)
- Verification gap: no test ran the two changes together
- AI authorship of causal changes: unknown (check provenance)
- Capacity evidence: merged changes doubled that week; one rollout stage skipped due to approval queue delay
- Reversibility: config can be rolled back immediately; cache must be repopulated; no data change
- Actions: add combined-scenario test, ban skipping rollout stages, set a time limit on the approval queue
```

## Boundary Definition

| Document                                                                                                                                | Subject                                                                        | Relation to this document                                                                                             |
| --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Operations_Engineering/AgentOps\|AgentOps]]                                                                         | Deployment, observation, evaluation, and improvement of agent execution itself | This document covers attribution of incidents caused by deployed changes; AgentOps covers operating the agent runtime |
| [[en/AI/Engineering/Operations_Engineering/Production_Operations\|Production_Operations]]                                               | Deployment, routing, and observability of organization-wide LLM traffic        | This document covers change-level cause records; that document covers traffic infrastructure                          |
| [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows\|Code_Review_and_Approval_Workflows]] | Review and approval before merge                                               | Review is a pre-merge judgment; this document looks at results after merge                                            |
| [[en/AI/Engineering/Loop_Engineering/Loop_Networks_and_Anchors\|Loop_Networks_and_Anchors]]                                             | Distortion that occurs when a metric becomes a target (Goodhart)               | Distortion from using incident counts as a KPI is covered in that document                                            |

## Related Concepts

[[en/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Delivery_and_Outcomes|Delivery_and_Outcomes]] · [[en/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Productivity_Quality_and_DORA_Metrics|Productivity_Quality_and_DORA_Metrics]] · [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]] · [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code_Review_and_Approval_Workflows]]

## Sources

- **[1]** Spotify Engineering (Tyson Singer), "AI Changed How Spotify Builds. What We Learned (and Fixed) About Quality at Higher Velocity", 2026-09-16 — https://engineering.atspotify.com/2026/9/ai-changed-how-spotify-builds-what-we-learned-and-fixed-about-quality-at-higher-velocity (Accessed 2026-12-21)
- **[2]** Anthropic, "An update on recent Claude Code quality reports", 2026-04-23 — https://www.anthropic.com/research/april-23-postmortem (Accessed 2026-12-21)
- **[3]** Spotify Engineering, "September 29 Outage Incident Report: What we learnt", 2026-11-27 — https://engineering.atspotify.com/2026/11/september-29-outage-incident-report-what-we-learnt (Accessed 2026-12-21)
- **[4]** Anthropic, "A postmortem of three recent issues", September 2025 (publication date not confirmed on the page) — https://www.anthropic.com/research/a-postmortem-of-three-recent-issues (Accessed 2026-12-21)
