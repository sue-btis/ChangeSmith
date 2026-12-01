# Changelog

## 1.8.2

- `check-package.mjs` accepts area-prefixed IDs (`BR-S003`, `FR-CU012`: one or two letters, then three digits) in the Rule column of transition tables, in `Varies by`, and in the check that every cited ID is defined. Before, a package whose areas have their own PRD failed every transition and screen row, and its area IDs were never checked.
- An ID is defined by the PRD of the `product` source or by any source whose `owns` includes `functional_requirements`, so each area's PRD defines its own IDs.

## 1.8.1

- `check-package.mjs` reads `Detener si` as the plan's "Stop if", so a pending value `por confirmar: <quién> · antes de <evento>` in a Spanish package reaches its plan the way `to confirm` does in an English one. Before, every event in a Spanish plan failed with `waits for "…", which no "Stop if" of the plan names`.

## 1.8.0

- `quality-attributes.md` now always holds an **Operational baseline**: one row per topic from the server to the domain (`hosting`, `dns`, `tls`, `secrets`, `identity`, `sensitive-data`, `observability`, `backups`, `ci-cd`, `external-services`, `cross-repo`), each decided with its source, not applicable with a reason, or pending. An area adds its own rows. The file is written for every system someone other than its developer runs or uses.
- **Pending values** read `to confirm: <who> · before <M## or event>` in any authority (`por confirmar: … · antes de …` in Spanish packages), and an ADR keeps them in table rows. `writing-build-plan` routes each one to the "Stop if" of its milestone, adding a milestone for an event no slice reaches.
- New **Increment Mode** in `designing-system` for transcendent changes to an approved package: an increment brief in the change folder (`shaping-product` §5a), only the new PRD IDs (`writing-prd` §6), only the touched authorities, contracts appended without reordering and split per area past about 5,000 lines, and a walk of every Operational baseline and Architecture rules row. `writing-build-plan` appends its slices. Areas are the rows of the domain's `## Areas` table (`domain.md`, or `domain/shared.md` with two or more areas).
- "New baseline" adds new area, new external dependency or host, and Operational baseline triggers; a New Baseline Review regenerates sources `derived_from` a running system and flags contracts that were reordered instead of appended.
- A one-way ADR can rest on a constraint the decision owner imposed, quoted verbatim next to its cost to reverse, as well as on evidence. `designing-system` states that the PRD's status line is removed in step 7, and `quality-attributes.md` no longer depends on the undefined "runs unattended".
- Business rules in the PRD start with their family (`relations`, `permissions`, `visibility`, `calculations`, `lifecycle`, `constraints`) and use its shape, so they can be read across areas by family and by role.
- `check-package.mjs` reports a missing Operational baseline or topic, a decided row without source, a not-applicable row without reason, a pending value without owner and milestone or event, one whose milestone was already accepted or is missing from the plan, an event no "Stop if" of the plan names, a pending value in ADR prose, and a deployment view that does not draw every container (`diagramming-architecture` now gives deployment boxes their `data-node`). A pending value is a marker that opens a cell or value, a capitalized label, or an emphasized marker; plain words in a sentence are prose. Milestones match by number (`M1`, `M01`, `M-01`). Existing `schema_version: 3` packages without these must add them.

## 1.7.0

- The Screens table gains `Varies by`: `—` when every listed role sees the same screen, or the `BR-*` rules (permissions, visibility or relations families) that make it differ; a role absent from Roles has no access. `reviewing-system-design` adds a Role Walk to the baseline review (each role through its screens and states until a round finds nothing new), and the executable map adds a case per role only where Varies by cites rules, plus a no-access case per unlisted role. `check-package.mjs` checks the column.
- The domain is organized by area, as each project declares its areas: with one area it stays `domain.md`; with two or more it is `docs/design/domain/`, with `shared.md` (language, actors, an Areas table with each area's code seam, cross-area rules, Kit Requests) and one file per area (its concepts, transitions and screens), so no file accumulates every area. A client's variant configures an existing area unless it brings a new external dependency. `check-package.mjs` reads the folder as one domain.
- `domain.md` holds a transition table per entity with a lifecycle (`From | Action | To | Who | Rule | Screen`, a `States:` line, rules cited by `BR-*` ID), a Screens table (screen, route, roles, pattern) and, with two or more areas with a user interface, a Kit Requests table. A transition absent from the table is forbidden.
- `designing-system` adds "Screens and Kit Pieces": the shared UI kit is code with a catalog titled by need, never a Markdown component list; with two or more areas with a user interface, one pieces pass resolves every area's piece needs together before modules are designed, so a need whose catalog branch exists becomes a variant. Two architecture rules always apply with a kit: wrapped primitives only inside the kit, and tokens instead of arbitrary values.
- Flows split by kind: lifecycles in the transition tables, navigation in the executable map, and cross-container interactions in `sequences.mmd`. The manifest template drops `ux_flows` and `ui_prototype`; HTML mocks only explore an open visual direction, load the kit's tokens and are not an authority.
- `writing-build-plan` adds a kit milestone before any milestone that builds screens (the only write set that includes the kit folder; later missing pieces become kit changes accepted by a named kit owner) and the executable map: one end-to-end spec per screen with pending cases per state, role and navigation, each naming a scenario of one shared seed. Map cases are read-only, in one browser, per touched screen; the whole map runs before a branch merges into the integration branch, adding a phone-width screenshot and an accessibility check per case. Unused-piece and semantic-clone reports run with it and do not block.
- `render-package.mjs` draws a state diagram after each transition table. `check-package.mjs` checks transition and screen tables: declared states, known actors (or `system`), BR-only rule cells, screens with route and roles, and screens named by transitions. Packages without these tables pass as before.

## 1.6.0

- The architecture authority is now `docs/design/architecture/architecture.md`: Containers and Relations tables from `designing-system/references/architecture-template.md`, with a People table and boundary, state and kind enums (`local` for same-host relations). It replaces `architecture.dsl`, which needed Java and the Structurizr CLI to be seen and that no step validated.
- New `diagramming-architecture` skill and `/diagram-architecture` command. It draws the tables as `docs/design/architecture/diagram.html`, an offline SVG page with light and dark themes and one view per C4 zoom level (context and containers always, components and deployment when they apply), or builds the inventory from an existing repository's external dependencies. It includes Azure, cost-estimate and environment-replication guidance, and `scripts/export-diagram.mjs` for SVG and PNG exports.
- The manifest's `architecture` source gains an optional `view` key. `check-package.mjs` checks the tables' enums and references, and that the containers view draws every person, container and relation and nothing else (the other views summarize it); `render-package.mjs` embeds the view after the tables.
- Packages that still declare `architecture.dsl` keep working: `render-package.mjs` renders them as before, and `check-package.mjs` skips the new architecture checks for them.

## 1.5.0

- `designing-system` compares two or three candidate architectures that differ in mechanism before deciding parts, including one that reuses an existing platform when one could cover a large part of the system. The user's choice becomes `ADR-001 — System shape`.
- New "Explain Decisions" section in `designing-system`: before any decision the options are explained in the voice of `explaining-skills:lenguaje`, as a table or, for candidate architectures that differ in mechanism, a book. `writing-prd`, `reviewing-system-design` (the `escalate` exit) and `writing-build-plan` point to it. `designing-system` now requires the `explaining-skills` plugin.
- Drivers name their source (requirement, user constraint or evidence), and a load estimate (volume, rates, storage, monthly cost) comes before the candidates. ADR options name what eliminated them, and each ADR states its reversibility; a one-way decision needs evidence before acceptance.
- `quality-attributes.md` gains Tradeoffs, Threats (STRIDE per trust-boundary crossing), Capacity and cost, Operations and Architecture rules sections, written only when they apply. `writing-build-plan` turns each architecture rule into a test and records plan decisions in the milestone they affect.
- The review checklist covers the new sections; `check-package.mjs` is unchanged, so existing packages still pass.

## 1.4.0

- New `skills/designing-system/scripts/render-package.mjs`: builds `docs/site/<project>-architecture.html`, one offline page that renders every applicable authority from the manifest (Markdown, Mermaid, DBML as tables plus an entity-relationship diagram, Structurizr views through the official CLI when `STRUCTURIZR_CLI` is set). It is a generated view, never an authority, named after the project so it is easy to find. It shows one document at a time with a document tree, section index and previous/next links, hash addresses for every document and definition, IDs linked to their definitions with a preview on hover or focus, a "Cited in" list under each definition, a filter over documents, headings and IDs, light/dark/auto themes that meet WCAG AA (AAA for body text and links), diagrams with zoom, fit to width, drag to pan and full screen, a mobile menu and print styles. `--watch` rebuilds on save; `--install-git-hook` rebuilds and stages it on commits that touch `docs/`.
- New opt-in Claude Code hook that rebuilds the view after an edit under `docs/` (`CHANGESMITH_RENDER_PACKAGE=1`).
- Vendors pinned `mermaid` 12.1.0 and `marked` 18.1.0 (MIT) and the Manrope 5.3.0 latin subset (OFL-1.1) in `vendor/`, so the page needs no network and the plugin still installs no dependencies.
- `designing-system` and `writing-build-plan` rebuild the view at the end. `check-package.mjs` exports `parseManifest` and reads `project` and the review `baseline_id`.

## 1.3.0

- New `discovering-product` skill and `/discover-product` command, between shaping and the PRD. It answers evidence questions by auditing, researching primary sources, mapping options with distinct mechanisms, ideating with the user, probing with measured spikes, and running a fresh-context challenge. It explains the options with `explaining-skills` so the user decides, and records findings in `docs/discovery/findings.md` as evidence, not authority.
- `shaping-product` separates stakeholder decisions from evidence questions (`DQ-###`), selects a discovery depth (`none`, `light`, `deep`), and adds the brief status `Needs discovery`.
- `writing-prd` reads the findings; `designing-system` takes ADR options and evidence from them, and turns a technical decision made in discovery into the ADR's `Accepted by` line.
- Requires the `explaining-skills` plugin for discovery at `light` or `deep` depth.

## 1.2.0

- After approval, authorities change only through compact-change folders. A material change opens a new baseline whose review covers the change's impact plus global contradictions, not the whole package. `reviewing-system-design` refuses to reopen an approved package otherwise.
- Removed stored status from the brief, PRD, and plan. `designing-system` removes the brief and PRD `Status:` lines when it writes the manifest. Milestone status is the fixed `verification.md` header of compact-change 2.2.
- Removed package semver, `design_package_version`, the PRD `Version:` line, and "changes since" sections. The package version is the review baseline (`RV-n`). Consumer contracts keep their own semver. Changes since approval are derived from git.
- PRD §15 becomes "Product Decisions", the single decision register (status, who, date, verbatim quote, authorities affected). ADRs start `Proposed` and need an `Accepted by` line with a quote.
- New `scripts/check-package.mjs` inside `reviewing-system-design`. It has no dependencies and runs only on `schema_version: 3` manifests. It checks manifest keys, paths, and status; leftover `Status:` lines; ADR status and acceptance; cited IDs; MVP FR coverage; and English ledger enums. Reviews run it, the manifest's `checks:`, and the official validators first.
- Manifest template moves to `schema_version: 3`. It drops the reconciliation counter, which now lives only in `review.md`, and adds `quality_attributes`, `change_folders`, and the optional `checks`, `cross_repo_dependencies`, `nature`, and `superseded_documents`.
- Defined the exit from `escalate`: the user chooses (default: build unaffected milestones), recorded in PRD §15. Every open BLOCKER/MAJOR records the requirement IDs it affects, and `writing-build-plan` §3 (the single routing rule) copies it into the "Stop if" of every milestone covering them. `ACCEPTED` on BLOCKER/MAJOR requires the owner's quote. A broad redesign is a compact-change `escalate`, not a new baseline.
- `review.md` keeps only the current baseline, carrying over findings still open, accepted, or blocked; resolved ones live in git.
- ADRs are named `ADR-###-<slug>.md`; ADRs that other authorities cite must be accepted before `ready_for_review`.
- New conditional artifact `quality-attributes.md` (NFR ID, design response, evidence). Human tasks are written as `human task:` rows and become milestone "Stop if" items at planning.
- Retroactive packages: optional manifest fields, a shaping section, and a brief drift table (`DR-###`). Drifts become milestone "Stop if" items at planning or PRD decisions, never review findings.
- The verifier does not check `superseded_documents` paths, because a milestone may delete those documents; AC/TST IDs are not checked because compact-change keeps them local to each change folder.
- IDs use three digits everywhere (`CON-001`, `G-001`); the PRD MVP section cites FR IDs; skill descriptions state when to use them.

## 1.1.0

- Split design review from design reconciliation to eliminate self-modifying review loops.
- Added `reconciling-system-design` skill and `/reconcile-system-design` command.
- Added baseline vs follow-up review modes with impact-cone verification.
- Added stable finding IDs, severity (`BLOCKER`, `MAJOR`, `MINOR`, `NOTE`), status, origin, and contradiction classification.
- Added objective approval threshold: zero unresolved BLOCKER/MAJOR findings and no blocking semantic contradiction/stakeholder decision.
- Added explicit review states: `needs_reconciliation` and `ready_for_verification`.
- Added maximum 3 automatic reconciliation cycles and escalation on repeated blocker/major count growth.
- Prevented new MINOR/NOTE discovery during follow-up verification.
- Clarified that editorial/representation differences are not automatically canonical contradictions.
- Added review ledger and reconciliation checklists plus pressure scenarios for convergence behavior.

## 1.0.0

- Initial greenfield workflow with five composable skills.
- Added focused PRD authority separated from technical architecture and contracts.
- Added canonical design manifest and artifact applicability rules.
- Added Structurizr DSL, ADR, DBML, OpenAPI, AsyncAPI, Mermaid, and optional HTML prototype guidance.
- Added cross-artifact consistency review and explicit design readiness states.
- Added vertical build planning with requirement/acceptance/test traceability.
- Added integration contract with `compact-change-skills` 2.1+ for slice-by-slice implementation and independent verification.
