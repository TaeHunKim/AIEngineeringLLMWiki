---
order: 2
---

# Change Security and Zero Trust

## Overview

A change an agent makes travels to main along a path with two kinds of risk. One is that the inputs the agent reads (issues, external PRs, comments, instruction files) change its behaviour. The other is that the permissions held by the agent or by automation steps are wider than necessary. This document covers what to look at first when reviewing a change, how to limit the permissions of automated execution actors, and how to transfer permission rules that differ across products and test them. Mechanisms such as injection detection, hooks, and sandboxes are left to reference documents; this document covers the order of change review and the decisions on permission boundaries.

## Core Concepts

### 1. Reviewing untrusted inputs

Classify the trust level of the following inputs before looking at the change itself.

- PRs from external contributors and fork PRs
- Issue bodies and comments that outside actors can write
- Instruction files and settings the agent reads (CLAUDE.md, AGENTS.md, skills, `.claude/`)
- Changes to dependency lists (lockfiles, package manifests)

Kaggle Day 4 explains that a hidden instruction inside a repository can turn a privileged agent into a confused deputy [1, p.18]. It also notes that instructions hidden with zero-width characters or homoglyphs can pass human review [1, p.21]. Slopsquatting, in which an agent invents a package name that does not exist and an attacker publishes malware under that name, is covered in [1, p.14].

### 2. Review priority by change type

| Change type                                          | Look at first                                               | Why                                                     |
| ---------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------- |
| Lockfile, dependency addition                        | Source of the new package, version pinning, install scripts | Slopsquatting and automatic installation [1, p.14]      |
| Install and build scripts (postinstall, build hooks) | Commands executed and network calls made                    | Code that runs without review                           |
| CI workflows and permission blocks                   | permissions, secrets access, trigger events                 | Expanded permissions have the largest impact            |
| Agent instructions and settings                      | Allowed tools, permission rules, hook registrations         | They change the behaviour of the next run               |
| Authentication and authorisation logic               | Whether defaults deny; server-side checks                   | Placing authorisation decisions on the client [1, p.16] |

### 3. Vibe Diff and human approval

Kaggle Day 4 observes that simple approve and deny buttons create confirmation fatigue and lead people to approve code they do not understand. It therefore proposes a "Vibe Diff" that summarises the generated code in plain language before a high-risk action. The summary shows how the ambiguous intent maps to the execution steps [1, pp.19–20]. The same source also recommends hardware MFA, where the approval is given with a physical security key [1, p.20]. These two mechanisms are recommendations from the Kaggle authors and are not presented as standard practice. Where to place approval gates is covered in [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]].

### 4. Permissions of automated agents in GitHub Actions

When an agent runs through a GitHub Action, the execution actor, the checkout target, and the state inherited by later steps become security boundaries.

- **Limiting the execution actor.** The Claude Code action runs only when the actor that triggered the event has write access to the repository, and it skips runs from forks unless `allow_fork_prs` is enabled [2]. The Codex action, by default, can be run only by users with write access [3].
- **Restoring settings from the base branch.** In PR contexts, the Claude Code action restores configuration paths such as `.claude/`, `CLAUDE.md`, and `.mcp.json` to the versions on the PR base branch before it runs. Versions changed by the PR are kept only for reference under `.claude-pr/` [2]. This prevents a PR from widening its own permissions by editing the agent's settings.
- **Caution with pull_request_target.** The Claude Code action documentation says that `pull_request_target` and `workflow_run` run with the base repository's secrets. If the PR head is checked out into the workspace, the action and Claude use that checkout as the working directory [2]. Untrusted code can therefore run in a context that has secrets.
- **Inherited state in later steps.** The Codex action example sets `persist-credentials: false` on checkout and grants `id-token: write` only to the Codex job. The job that posts feedback receives only `issues: write` and `pull-requests: write`, and it receives only the `final_message` output of the earlier job [3]. The job split keeps credentials and permissions left by an earlier step from being inherited by a later one.
- **Permissions of the execution itself.** The Codex GitHub Action documentation says that on GitHub-hosted runners Codex has broad access unless restricted, and that the default `safety-strategy` is `drop-sudo` [4].

Distinguish **passed, failed, skipped, and not run**. A success status alone does not prove a review ran when an action skips an actor or fork. Verify execution evidence or use a separate required control for mandatory security review.

The base action README for Claude Code states that the action does not enforce trust boundaries on its own, and that the caller is responsible for ensuring the working directory and prompt are trusted [5].

### 5. Permission rules differ by product

Even "read allowed" can mean different things in different products, because rule precedence, default modes, and the scope of settings-file discovery differ. So transferring a permission policy to another tool is not just a matter of translating configuration syntax. Six axes must be tested directly in each product: **read, edit, shell, paths outside the repository, network, and push**. Product-specific behaviour on each axis is checked in [[en/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool_Reference]]. The two rows below illustrate the principle and are not a complete list.

| Axis                                          | Codex GitHub Action                                                                                | Claude Code GitHub Action                                                                              |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Shell                                         | Choose among `workspace-write`, `read-only`, and `danger-full-access` with the `sandbox` input [4] | Specify a tool allowlist with `claude_args`, such as `--allowedTools "Bash(git:*),Read,Glob,Grep"` [5] |
| Settings files (instructions, settings paths) | The official README did not show the restore behaviour for PR contexts                             | Restored to the base-branch version in PR contexts [2]                                                 |

### 6. Policy server example (condensed, hypothetical)

A policy server lets tool-call decisions be made in one place. The following is a condensed example for illustration; it is not the syntax of any real product and was not executed or verified.

```yaml
# Hypothetical condensed example: tool-call decision rules (not real product syntax)
default: deny
rules:
  - action: read
    path: "src/**"
    decision: allow
  - action: shell
    command: "npm install *"
    decision: ask # human approval, with a Vibe Diff summary attached
  - action: edit
    path: ".github/workflows/**"
    decision: ask_with_review # requires a separate reviewer's approval
  - action: push
    branch: "main"
    decision: deny
```

### Repository example: from a rule to pre-approval checks

The rule to escape a table-cell wikilink's alias pipe as `\|` is not enforced by writing instructions alone. In this repository, L1 in `npm run lint:wiki` detects violations, and the installed `pre-commit` hook blocks a commit on lint failure when staged changes include `wiki/` files. Local hooks can be bypassed, so they are distinct from independent server-side checks. The agent turn-end gate also runs lint depending on the change state, but its behavior depends on the environment and whether changed files are tracked.

The GitHub Actions workflow `.github/workflows/deploy.yml` runs lint on pushes to `main` and on manual invocation. **This workflow is not itself a required pull request check.** Requiring the same check before merge needs a separate PR workflow and repository branch protection or ruleset configuration. Reviewers should check both the results and the repository policies actually in force.

## Failure Cases and Counterexamples

### 1. Widening permissions through instruction files

If a PR adds allowed tools to `CLAUDE.md` or to `.claude/` settings, the next automated run executes with those settings. Without restoration from the base branch, the execution permissions change before a person reviews the PR. This is a hypothetical scenario, and it shows why the restoration mechanism closes this path.

### 2. Authorisation decisions on the client

Kaggle Day 4 describes generated applications that place API keys, password validation, and session flags on the client, where anyone with developer tools can read or change them [1, p.16]. In change review of agent output, this pattern is a required check for any change to authentication logic.

### 3. Credentials left for a later step

If credentials are saved right after checkout and a later code-executing step runs, that step can push to the repository with those credentials. This is a hypothetical scenario. It is the reason to set `persist-credentials: false` on checkout and to separate the jobs that need write permission [3].

### 4. Counterexample: approval for every change

If every change requires approval, approval becomes a formality and confirmation fatigue sets in [1, p.19]. Approval should be narrowed to high-risk actions.

## Deliverable Example

The following is a hypothetical checklist used in agent change review.

```markdown
## Agent change review checklist (hypothetical)

- [ ] Trust level of the input: external contributor, internal, bot
- [ ] Whether a dependency was added; its source; version pinning
- [ ] Whether install scripts or build hooks changed
- [ ] CI permission blocks and changes in secrets access
- [ ] Diff of agent instructions and settings against the base
- [ ] High-risk action summary (Vibe Diff) attached
- [ ] Link to results of the six-axis tests per product
```

## Boundary Definition

| Document                                                                                                                                | Subject                                                              | Relationship to this document                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense\|Prompt_Injection_Defense]]                                   | Techniques for detecting and isolating instructions hidden in inputs | This document covers the trust level at which inputs are reviewed                                    |
| [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks\|Permissions_and_Hooks]]                                                  | Tool-call permission rules and the hook mechanism                    | This document covers setting rules as team policy and the procedure for testing them across products |
| [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes\|Agent_Sandboxes]]                                                              | Isolation of execution environments                                  | This document covers CI permissions and the secrets boundary on top of isolation                     |
| [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human_in_the_Loop]]                                                          | Design of approval points                                            | This document covers selecting what to approve and the approval evidence (Vibe Diff)                 |
| [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows\|Code_Review_and_Approval_Workflows]] | Review operations and merge responsibility                           | This document covers the security boundaries to check before review                                  |
| [[en/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference\|Tool_Reference]]                                                    | Actual product permission and settings behaviour                     | Product facts live only there; this document covers principles and test axes                         |

## Related Concepts

[[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Review_Security_and_Merge|Review_Security_and_Merge]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]] · [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions_and_Hooks]] · [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]] · [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]] · [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code_Review_and_Approval_Workflows]] · [[en/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool_Reference]]

## Sources

- **[1]** Kartakis, Eidelman, Bakkali, Subasioglu, "Vibe Coding Agent Security and Evaluation" (Kaggle 5-Day Vibe Coding, Day 4), May 2026, pp. 14, 16, 18–21 — https://www.kaggle.com/whitepaper-vibe-coding-agent-security-and-evaluation (Accessed 2026-12-21)
- **[2]** anthropics/claude-code-action, docs/security.md, main branch — https://github.com/anthropics/claude-code-action/blob/main/docs/security.md (Accessed 2026-12-21)
- **[3]** openai/codex-action, README and security overview, main branch — https://github.com/openai/codex-action and https://github.com/openai/codex-action/security (Accessed 2026-12-21)
- **[4]** OpenAI, "Codex GitHub Action" — https://developers.openai.com/codex/github-action.md (Accessed 2026-12-21)
- **[5]** anthropics/claude-code-action, base-action/README.md, main branch — https://github.com/anthropics/claude-code-action/blob/main/base-action/README.md (Accessed 2026-12-21)
