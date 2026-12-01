# Changelog

## 3.5.0

- `shaping-change` checks the **design-increment** triggers of `change-sizing.md` when the repository has an approved design manifest: a new area, an entity lifecycle, a new external dependency or host, a trust boundary, an Operational baseline row, or another "New baseline" trigger. A match stops before the spec and proposes `software-design-skills:designing-system` Increment Mode; its slices come back as ordinary changes.
- The spec's Canonical Design Impact records the Operational baseline rows a change touches and whether it was designed as an increment.

## 3.4.0

- New finding type *contract gap*: the change reached a case the canonical design does not decide (a state, role or screen missing from the domain's tables). It goes back to the owning design artifact instead of being settled in code or only in chat; while open the verdict is `Blocked`, and it closes when the design update lands. Without canonical design artifacts it stays a *decision*.
- `verifying-change` compares every component a diff adds against the repository's shared UI kit, when there is one: a component a kit piece or variant already covers, or a write into the kit folder by a change that does not own it, is a defect unless the spec records why; a declared clone detector runs on the changed files only.

## 3.3.0

- Ships five subagents in `agents/`: `scout`, `researcher`, `implementer`, `reviewer` and `e2e-runner`. Claude Code lists them as `compact-change-skills:<name>`; the skills do not depend on them.

## 3.2.0

- `git-guard` accepts `root-dir` in `CHANGESMITH_GIT_GUARD_ASK`: a `git commit` that adds a top-level directory not yet in `HEAD` asks first, naming the directories, so a folder a tool dropped in the repository root is a decision and not something `git add -A` commits by accident. `CHANGESMITH_GIT_GUARD_ROOT_DIRS` lists names that never ask. It sees what is staged plus what an `add` earlier in the same command will stage, reads top-level directories only, skips a repository's first commit, and fails open. Nothing changes unless `root-dir` is set.

## 3.1.0

- New opt-in hook `config-guard` (PreToolUse on Edit, Write and MultiEdit): with `CHANGESMITH_CONFIG_GUARD=1` it asks for confirmation before an existing lint, format or type-check config is edited, so loosening a rule is a decision and not the way a failing check passes. It fails open and does not see shell rewrites such as `sed -i`.
- A verification finding must cite the file and line, or the command output, that shows it; zero findings is a valid result.
- `reliability-profiles.md` adds risk triggers for untrusted input reaching a query, command, path or template, for secrets, for added or upgraded dependencies, and for uploads, deserialization and user-supplied URLs.

## 3.0.0

- **Breaking:** the hooks are opt-in. `git-guard` does nothing unless `CHANGESMITH_GIT_GUARD=1`; protected branches, the branch-name pattern, ask-on-commit/push and merge-only rules are each configured by their own `CHANGESMITH_GIT_GUARD_*` variable. The hard-coded `main`/`master`/`development` workflow and the Spanish messages are gone; messages are neutral English. The values that reproduce the previous behavior are in the README.
- **Breaking:** `presupuesto-comentarios.mjs` is now `comment-budget.mjs` and only runs with `CHANGESMITH_COMMENT_BUDGET=1`. `--calibrar` is `--calibrate`; the exemption marker is `comment-budget: exempt — <reason>` (the old Spanish marker is still accepted). Docstrings whose `Args:`/`Returns:` tag is not on the first line are no longer flagged by mistake.
- `git-guard` no longer translates `/c/...` Git Bash paths on non-Windows platforms.
- Added tests for the comment budget; CI runs on Windows and Ubuntu.
- Reworded "self-verified" in `change-sizing.md` and `implementing-change`: without a handoff the execution record goes in `verification.md`; who may verify is still decided by `verifying-change`.
- The READMEs are in English and release notes live here.

## 2.3.1

- Entry points and consumers of altered contracts are found with the LSP tool when a language server answers, retrying when a cold server returns only the declaration; otherwise with a text search recorded as `grep`. Specs and audits record which method produced the consumer list.

## 2.3.0

- Implementation must not delete, skip, disable, or weaken an existing test or assertion unless the spec records that decision; verification treats an unrecorded one as a `defect`.
- Every spec template has `Done when`: the command or walkthrough that proves the behavior end to end, or why none applies.
- Specs record `Implementation effort`: `medium` by default, `high` only for `critical`, concurrency or migration work, or the round after a `Fail`. Verification records the effort used in `Verified by:`.
- At most three correction rounds; if the pass after Round 3 still has an open defect, the verdict is `Blocked` (`reconsider approach`) and the change returns to spec or shaping. `pre-existing` findings do not block closing. Follow-up passes read only the diff since the previous pass, and each finding names its bug class.
- New finding type `pre-existing`: a defect present at the base, outside what the change touched. It does not block `Pass`.
- Verifiers report only findings that affect correctness, requirements, contracts, or required evidence.
- The plugin ships hooks (Claude Code only): `presupuesto-comentarios.mjs` (comment budget, PostToolUse) and `git-guard.mjs` (PreToolUse on Bash and PowerShell). The guard denies commits on `main`, `master` or `development`, merges into `main`/`master` from anything but `development`, and branches outside `<feat|fix|docs|refactor|chore|test>/<description>/<Name>`; it asks before every other commit and every push.

## 2.2.0

- Size (`quick`/`medium`/`large`) now picks the spec template only. `audit.md`, `plan.md`, and `execution.md` each have their own trigger in `change-sizing.md`.
- `large` requires at least two structural criteria (parallel writers, contract frozen before parallel work, staged migration/rollout), one of them recorded in `plan.md`.
- `audit.md` is created for every `strict` or `critical` change, and for a `lean` change when shaping cannot establish three evidence facts: entry point, covering tests, and consumers of each altered contract with the search command used. Basis: 56 of 61 past audits found something that changed the spec, and every audit of a critical change found a permission, tenant, or contract issue.
- Verdicts are `Pass`, `Fail`, or `Blocked`. `Pass with accepted limitations` is removed. Findings are typed `defect` or `decision`. A pending decision never yields `Fail`: one that changes required behavior yields `Blocked`, and any other leaves `Pass` with `Acceptance: Pending`.
- New fixed header in `verification.md` (`Verdict`, `Acceptance`, `Verified by`, `Open limitations`) holds the current state of a change; one documented `grep` lists the state of every change.
- User acceptance is recorded separately from the verdict, with a verbatim quote, only by the session that received it.
- Defined correction rounds (`execution.md`) and follow-up passes in the same `verification.md`, plus the closing rule.
- Self-verification is allowed by default only for `quick` + `lean`, otherwise only when the user asks; it is labeled with the checks rerun.
- Coverage and mutation thresholds are reference targets unless the repository has the tool; added a manual mutation protocol.
- Removed the duplicate verification template from `reliability-profiles.md`.
- Specs gain evidence facts, triggered artifacts, an "Other Repositories" section, and `Parent:` for amendments. IDs are local to the change folder.
- Implementation records the full preflight once and deltas afterwards, supports a baseline without version control, and in build-slice mode checks that the slice is complete before editing.
- The verifier never edits canonical design artifacts or the manifest.

## 2.1.0

- Added optional discovery of a canonical design manifest and authoritative product/architecture/API/data/UX artifacts.
- Change specs now declare canonical artifacts affected by the requested change.
- Implementation preflight checks whether governing canonical artifacts conflict with the frozen change spec.
- Verification now checks code-to-canonical-design synchronization when those artifacts apply.
- `implementing-change` and `verifying-change` may execute/verify a single approved greenfield build slice produced by `software-design-skills`, avoiding duplicated execution skills.
- Preserved all quick/medium/large/escalate routing and the compact artifact model from 2.0.

## 2.0.0

- Added first-class `large` change routing instead of automatically delegating all large changes to an external workflow.
- Added `auditing-change` for persistent focused repository evidence on large work.
- Added `implementing-change` so implementation and final verification are separate responsibilities.
- Expanded `writing-change-spec` with large-change provenance, stable `REQ-*` / `AC-*` / `TST-*` traceability, frozen decisions, and in-place self-review.
- Expanded `writing-change-plan` with dependency graphs, optional Gate 0, execution topology, exact write-set ownership, generated/migration/project/lockfile ownership, waves, integration gates, and sequential fallback.
- Added mandatory pre-implementation staleness/overlap preflight inside `implementing-change` instead of creating a separate sanity-check artifact.
- Strengthened `verifying-change` as an independent audit of the declared diff range rather than a continuation of implementation self-report.
- Added explicit context-control and artifact-authority rules to keep large workflows bounded.
- Preserved the compact artifact model by hardening `spec.md` in place instead of producing separate draft/review/freeze documents.
- Added human-friendly Claude aliases for audit and implementation.


## 1.2.0

- Added Claude Code human-friendly aliases: `shape-software-change`, `write-change-spec`, `write-change-plan`, and `verify-software-change`.
- Added the exact Codex display labels to each canonical skill description so Claude can match requests such as `Shape Software Change` and `Verify Software Change` implicitly.
- Preserved the canonical cross-host skill IDs (`shaping-change`, `writing-change-spec`, `writing-change-plan`, `verifying-change`) to avoid breaking Codex compatibility.
- Declared the Claude `commands/` directory explicitly and documented short, namespaced, and natural-language invocation forms.
- Bumped both plugin manifests to version `1.2.0` so Claude Code does not retain the cached `1.1.0` package.

## 1.1.0

- Added Claude Code support with `.claude-plugin/plugin.json`.
- Kept the shared `skills/<name>/SKILL.md` layout for both Claude Code and Codex.
- Replaced runtime-specific cross-skill references inside skill instructions with portable skill names.
- Added Claude Code local testing, personal installation, invocation, reload, and disable instructions.

## 1.0.0

- Packaged the four skills as a Codex plugin with `.codex-plugin/plugin.json`.
- Added `agents/openai.yaml` UI metadata for every skill.
- Replaced the 12-stage workflow with four composable skills.
- Added quick, medium, and escalate routing with risk-first classification.
- Made clarification conditional and retained an autonomous fallback protocol.
- Reduced normal artifacts to a spec, an optional plan, and verification evidence.
- Added lean, strict, and critical reliability profiles.
- Scoped coverage and mutation testing to changed, risk-relevant logic.
- Added pressure scenarios for proportionality and safety.