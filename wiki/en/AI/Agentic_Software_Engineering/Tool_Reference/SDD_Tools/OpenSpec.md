---
order: 4
title: OpenSpec
---

# OpenSpec

OpenSpec is a spec-based development tool for AI coding assistants. The core structure is divided into two domains. `openspec/specs/` contains how the system currently operates, and `openspec/changes/<id>/` contains unmerged change proposals. Once changes are complete, the delta is merged into the spec, and the change folder is archived.

Verified: 2026-12-21.

## Evidence

| Item           | Value                                                                                  |
| -------------- | -------------------------------------------------------------------------------------- |
| Repository     | https://github.com/Fission-AI/OpenSpec (MIT)                                           |
| Commit read    | `b63cc4fb9a9c57b3685d2189113107eefca8ffcb` (2026-12-19)                                |
| Latest release | v2.4.1 (2026-12-12)                                                                    |
| Documentation  | docs/concepts.md, docs/commands.md, docs/cli.md within the commit                      |
| Installation   | npm `@fission-ai/openspec` (Node.js 22.20.0 or higher), Homebrew, installation scripts |

Execution status: `openspec init` was executed in a temporary directory using `npx -y @fission-ai/openspec@2.4.1` (exit code 0). `new change`, `validate`, and `archive --yes` were executed directly without an LLM, and all had an exit code 0. Executing slash commands in the agent was not executed directly and is based on official documentation.

## Structure of the Two Regions

```text
openspec/
├── specs/                        # current behavior (source of truth)
│   └── auth/spec.md
└── changes/
    ├── add-2fa/                  # in progress
    │   ├── proposal.md           # why, what
    │   ├── design.md             # how
    │   ├── tasks.md              # implementation checklist
    │   ├── .openspec.yaml        # Optional: Metadata
    │   └── specs/auth/spec.md    # delta
    └── archive/
        └── 2025-01-24-add-2fa/   # Archive after merging (example path from official documentation)
```

## Artifacts of a Change

- `proposal.md`: Intent, scope (inclusions and exclusions), and approach direction.
- `specs/<capability>/spec.md`: Delta. Write only the parts that change compared to the existing spec.
- `design.md`: Technical approach and decision records.
- `tasks.md`: Checkbox tasks. Official documentation suggests describing how each task will be verified, and placing necessary tests and documentation within that task group.
- `.openspec.yaml`: Optional metadata. Use keys such as `skip_specs: true` (to specify that the change has no delta) and `retire_capabilities`.

Note that official documentation explains the dependency relationship of proposal → {specs, design} → tasks, but does not enforce a specific writing order.

## Delta Section

| Section                    | Meaning                     | Behavior during archive                                                      |
| -------------------------- | --------------------------- | ---------------------------------------------------------------------------- |
| `## ADDED Requirements`    | New behavior                | Added to the main spec                                                       |
| `## MODIFIED Requirements` | Changed behavior            | Replaces the existing requirement                                            |
| `## REMOVED Requirements`  | Deprecated behavior         | Deleted from the main spec                                                   |
| `## Purpose`               | Purpose of a new capability | Used as Purpose when creating a new spec. Ignored if the spec already exists |

The `RENAMED Requirements` header also appears in the validation message. This item is not included in the official specification table.

### MODIFIED Caution

Official documentation describes MODIFIED as "replacing the existing requirement." In our experiment, the MODIFIED block contained the requirement title, body, and scenario. After archiving, the corresponding requirement block in the main spec was entirely replaced by that content. Therefore, do not assume that including only a single changed sentence will preserve the rest of the body and scenario. We did not test the behavior when only a partial segment is included (unverified).

The experiment details are as follows:

- Main spec: `Session Expiration`, 30 minutes, one scenario.
- Delta: `## MODIFIED Requirements` with the same title, 15 minutes, one scenario (based on 15 minutes).
- `openspec validate add-demo`: Exit code 0, "Change 'add-demo' is valid".
- `openspec archive add-demo --yes`: Exit code 0, summary contains "~ 1 modified".
- Result: In the main spec, 30 minutes was changed to 15 minutes, and the scenario was also replaced based on the 15-minute version.

## Verification and Archive

- `openspec validate <id>`: Fails if there are no deltas in the change. Changes with no deltas (refactoring, tool configuration, documentation) declare `skip_specs: true`. Each requirement must have at least one `#### Scenario:` block.
- `openspec archive <id> --yes`: Merges the delta into the spec and moves the folder to `changes/archive/YYYY-MM-DD-<id>/`. `--yes` is required for agents that cannot respond to prompts or for CI execution. `--skip-specs` skips spec updates only for that specific execution. `--no-validate` skips verification, and in this case, capability retirement does not occur.
- Command references also explain the capability retirement (retire) flow based on verification results (not directly tested).

## Brownfield Change Management

Official documentation divides the spec into functional areas like `auth/` and `payments/`, and groups each change into a single folder. It explains that even if multiple changes touch the same spec file, they will not conflict as long as they modify different requirements. Since changes to existing systems only describe the parts that change as deltas, the review scope is narrowed.

## Agent Neutral Commands

Command notation varies depending on the tool type (refer to commands, verified 2026-12-21, examples).

| Tool Type                                                             | Notation Example    |
| --------------------------------------------------------------------- | ------------------- |
| Tools that write command files (Claude Code, Gemini CLI, etc.)        | `/opsx:propose`     |
| Tools that write hyphenated command files (Cursor, Copilot IDE, etc.) | `/opsx-propose`     |
| Tools that use only skills                                            | `/openspec-propose` |
| Codex CLI                                                             | `$openspec-propose` |

The default profile (`core`) provides propose, explore, apply, update, sync, and archive. The expanded profile adds new, continue, ff, verify, bulk-archive, and onboard. The official command reference uses `/opsx:*` as the formal name, while the README and skill names use `/openspec-*`. Since notation may be mixed even within a single document, use the guidance output by `openspec init` as the standard.

## init artifacts (direct execution, commit b63cc4f, v2.4.1)

Execution command: `openspec init . --tools claude,codex --scope project --no-animation` in an empty temporary directory. Exit code 0. There are 14 generated files, excluding symbolic links.

```text
.agents/skills/.openspec-target
.agents/skills/openspec/SKILL.md
.agents/skills/openspec/references/answers.md
.agents/skills/openspec/references/project-config.md
.agents/skills/openspec/references/where-things-stand.md
.agents/skills/openspec-apply-change/SKILL.md
.agents/skills/openspec-archive-change/SKILL.md
.agents/skills/openspec-explore/SKILL.md
.agents/skills/openspec-propose/SKILL.md
.agents/skills/openspec-sync-specs/SKILL.md
.agents/skills/openspec-update-change/SKILL.md
.claude/skills/*                 -> ../../.agents/skills/* (7 symbolic links)
openspec/config.yaml
openspec/changes/archive/.gitkeep
openspec/specs/.gitkeep
```

All `.claude/skills/` entries were symbolic links to directories under `.agents/skills/`. `--scope project` recorded `skillsScope: project` in `openspec/config.yaml`.

## Limitations

- Command notation varies depending on the tool and version.
- Stores (sharing specs across multiple repositories) is marked as beta in the official documentation.
- For the MODIFIED replacement method, experiments were only conducted when containing the full requirement. Partial replacement behavior is unverified.
- The process of generating outputs by executing slash commands in the agent has not been directly executed.

## Related Concepts

- [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]: Principles and decision criteria
- [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD Tools]]: Tool comparison

## Sources

- OpenSpec repository README, docs/concepts.md, docs/commands.md, docs/cli.md (commit b63cc4fb9a9c57b3685d2189113107eefca8ffcb)
- https://github.com/Fission-AI/OpenSpec/blob/b63cc4fb9a9c57b3685d2189113107eefca8ffcb/schemas/spec-driven/schema.yaml
