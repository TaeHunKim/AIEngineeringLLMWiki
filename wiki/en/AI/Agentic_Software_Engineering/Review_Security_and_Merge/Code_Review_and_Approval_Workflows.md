---
order: 1
---

# Code Review and Approval Workflows

## Overview

When agents generate a large volume of PRs, reviews become a bottleneck. Having reviewers read generated code line by line is time-consuming, and if automatic or formal approvals increase, the substance of the review disappears. This document covers what should be provided to reviewers (the PR Evidence Package), the respective roles of human reviews and agent pre-reviews, and the available options for approval policies.

## Core Concepts

### 1. PR Evidence Package

Provide the information necessary for judgment within the PR before the reviewer reads the diff. Minimum requirements are as follows:

- **Intent of Change**: Which specification or issue is being resolved? Include a link to the specification ([[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec_Driven_Development]]).
- **Preservation Conditions**: Behaviors that must not change and the tests that lock them in ([[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions|Brownfield_and_Architecture_Decisions]]).
- **Verification Results**: Checks executed, reproduction tests that changed from failure to pass, and a list of checks not executed ([[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]]).
- **Risk Areas**: Whether it includes changes to external contracts, permissions, data formats, or dependencies.
- **Reproduction Method**: Commands for the reviewer to obtain the same results locally.

With an evidence package, the reviewer can first determine "what needs to be verified." Without evidence, the reviewer must read the entire diff from the beginning, which significantly slows down the approval speed.

### 2. Human Structural Review vs. Agent Pre-review

The two types of reviews have different responsibilities.

| Category                | Responsibilities                                                                       | What not to assign                                            |
| ----------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Agent Pre-review        | Syntactic defects, obvious bug candidates, missing tests, security pattern inspection  | Final approval, policy decisions, intent suitability judgment |
| Human Structural Review | Design suitability, results vs. intent, contract changes, long-term maintenance impact | Lint-level style critiques                                    |

The Kaggle Day 5 author suggests shifting the focus of reviews from "pointing out styles in agent-generated code that may be discarded" to "the integrity of the architectural blueprint." This means style should be handled by automated tools [1, p.20]. Agent pre-review can serve as a means to execute this division of labor. However, the pre-review result is a filter, not an approval.

### 3. Review Operating Models: Managed, Hybrid, Custom

Kaggle Day 5 divides continuous code review agents into three tiers [1, pp.22–23].

- **Tier 1 Managed**: Turn on a SaaS reviewer for the entire organization. There is no configuration overhead, but you only receive opinions from a general perspective. Team-specific styles or regulatory requirements are easily missed.
- **Tier 2 Hybrid**: Run review skills written by the team in non-interactive mode within the CI and post the results as PR comments. The CI provider provides the execution environment, while the team owns the prompts, models, sandboxes, and review criteria. This is the recommended starting point in the literature.
- **Tier 3 Custom**: Implement the reviewer yourself, deploy it to a managed runtime, and connect it to webhook events. This is suitable when you need to maintain context across multiple PRs or require decomposition into multiple sub-tasks. The team also takes responsibility for evaluation, observability, cost, and incident response.

Kaggle suggests choosing a tier by asking three questions: Are the review criteria general or team-specific? Is memory required between executions? What is the worst-case outcome if it fails? If the worst-case outcome is a merged regression or leaked secrets, Tier 3 with pre-call checks like a policy server is recommended [1, p.23]. The same literature introduces a case where a team moved from Tier 1 to Tier 2 after noticing they were missing specific regulatory items, but this is reported as a single case study [1, p.24].

### 4. Approval Fatigue and Conditional Approval

**Approval fatigue**: When approval requests are frequent, reviewers approve them without fully understanding the content. Kaggle Day 4 points out that simple approval gates quickly cause confirmation fatigue, leading developers to unthinkingly approve code they do not understand [2, p.19]. Kaggle Day 5 explains the same phenomenon by citing the burnout risk for those with high AI usage [1, p.25].

The following are policy options a team can consider. These are operational options presented by the materials and should not be treated as proven facts.

- **Conditional LGTM**: The reviewer approves on the condition that automated tests pass, and it is automatically merged upon passing. Kaggle Day 5 introduces this as a way to reduce delays in teams with different time zones [1, p.20]. Since this policy delegates the reviewer's judgment to test quality, weak tests result in weak approval standards. Checking test quality follows [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]].
- **Approval by Risk Level**: Documentation changes and internal refactoring follow an automated approval path, while changes to permissions, data, or external contracts are sent for human approval.
- **Quiet Hours**: Limit notification times so that approval requests do not pile up during nights and weekends [1, p.26].

### 5. Review Intervention and Control Groups

There are empirical studies on how reviews change after the introduction of agents.

- Hamza, Siemon, and Awan (2026) reported that reviews in repositories using agents became "faster, less detailed, and more permissive," but the same changes were observed in a control group of 228 developers who did not use agents. This data is from a paper presented at ESEM 2026 [3]. The conference page abstract confirms the control-group result. Since the same changes appear in the control group, attributing the relaxation of reviews solely to agents weakens the causal attribution.
- Mockus et al. (2026) analyzed approximately 400,000 diffs at Meta and reported that diffs containing AI code have shorter review times and fewer production failures. However, the authors stated that it is difficult to interpret this correlation as an effect due to confounding factors, such as AI code being more prevalent in less central code and test files [4]. This data is also based on secondary citations.

Neither study supports a simple conclusion that reviews "got worse" or "got better" because of agents. Measurements must be conducted by isolating the repository, the location of changes, and the control group.

### 6. Responsibility for Re-approval and Merge after Push

It is common for authors or agents to change the diff via a push after approval. There are three policy options.

| Policy                     | Description                                                   | Pros              | Cons                                                    |
| -------------------------- | ------------------------------------------------------------- | ----------------- | ------------------------------------------------------- |
| Maintain existing approval | Keep the approval status even if a push occurs after approval | Fast              | The diff being merged may differ from the approved diff |
| Re-approve changes         | Only review the changes added after the approval              | Low review burden | May miss issues if changes interact with existing code  |
| Full re-approval           | Review the entire diff again after approval                   | Safest            | High cost for long PRs                                  |

This document suggests using "Re-approve changes" as the default, while offering "Full re-approval" as an option for changes involving security, data, or external contracts. **Approval and merge execution are separate.** A human approves the final diff for protected changes. If team policy permits, restricted automation may merge after required checks pass on the candidate combining the approved head and latest base. Teams requiring a human account perform the merge themselves. A changed head requires re-review according to policy; a changed base requires re-verification of the integration candidate. A low-risk automated approval path must be defined separately; an agent’s self-approval is not human approval.

Kaggle Day 5 cites an instance where an agent moving quickly without approval (YOLO mode) sent a large volume of emails through a chain of actions. The cause was the agent filling in strings from the context while no URL was specified [1, p.26]. This is why permission and pre-execution verification points must be designed alongside review policies.

## Failure Cases and Counterexamples

**Case 1: Approval Request without Evidence (Hypothetical).** A shipping fee PR contains only a single line of description and a diff. The reviewer must manually verify the calculation logic, boundary conditions, and all existing callers. This leads to delayed or perfunctory approvals.

**Case 2: The Weak Link of Conditional LGTM (Hypothetical).** If conditional LGTM is used while the shipping fee boundary test only checks for 49,999 KRW, a bug will be automatically merged the moment the test passes.

**Case 3: Approval Retained After Push (Hypothetical).** After the reviewer approves, the author adds a commit that changes the "coupon application order." If the approval is retained, the calculation order that the reviewer did not see enters the main branch.

**Counterexample: Not every PR requires a human structural review.** For low-risk changes that can be sufficiently verified through automated checks, such as documentation typos or dependency patch version updates, it may be more reasonable to route them through an automated approval path. However, the criteria for "low risk" must be explicitly defined by the team.

## Deliverable Example

Evidence package attached to the PR description (Virtual example, for educational purposes):

```markdown
## Intention of change

- Fix: Free shipping threshold boundary bug (Spec: shipping-fee/spec.md acceptance condition 2)
- Preservation: 3,000 KRW for 49,999 KRW or less, Payment API response format

## Verification

- Reproduction test test_shipping_fee_at_50000: failed before fix, passed after fix (executed)
- All existing tests: Passed (executed)
- Not executed: Payment integration integrated test (No sandbox)
- Screen Check: Unconfirmed

## Danger Zone

- No external contract changes (Confirmed)
- Caller: Order Total API, Cart Preview (Verified)
- Unidentified Consumer: Settlement Batch (Verification Required)

## Approval Policy

- This PR requires human approval as it involves "changes to calculation logic" based on the policy file
- Request re-approval for additional changes when pushing after approval
```

## Boundary Definition

| Document                                                                                | Subject                                                         | Relation to this document                                                                                                                          |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks\|Permissions_and_Hooks]]  | Rules for allowing/denying tool calls and hook execution points | This document covers the procedure for human approval of merges, while that document covers the mechanical checks before an agent executes a tool. |
| [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes\|Agent_Sandboxes]]              | Isolation of the agent execution environment                    | The sandbox limits the execution scope, while this document deals with whether to merge changes.                                                   |
| [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human_in_the_Loop]]          | General design of human intervention points                     | This document covers the specific point of PR approval.                                                                                            |
| [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents\|Coding_Agents]] | Coding agent conceptual hub                                     | This document handles the details, while that document summarizes only the review and merge context.                                               |

## Related Concepts

[[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]] · [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions|Brownfield_and_Architecture_Decisions]] · [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions_and_Hooks]] · [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]] · [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]]

## Sources

- **[1]** Lee Boonstra, "Spec-Driven Production Grade Development in the Age of Vibe Coding", Kaggle 5-Day Vibe Coding Day 5, May 2026, pp.20, 22–26 — https://www.kaggle.com/learn-guide/5-day-agents-vibecoding (Accessed 2026-12-21)
- **[2]** Kartakis, Eidelman, Bakkali, Subasioglu, "Vibe Coding Agent Security and Evaluation", Kaggle 5-Day Vibe Coding Day 4, May 2026, p.19 — https://www.kaggle.com/whitepaper-vibe-coding-agent-security-and-evaluation (Accessed 2026-12-21)
- **[3]** Muhammad Hamza, Dominik Siemon, Wardah Naeem Awan, "Does Working with AI Agents Change How Developers Code, Test, and Review?", ESEM 2026 (LIPIcs vol. 394), SSRN 2026-07-18 — https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.ESEM.2026.67 ; https://papers.ssrn.com/sol3/papers.cfm?abstract_id=6996078 (Conference abstract checked, detailed text unverified; secondary summary John Hodge blog 2026-11-19 — https://john-hodge.com/blog/code-review-queue-ai-generated-code/, Accessed 2026-12-21)
- **[4]** Mockus et al., 2026 (Analysis of approx. 400,000 Meta diffs). Original source unverified, only secondary citation confirmed (John Hodge blog 2026-11-19 — https://john-hodge.com/blog/code-review-queue-ai-generated-code/, Accessed 2026-12-21)
