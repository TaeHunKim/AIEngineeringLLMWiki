---
order: 3
---

# Team Culture and Developer Growth

## Overview

When agents write much of the code, what a team may lose is not speed but understanding. Reviewers cannot explain the generated code, the person who later modifies it cannot ask the author about intent, and junior developers do not build code-reading and debugging skills. This document covers three things: feeding repeated review findings back into rules and skills, the cost when other developers later modify AI-assisted code, and experiments that measured learning effects. It ends with practices that keep code-reading and explanation skills in use.

## Core Concepts

### 1. Feeding Review Findings Back into Rules and Skills

When the same review finding recurs, move it into instructions, rules, or skills so that people do not repeat it by hand each time. The basic procedure is:

1. Group review findings by type. Examples: missing permission check, weakened test assertion, inconsistent error response format.
2. When the same type recurs, move it into an AGENTS.md rule, a lint rule, or a skill in [[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Skills_and_Reusable_Workflows|Skills_and_Reusable_Workflows]].
3. Check whether the moved rule can be enforced by CI or a hook. A rule that exists only as text may not be followed by the model ([[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Instruction_Architecture|Instruction_Architecture]]).

Shopify's 2026 rebuild post states that guardrails should live in the workflow, not only in a document: "A document explains why the rule exists; CI decides whether the rule was followed" [1]. However, this verification did not find a Shopify source describing a procedure for turning review comments into skills. The procedure above is therefore treated as a practice, not attributed to any company.

### 2. Later Maintenance by Other Developers

The maintainability question is whether the cost changes when other developers later modify code that was co-written with an AI assistant. The "Echoes of AI" study by Borg et al. (arXiv:2507.00788) is a two-phase controlled experiment. In Phase 1, 151 participants (95% of them professional developers) added a feature to a Java web application, with AI use assigned at random. In Phase 2, new participants evolved that code without AI. Phase 2 found no significant differences in completion time or code quality. A Bayesian analysis suggested that any speed or quality gains from AI use were at most small and highly uncertain. The authors conclude that, within the scope of their tasks and measures, they found no systematic maintainability advantage or disadvantage [2]. The article is listed in Empirical Software Engineering on the publisher link, but this verification could not open the full text; the findings were confirmed from the arXiv abstract. The task was one feature addition, and long-term accumulation over many changes was not measured.

### 3. Learning-Impact Experiments and an Educational Counterexample

Shen and Tamkin's "How AI Impacts Skill Formation" (arXiv:2601.20245) randomly assigned developers learning a new asynchronous programming library to AI-assisted or unassisted conditions. AI use impaired conceptual understanding, code reading, and debugging, and there were no significant efficiency gains on average. A small group who fully delegated finished faster but scored lower on learning; interaction patterns were observational, not randomized subgroups. The authors identify six interaction patterns, three of which involve cognitive engagement and preserved learning outcomes even with AI assistance [3]. The experiment focused on evaluation immediately after the task and did not confirm long-term effects. The v3 main study had 52 participants, 26 per condition.

An educational counterexample is Kazemitabaar et al.'s CHI '23 study (arXiv:2302.07427). Sixty-nine novices aged 10 to 17 completed 45 Python authoring tasks. The group with Codex had a 1.15× higher completion rate and 1.8× higher scores on code-authoring tasks, and performance on manual code-modification tasks did not decrease. On post-tests one week later, the Codex group scored slightly higher, but the difference was not statistically significant. Learners with higher Scratch pre-test scores performed significantly better on retention tests if they had Codex access [4]. The two studies differ in task (learning a new library vs. writing introductory programs), evaluation timing, and learner population, so neither directly refutes the other.

### 4. Practices That Keep Code-Reading and Explanation Skills

The Shen and Tamkin results report declines in code reading and debugging. Based on them, a team can choose the following practices as policy options. The items below are operational proposals, not treatments that the studies tested.

- **Explain before merge**: The author writes a paragraph in the PR on the change's key invariants and the alternatives considered. Pasting an AI-generated explanation unchanged is not accepted.
- **Review sessions without AI**: Once a week, the team traces the flow of recently merged generated code without AI.
- **Separate debugging exercises**: During onboarding, new members receive reproduction and root-cause tasks done without AI.
- **Mark delegation scope**: The PR states which files were delegated to an agent so reviewers can set their depth of review.

## Failure Cases and Counterexamples

**Case 1: Review findings stay with people (hypothetical).** The same "missing error response format" finding was raised four times in three months. Because it was never turned into a rule or skill, reviewers wrote it out again each time.

**Case 2: Approval without explanation (hypothetical).** A reviewer approved an AI-generated PR with no explanation. Two weeks later, the person who had to modify that code could not ask the author what was intended.

**Counterexample: a "ban" versus "allow" dichotomy is not enough.** Shen and Tamkin's six interaction patterns show that outcomes diverge with the same tool. A policy built on two extremes misses the middle patterns that keep cognitive engagement. This reading is drawn from the results; the studies compared patterns with each other, not with a fixed rule, and this reading does not go beyond that comparison.

## Deliverable Example

Review finding feedback record (hypothetical example, for teaching):

```markdown
## Review finding feedback record (hypothetical)

| Finding type                  | Count this month | Action                                 | Enforcement                     |
| ----------------------------- | ---------------- | -------------------------------------- | ------------------------------- |
| Missing error response format | 4                | Added AGENTS.md rule and skill         | CI response schema test         |
| Weakened assertion            | 2                | Added review checklist item            | None (enforcement needs review) |
| Undocumented delegated change | 3                | Added explanation field to PR template | Required PR template field      |
```

## Boundary Definition

| Document                                                                                                                                | Subject                                            | Relation to this document                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| [[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Skills_and_Reusable_Workflows\|Skills_and_Reusable_Workflows]]      | Skill structure, triggering conditions, evaluation | This document covers the team learning loop of turning review findings into skills               |
| [[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Instruction_Architecture\|Instruction_Architecture]]                | Instruction hierarchy and enforcement methods      | Enforcement methods are covered there; the team feedback procedure is covered here               |
| [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows\|Code_Review_and_Approval_Workflows]] | Review procedure before merge                      | This document covers the long-term use of review results                                         |
| [[en/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Release_and_Incident_Attribution\|Release_and_Incident_Attribution]]         | Incident attribution                               | Incident records are covered there; how reduced understanding leads to incidents is covered here |

## Related Concepts

[[en/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Delivery_and_Outcomes|Delivery_and_Outcomes]] · [[en/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Productivity_Quality_and_DORA_Metrics|Productivity_Quality_and_DORA_Metrics]] · [[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Skills_and_Reusable_Workflows|Skills_and_Reusable_Workflows]] · [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code_Review_and_Approval_Workflows]]

## Sources

- **[1]** Shopify Engineering, "How we rebuilt the Shopify app in 12 weeks", 2026 (exact publication date not confirmed) — https://shopify.engineering/shopify-app-rebuild (Accessed 2026-12-21)
- **[2]** Borg, Hewett, Hagatulah, Couderc, Söderberg, Graham, Kini, Farley, "Echoes of AI: Investigating the Downstream Effects of AI Assistants on Software Maintainability", arXiv:2507.00788 — https://arxiv.org/abs/2507.00788 (Accessed 2026-12-21). Published version URL: https://link.springer.com/article/10.1007/s10664-026-10889-1 (URL only; full text not opened)
- **[3]** Shen, Tamkin, "How AI Impacts Skill Formation", arXiv:2601.20245 — https://arxiv.org/abs/2601.20245 (Accessed 2026-12-21)
- **[4]** Kazemitabaar et al., "Studying the Effect of AI Code Generators on Supporting Novice Learners in Introductory Programming", CHI '23, arXiv:2302.07427 — https://arxiv.org/abs/2302.07427 (Accessed 2026-12-21)
