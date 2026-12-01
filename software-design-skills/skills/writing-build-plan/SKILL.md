---
name: writing-build-plan
description: Write Build Plan. Use once the design package is approved. Convert it into an executable sequence of small vertical slices that each deliver observable behavior, map product requirements to canonical contracts and tests, minimize cross-slice dependencies, prove architecture early, and can be handed one at a time to compact-change-skills for controlled implementation and independent verification.
---

# Write the Build Plan

Read `references/build-plan-template.md`.

## Preconditions

Require:

- `docs/spec/manifest.yaml` status `approved`;
- design review verdict `Approved for build planning`;
- no blocking product/architecture decision;
- applicable canonical contract paths known.

Do not redesign the architecture while planning. If planning exposes a new material contradiction, open a new baseline (manifest back to `ready_for_review`) rather than silently reopening the previous verification loop.

## 1. Plan Vertical Slices

Prefer slices that deliver a thin end-to-end behavior across required layers rather than horizontal infrastructure batches.

Good:

```text
M01: user can create and retrieve one valid document end-to-end
M02: user can upload a second version and see history
```

Avoid when possible:

```text
M01: create all database tables
M02: create all repositories
M03: create all controllers
```

A foundation slice is allowed only for prerequisites that cannot be proven through a vertical behavior.

## 2. First Architectural Milestone

Choose the smallest slice that proves the core architecture works end to end, including the highest-risk assumption that can be tested early.

Do not front-load every abstraction or future capability.

### Kit milestone

When two or more areas have a user interface, a kit milestone comes before every milestone that builds screens, the architecture proof slice included, which then becomes the first milestone after the kit. The kit milestone holds the tokens, every piece that the domain's Screens and Kit Requests tables share, each with its story titled by need, the screen patterns of the Screens table's Pattern column, and the lint rules from `quality-attributes.md` "Architecture rules". It is the only milestone whose write set includes the kit folder. A milestone that finds a missing piece stops and requests it from the kit; it never builds a copy in its own folder. The request is served by a kit change: a compact-change whose only write set is the kit folder, which any session may run, accepted by the kit owner the plan names. The stopped milestone resumes once the kit change is accepted.

The milestone does not exist in a product with one area or none with a user interface; those still get the token and lint rules in their first milestone.

## 3. Slice Contract

Every slice must define:

- goal/observable outcome;
- `FR-*`/`NFR-*`/`BR-*`/`CON-*` coverage;
- acceptance IDs `AC-*`;
- test obligations `TST-*`;
- canonical artifacts it consumes;
- expected create/edit areas (without inventing nonexistent paths as facts);
- prerequisites;
- implementation stop conditions;
- completion evidence.

### Stop-if routing

Before the plan exists, three kinds of open item are recorded against the requirement IDs a milestone declares (FR/NFR/BR/CON) instead of milestones:

- open review findings, in the ledger field `Routed to`, when the package was approved with them open;
- human tasks, in `quality-attributes.md` as `human task: <who> confirms <task>`;
- in a retroactive package, code-to-design drifts, in the brief's drift list.

While planning, copy each one into the "Stop if" of every milestone that covers its requirement IDs, as "stop while F-### is open", "stop until <who> confirms <task>", or "fixes drift <id>".

A fourth kind names its own milestone: pending values (`to confirm: <who> · before <M## or event>`, `designing-system` step 6) in any authority. Copy each into the "Stop if" of the milestone it names, as "stop until <who> confirms <value>". When it names an event instead, such as real data or production, write the event's words into the "Stop if" of the milestone that reaches that event, adding that milestone when no slice reaches it yet. A milestone with an open pending value in its "Stop if" is not accepted.

This section is the single source of the routing rule; other skills point here.

Every MVP FR from PRD §12 appears in at least one slice. The package verifier checks it.

### Architecture rules

Each row of the "Architecture rules" section of `quality-attributes.md` becomes a `TST-*` in the milestone that first creates the boundary or budget it guards: a test that fails when the rule is broken, such as an import check between modules or a size or latency budget. The plan cites the rule; the rule's text stays in `quality-attributes.md`.

### Executable map

Each row of the domain's Screens tables becomes one end-to-end spec in the plan, before any screen is built. It contains pending cases (`test.fixme` in Playwright, or the runner's equivalent):

- one per state the screen shows (empty, loaded, error, and each lifecycle state from the transition tables that changes it);
- one per listed role when its Varies by cites rules, otherwise one for any listed role; what a role must not do comes from the Who column of the transition tables;
- one per role not listed in Roles, proving it has no access;
- one per navigation from the screen to another.

The map has one seed, a data set the API can load, made of named scenarios such as `cycle-open`; each case names the scenario it relies on. The first milestone (the kit milestone when there is one) writes every spec with its pending cases and the seed; each later milestone makes its screens' cases pass against the real app with that seed, so the mock is the app and nothing is translated afterwards. Designed versus built is read from pending versus passing; it is never stored.

Map cases are read-only, share one seed for the whole run, and run in one browser. A milestone runs the specs of the screens it touches, on desktop. Before a work branch merges into the integration branch, the whole map runs, and each case adds a phone-width screenshot and an automated accessibility check (such as axe); a failure stops the merge. The merge is a step every branch already takes, so this run cannot be skipped by forgetting to schedule it. The few journeys that change data end to end stay separate, with their own data and every supported browser.

Every Screens row has a spec, and every spec names its screen's route. The milestone that first creates a screen lists its spec in Tests. Run the map with a screenshot per case and the runner's HTML report; that report is the page where the user reviews each screen in each state and role, so nobody writes it by hand.

### Transition tables

Each row of the domain's transition tables becomes a `TST-*` in the milestone that first implements it: the actor in Who performs the action and the entity reaches To. Each entity also gets one `TST-*` proving that a transition absent from its table is rejected, for an actor not in Who and for a state not in From.

### Checks before merging

With two or more areas that have a user interface, two checks run with the whole map before a merge rather than per milestone: a report of kit pieces that no screen uses, and a semantic clone detector over the components as a list of suspects for the kit owner. They inform; they do not block.

### Open decisions

A decision the plan needs from the user (an order, a cut, an exit when a milestone's evidence is not conclusive) is explained as `designing-system` "Explain Decisions" describes before asking, and recorded with the user's quote in the milestone it affects. A decision that changes product behavior is not a plan decision: it opens a new baseline.

## 4. Dependencies

Make dependencies explicit. Prefer a sequence that keeps each slice independently verifiable and reduces long-lived partial architecture.

## 5. Execution Handoff

The plan is designed for one-slice-at-a-time execution:

```text
select M01
 -> compact-change-skills:implementing-change
 -> compact-change-skills:verifying-change
 -> select M02
```

Implementation agents receive only:

- selected slice;
- `manifest.yaml`;
- canonical authorities relevant to that slice;
- current repository evidence.

Do not pass the entire design conversation.

## 6. Status

The plan stores no status, neither for itself nor per milestone.

- **Milestone status** is the fixed header of the milestone's `verification.md` in its change folder (manifest `change_folders`). A milestone is done when its header reads `Verdict: Pass` and `Acceptance: Accepted`. This is informational only: an approval given in chat may still show `Pending`, so nothing automatic depends on it. The plan template carries the command that lists them.
- **Changes since approval** come from git: find the approval commit with `git log -1 --format=%H -S'status: approved' -- docs/spec/manifest.yaml`, then list later changes with `git log --oneline <sha>.. -- docs/product docs/design`. Without version control, record that later changes cannot be verified.

## 7. Output

Write `docs/build/plan.md`. It names the baseline it plans (`RV-n`), never a version of another artifact.

After an increment (`designing-system` Increment Mode), append its slices after the existing milestones and keep their numbers; route the increment's new pending values as §3 describes.

Then rebuild the package view with `node <designing-system skill directory>/scripts/render-package.mjs <repository root>`, so `docs/site/<project>-architecture.html` includes the plan.
