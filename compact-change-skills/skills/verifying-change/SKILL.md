---
name: verifying-change
description: Verify Software Change. Independently assess a quick, medium, or large implementation against its approved spec by inspecting the declared diff range and actual changed files, rerunning feasible required checks, evaluating acceptance and ownership, reviewing contracts and risk boundaries, and recording a technical verdict, typed findings, and the user's acceptance in a fixed header. Also runs follow-up passes after a fix.
---

# Independently Verify a Software Change

Verification must be capable of disagreeing with the implementation report.

Read `references/reliability-profiles.md` and `references/verification-template.md`.

## 1. Who Verifies

By default, verification runs in a different session or agent from the implementation. Record which one in `Verified by:`.

Self-verification is allowed:

- by default, only for `quick` + `lean` changes;
- for any other change, only when the user asks for it in this session.

Label it `Self-verification (<reason or "requested by <user>, <date>">)` and list the checks you reran.

Verify at `medium` effort. Use `high` for a `critical` profile or a `large` change with frozen contracts. Record the effort used in `Verified by:`. More effort elsewhere tends to produce findings about improvements nobody asked for.

## 2. Establish the Baseline

Record:

- repository root;
- declared implementation base commit;
- current head/working tree;
- exact diff range;
- pre-existing/unrelated changes;
- governing `spec.md`, or the selected approved greenfield build slice plus its canonical `manifest.yaml`;
- `plan.md`/`build-plan.md` and `execution.md` when applicable.

For uncommitted work, the diff is `git diff <base>` plus the files from `git ls-files --others --exclude-standard`. Without version control, use the files and pre-change state recorded at preflight.

Do not use an ambiguous "current diff" when unrelated work may exist.

In review-only mode, do not modify production code unless the user explicitly requests fixes.

## 3. Inspect the Actual Diff

Inspect changed files directly, including:

- generated outputs;
- migrations;
- project/config files;
- lockfiles;
- integration wiring.

Check:

- scope compliance;
- ownership/write-set compliance;
- missing required changes;
- extra/unrequested changes;
- deleted, skipped, disabled, or weakened tests or assertions: each one needs a decision recorded in the spec, otherwise it is a *defect*;
- frozen contract fidelity;
- architecture and boundary consistency;
- security/tenant/permission/compatibility behavior;
- migration/rollback behavior where required;
- synchronization between implementation and applicable canonical product/architecture/API/data/UX artifacts;
- the spec's "Other Repositories" integrations. When the spec assigns the integration check to this verification and it cannot run, the verdict is `Blocked`. When the spec assigns it elsewhere, record a *decision* finding naming where it will be verified.

When the repository has a shared UI kit (a component catalog titled by need, such as Storybook or a component registry), compare every component the diff adds against the kit:

- a new component outside the kit whose job a kit piece or a variant of one already does is a *defect*, unless the spec records why no piece adapts;
- a component the diff adds to the kit folder from a change that does not own it is an ownership *defect*;
- when the repository declares a clone detector, run it on the changed files only; a hit above its threshold is a *defect* unless the spec records the decision.

Do not accept an implementation-agent summary as proof. Report canonical-artifact gaps as findings; the verifier never edits canonical design artifacts or the manifest.

## 4. Re-run Feasible Evidence

Run focused checks and required broader checks.

Select applicable evidence:

- unit/component tests;
- integration/contract tests;
- end-to-end smoke tests;
- deterministic QA mapped to acceptance;
- lint/format/typecheck/build;
- schema/migration validation;
- changed-line/branch coverage;
- targeted mutation testing, by tool or by the manual protocol in `reliability-profiles.md`;
- property/fuzz/concurrency/performance/security checks when risk requires them.

Record unavailable prerequisites. Do not install tooling or alter lockfiles without authority.

## 5. Requirement Traceability

When the spec has IDs, evaluate every applicable:

- `REQ-*` or `R-*`;
- `AC-*`;
- `TST-*`.

A requirement passes only when implementation evidence and required validation both support it.

## 6. Reliability Profiles

Apply the selected profile from the spec. Preserve stricter repository gates.

Coverage and mutation numbers are reference targets unless the repository already has the tool; they support judgment and never replace behavioral evidence.

## 7. Findings

Give every finding an ID (`F-1`, `F-2`, …) and exactly one type:

- **defect**: behavior, contract, or a required check is wrong. Someone fixes it.
- **decision**: something only the user can settle, such as an unapproved visual composition, an unrequested-but-reasonable deviation, or a coverage gap the user may accept.
- **contract gap**: the change reached a case the canonical design does not decide, such as a state, role, or screen missing from the domain's transition or Screens tables. It is not settled in code or only in chat: the owning design artifact is updated through its own change, and the finding closes when that update lands. Without canonical design artifacts, record it as a *decision*.
- **pre-existing**: a defect already present at the declared base, outside what the change touched. Record it with its evidence; it does not block `Pass` and is not charged to the change.

Name the bug class in each finding (for example, missing tenant filter or unhandled empty input), so a follow-up pass checks the class and not only the line.

Report only findings that affect correctness, requirements, contracts, or required evidence. Style preferences are not findings.

A finding cites the file and line, or the command output, that shows it. Without that evidence it is not a finding. Zero findings is a valid result; do not raise one to justify the pass.

## 8. Verdict

Use exactly one:

- `Pass`: no open *defect* or *contract gap* (open *pre-existing* findings do not count), required checks pass, ownership is compliant, integration within this repository is complete, no unexplained out-of-scope diff remains, canonical artifacts are synchronized or superseded by an approved decision, and no required evidence depends only on implementation self-report.
- `Fail`: at least one open defect.
- `Blocked`: verification could not be completed (missing environment, data, tool, or access), a pending decision changes the required behavior, an open *contract gap* awaits its design update, or the round cap was reached (`reconsider approach`, §10).

Any other open decision does not change the verdict; it keeps `Acceptance: Pending`.

## 9. Acceptance

The acceptance records what the user accepted, separately from the verdict.

- Write `Accepted — <who>, <date>, «<verbatim quote>»` only from the user's own message in this session.
- Otherwise write `Pending`, listing what awaits the user.
- Acceptance applies only to a `Pass`.

When the user accepts after the verification pass, the session that receives the message updates `Acceptance:`, the limitations table, and `Open limitations:` in place; no new pass is needed.

Each accepted limitation goes in the limitations table, with its finding ID, who accepted it, the date, and its follow-up (`none` or the new change folder that will address it). `Open limitations:` lists the accepted limitations whose follow-up is not yet done.

## 10. Follow-up Passes

After a correction round, run a follow-up pass in the same `verification.md`:

1. inspect the open findings, their bug classes, and only the diff since the previous pass;
2. rerun every required check in full;
3. rewrite the header with the current verdict, acceptance, and limitations;
4. reduce each earlier pass to one line in the pass history.

Do not raise new findings on code the round did not touch, unless it shares the bug class of an open finding.

A change gets at most three correction rounds. When the follow-up pass after Round 3 still has an open *defect*, record `Blocked` with the reason `reconsider approach` instead of `Fail`; no Round 4 opens, and the change returns to `writing-change-spec` or `shaping-change`.

## 11. Closed

A change is closed when all hold:

- the verdict is `Pass`;
- every *defect* is fixed, every *decision* is accepted, and every *contract gap* is closed by its design update; *pre-existing* findings stay recorded and need no action;
- `Acceptance:` is `Accepted`.

Committing is the user's decision and happens outside this workflow.

Save `<change-folder>/verification.md` with the fixed header from `references/verification-template.md` on its first lines.
