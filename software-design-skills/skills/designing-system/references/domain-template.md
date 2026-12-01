# Domain Model Template

```markdown
# Domain Model — <Product>

## Ubiquitous Language
| Term | Definition | Related Requirements |
|---|---|---|
| | | |

## Actors / Roles
- <actor>: <authority/responsibility>

## Core Concepts
### <Concept>
- Meaning:
- Identity:
- Lifecycle:
- Invariants:

## Relationships and Ownership
<concise textual or Mermaid representation>

## State Transitions
<only where lifecycle matters; one subsection per entity>

### <Entity>
States: <State A>, <State B>, <State C>

| From | Action | To | Who | Rule | Screen |
|---|---|---|---|---|---|
| — | <create> | <State A> | <actor> | BR-001 | <screen> |
| <State A> | <action> | <State B> | <actor>, <actor> | BR-002, BR-003 | <screen> |
| <State B> | <scheduled job> | <State C> | system | — | — |

## Screens
<only when the product has a user interface>

| Screen | Route | Roles | Pattern |
|---|---|---|---|
| <screen> | </path> | <actor>, <actor> | <list / detail / form / dashboard / …> |

## Kit Requests
<only when two or more modules have a user interface>

| Need | Catalog branch | Screens | Resolution |
|---|---|---|---|
| <pick a month> | <Pick date/Calendar> | <screen>, <screen> | <variant of Calendar / new piece: why no piece adapts> |

## Domain Boundaries / Modules
- <boundary>: <owns what>

## Cross-Boundary Rules
- <rule>
```

- From `—` creates the entity. Who is an actor from Actors / Roles, or `system`. Rule cites `BR-*` IDs or `—`. Screen names a row of the Screens table, or `—` when no screen triggers the transition.
- Keep the column headers as written: `check-package.mjs` and `render-package.mjs` find the tables by them.
