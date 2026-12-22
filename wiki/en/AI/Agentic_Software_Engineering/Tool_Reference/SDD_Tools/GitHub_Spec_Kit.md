---
order: 1
title: GitHub Spec Kit
---

# GitHub Spec Kit

GitHub Spec Kit is an open-source toolkit that provides structured procedures, reusable templates, and recordable artifacts for coding agents. `specify` The CLI installs templates and command files for each agent into the project, and executes `constitution → specify → plan → tasks → implement → converge` workflows within the agent chat.

Verified: 2026-12-21.

## Basis and Version Read

| Item              | Value                                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Repository        | https://github.com/github/spec-kit (MIT)                                                                                                    |
| Commit Read       | `ef49c03881f773da55019f50bc41156a6334ec43` (2026-12-17)                                                                                     |
| Latest Release    | v1.5.1 (2026-12-15). Skill metadata of the read commit is 1.5.2.dev0                                                                        |
| README            | README.md of the above commit                                                                                                               |
| Command Reference | https://github.github.io/spec-kit/reference/agentic-sdd.html (Web page, commit not specified)                                               |
| Announcement      | https://github.blog/developer-skills/github/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/ (Posted 2025-09-02) |
| Installation Docs | https://github.github.io/spec-kit/installation.html                                                                                         |

Execution Status: `specify init` was executed directly in a temporary directory (exit code 0). Slash commands were not executed directly as they require an agent and an LLM; therefore, the official documentation was used as the standard.

## Presentation Post and Current Configuration

The presentation post on 2025-09-02 explained the process in four stages: Specify, Plan, Tasks, and Implement. The current README and command reference add clarify, checklist, analyze, and converge to these, and provide bug fixing and idea assessment as independent entry points. The command structure used during the presentation is not used as the basis for the current commands.

## Components

- **`specify` CLI**: Install with `uv tool install specify-cli` and initialize projects with `specify init`. Official documentation requires Python 3.11 or higher and uv.
- **constitution**: Project principles. Located in `.specify/memory/constitution.md` and created or updated with `/speckit-constitution`. The command reference explains that dependent templates are updated to match.
- **templates**: Contains constitution, spec, plan, tasks, and checklist templates in `.specify/templates/`.
- **slash command flow**: The sequence suggested by command references is constitution → specify → clarify → plan → checklist → tasks → analyze → implement → converge. Command references state that only specify is mandatory before plan, while clarify, checklist, and analyze are optional quality gates.
- **integration**: Installation modules for each agent. Items are located under `src/specify_cli/integrations/` in the repository.

## Command Roles

| Command      | Role                                           | Scope (Based on Command Reference)                    |
| ------------ | ---------------------------------------------- | ----------------------------------------------------- |
| constitution | Create/Update principles                       | Principle documents and dependent templates           |
| specify      | User-perspective requirements and user stories | Feature specs (quality checklists if necessary)       |
| plan         | Technical implementation plan                  | plan deliverables                                     |
| tasks        | Decompose into actionable tasks                | `tasks.md`                                            |
| implement    | Execute `tasks.md`                             | Code and task status. Do not change checklist markers |
| converge     | Reconcile implementation with spec·plan·tasks  | Append only new tasks to `tasks.md`                   |

## Meaning of converge

According to the command reference, converge **checks** whether any tasks are missing in light of the spec, plan, and tasks. It does not modify or delete code and files; the only thing that can be written is tasks added to the Convergence section of `tasks.md`. The result is either `Converged` (no changes to tasks.md) or the addition of tasks. If tasks are added, rerun implement and repeat converge.

Therefore, `Converged` means the agent failed to find any gaps during its self-check. Since it is not an independent pass/fail judgment, it does not substitute for external evidence such as test results or reviews (interpretation).

## Feature-based Directories and Branches

According to `.specify/scripts/bash/create-new-feature.sh`, a `<number>-<short-name>` directory is created under the `specs/` directory at the repository root for each feature. The number is calculated from existing directories, and the resulting name is fitted to length limits. This script prepares the feature directory and specification. Branch creation is handled by a separate script in the optional Git extension. The scripts were inspected but not executed directly.

## Initialization Artifacts (Direct execution, commit ef49c03)

Execution command: `uvx --from git+https://github.com/github/spec-kit@ef49c03881f773da55019f50bc41156a6334ec43 specify init . --integration copilot --non-interactive --force` in an empty temporary directory. Exit code 0, 30 files created.

```text
.github/skills/speckit-analyze/SKILL.md
.github/skills/speckit-checklist/SKILL.md
.github/skills/speckit-clarify/SKILL.md
.github/skills/speckit-constitution/SKILL.md
.github/skills/speckit-converge/SKILL.md
.github/skills/speckit-implement/SKILL.md
.github/skills/speckit-plan/SKILL.md
.github/skills/speckit-specify/SKILL.md
.github/skills/speckit-tasks/SKILL.md
.specify/.gitignore
.specify/init-options.json
.specify/integration.json
.specify/integrations/copilot.manifest.json
.specify/integrations/speckit.manifest.json
.specify/memory/.constitution-template.json
.specify/memory/constitution.md
.specify/scripts/bash/check-prerequisites.sh
.specify/scripts/bash/common.sh
.specify/scripts/bash/create-new-feature.sh
.specify/scripts/bash/markdown_sections.py
.specify/scripts/bash/resolve-template.sh
.specify/scripts/bash/setup-plan.sh
.specify/scripts/bash/setup-tasks.sh
.specify/templates/checklist-template.md
.specify/templates/constitution-template.md
.specify/templates/plan-template.md
.specify/templates/spec-template.md
.specify/templates/tasks-template.md
.specify/workflows/speckit/workflow.yml
.specify/workflows/workflow-registry.json
```

## agent command notation

Command references are denoted by `/speckit.*`; it is explained that Copilot's default skills mode uses `/speckit-*`, Codex and ZCode use `$speckit-*`, and Kimi uses `/skill:speckit-*`. Some agents allow you to select a skills mode using `init --integration-options="--skills"`. Since notation varies by agent and version, verify actual commands based on the files created by `specify init`.

## Supported agents

`src/specify_cli/integrations/` The following items consist of 44 entries (including auxiliary items such as catalog, none). The README example is GitHub Copilot. To check the exact list of supported agents and the command format for each agent, refer to the integrations documentation (https://github.github.io/spec-kit/integrations/index.html). This list page has not been opened (unverified).

## Extension Points

- **extension**: Adds commands. e.g., `specify extension add bug`(bug fixing), `specify extension add assess`(idea assessment).
- **preset**: Adjusts templates and terminology. e.g., adding regulatory traceability requirements to a plan.
- **workflow, workflow overlay, workflow step**: Automates commands and checks, and modifies installed workflows without forking.
- **bundle, catalog**: Configuration bundles and community lists. The README states that being listed in the catalog is not an audit or guarantee, so review the source code before installation.

## Limitations

- Command notation and output structure vary depending on the version and agent.
- Direct execution is limited to `init`. The impact of `implement` and `converge` on the actual code has not been verified.
- Numbering of function-unit directories and branch calculation are based on reading the script.

## Related Concepts

- [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]: Principles and decision criteria
- [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD Tools]]: Tool comparison

## Sources

- GitHub Spec Kit README (commit ef49c03881f773da55019f50bc41156a6334ec43)
- GitHub Blog, Spec-driven development with AI: Get started with a new open source toolkit (2025-09-02)
- Spec Kit command reference, https://github.github.io/spec-kit/reference/agentic-sdd.html
- https://github.com/github/spec-kit/blob/ef49c03881f773da55019f50bc41156a6334ec43/scripts/bash/create-new-feature.sh
- https://github.com/github/spec-kit/blob/ef49c03881f773da55019f50bc41156a6334ec43/scripts/bash/setup-plan.sh
- https://github.com/github/spec-kit/blob/ef49c03881f773da55019f50bc41156a6334ec43/extensions/git/scripts/bash/create-new-feature-branch.sh
