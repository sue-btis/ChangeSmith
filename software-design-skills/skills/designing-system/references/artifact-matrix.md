# Canonical Artifact Matrix

| Concern | Preferred Authority | Create When | Do Not Duplicate In |
|---|---|---|---|
| Product intent/behavior | `docs/product/prd.md` | Always | architecture/ADR/contracts |
| Domain language/invariants | `docs/design/domain.md`, or `docs/design/domain/` (`shared.md` and one file per area) with two or more areas | Always | DBML as prose |
| Architecture structure | `architecture.md` | Standard/complex or useful compact | PRD |
| Architecture view | `diagram.html` (a view, not an authority) | With `architecture.md` | nowhere: it only draws `architecture.md` |
| Technical rationale | ADR | Consequential decision | PRD/contracts |
| Operational baseline, NFR design response, tradeoffs, threats, capacity, operations, architecture rules | `quality-attributes.md` | Someone other than its developer runs or uses the system | PRD (targets stay in the PRD) |
| Persistent schema | `schema.dbml` | Structured persistence exists | PRD/domain prose |
| HTTP contract | `openapi.yaml` | HTTP API exists | PRD/ADR |
| Async/event contract | `asyncapi.yaml` | Async/event boundary exists | PRD/ADR |
| Lifecycles and who may move them | the domain's State Transitions tables | An entity has a lifecycle | Mermaid by hand (the view draws it) |
| Screens and their roles | the domain's Screens tables | The product has a user interface | a component list, a screen mock |
| Shared UI pieces and tokens | the kit in code, with its catalog titled by need | The product has a user interface | any Markdown component list |
| Cross-container interaction | `sequences.mmd` (`sequenceDiagram`) | An interaction crosses containers and is not obvious | screen navigation, lifecycles |
| Visual direction | throwaway HTML mocks that load the kit's tokens (not an authority) | The visual direction is open | the manifest |
| Build sequence | `docs/build/plan.md` | After design review | PRD/architecture |

## Format Rules

- Prefer standard schemas/contracts over prose when the standard can own the detail.
- Keep prose for semantics, rationale, invariants, and constraints.
- Never create an artifact solely because the template lists it.
- Generated diagrams may be derived from canonical text; generated output is not the source of truth unless explicitly declared.
- In a retroactive package an authority may be code (for example controllers or SQL scripts). Declare it in the manifest with its path, and mark any generated snapshot as non-authoritative.
- Consumer-facing contracts (OpenAPI `info.version`, AsyncAPI, a registry schema) keep their own semver, bumped by the change folder that alters them. No other artifact carries a version.
