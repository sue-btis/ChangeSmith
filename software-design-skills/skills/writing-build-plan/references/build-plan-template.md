# Build Plan Template

````markdown
# <Product> Build Plan

Baseline: RV-<n>
Change folders: <manifest change_folders, e.g. docs/changes/>; milestone folders are named YYYY-MM-DD-Mxx-<slug>

Milestone status (no status is stored in this plan):

```bash
grep -iH -m4 -E '^(Verdict|Acceptance|Verified by|Open limitations):' docs/changes/*-[Mm][0-9]*-*/verification.md
```

## Strategy
<short explanation of vertical slicing and highest-risk assumptions>

## Architecture Proof Slice
Milestone: M01, or the first milestone after the kit milestone
Why this is the smallest useful end-to-end proof:
- <reason>

## Kit Milestone
<only when two or more areas have a user interface>
Milestone: M0x, before any milestone that builds screens
Owns: <kit folder>; after it, only kit changes write there
Owner: <who accepts kit changes>
Pieces: <from the domain's Screens and Kit Requests tables, each with its catalog branch>
Screen patterns: <from the Screens table's Pattern column>
Lint rules: <the kit rows of quality-attributes.md Architecture rules>
Before merging: unused kit pieces; semantic clone suspects

## Executable Map
<only when the product has a user interface>
| Screen | Spec | Seed scenarios | First milestone |
|---|---|---|---|
| <Screens row> | `e2e/screens/<screen>.spec.ts` | <scenario>, <scenario> | M0x |

Runs: per milestone, the specs of the screens it touches, on desktop; before merging into the integration branch, the whole map with a phone-width screenshot and an accessibility check per case, in the runner's HTML report.

## Dependency Graph
```mermaid
graph LR
  M01 --> M02
  M01 --> M03
```

## Milestone M01 — <observable behavior>

Goal:
<user/system-visible outcome>

Requirements:
- FR-001
- NFR-001
- BR-001

Canonical authorities:
- `docs/design/domain.md`
- `docs/design/architecture/architecture.md`
- `docs/design/api/openapi.yaml`
- `docs/design/data/schema.dbml`

Prerequisites:
- <none or prior milestone>

Expected create/edit areas:
- <bounded area; label proposed paths as proposed>

Acceptance:
- AC-001 — <pass/fail observable condition>

Tests:
- TST-001 — <focused automated or deterministic check>

Quality gates:
- <build/type/lint/integration/security/performance as applicable>

Completion evidence:
- <diff/check/output>

Stop if:
- implementation requires changing a frozen product behavior;
- canonical authorities contradict each other;
- an unapproved architecture decision is required;
- required scope expands beyond this milestone;
- open review finding F-### is still open (only when routed here at approval);
- <who> has not confirmed <human task> (only when this milestone needs one);
- <who> has not confirmed <pending value> (only when a pending value names this milestone or the event it reaches);
- <retroactive drift this milestone fixes> (only in a retroactive package).

## Milestone M02 — <name>
<repeat>

## Requirement Coverage Matrix
| Requirement | Milestone(s) | Acceptance | Tests |
|---|---|---|---|
| FR-001 | M01 | AC-001 | TST-001 |

## Deferred Scope
- <explicitly not part of this build plan>
````
