# Domain Model Template

An area is a part of the product with its own concepts and, when it has a user interface, its own screens. A client's variant configures an existing area; it is a new area only when it brings a new external dependency.

With one area, the domain is one file, `docs/design/domain.md`, holding both templates below. With two or more areas, it is a folder, `docs/design/domain/`, with `shared.md` and one `<area>.md` per area; the manifest's `domain` source points to the folder.

## `shared.md` (or the top of `domain.md`)

```markdown
# Domain Model — <Product>

## Ubiquitous Language
| Term | Definition | Related Requirements |
|---|---|---|
| | | |

## Actors / Roles
- <actor>: <authority/responsibility>

## Areas
| Area | Owns | Code seam |
|---|---|---|
| <area> | <concepts and screens it owns> | <folder or package where its code lives> |

## Relationships and Ownership
<concise textual or Mermaid representation of what crosses areas>

## Cross-Area Rules
- <rule>

## Kit Requests
<only when two or more areas have a user interface>

| Need | Catalog branch | Screens | Resolution |
|---|---|---|---|
| <pick a month> | <Pick date/Calendar> | <screen>, <screen> | <variant of Calendar / new piece: why no piece adapts> |
```

## `<area>.md` (or the rest of `domain.md`)

```markdown
# <Area>

## Core Concepts
### <Concept>
- Meaning:
- Identity:
- Lifecycle:
- Invariants:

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
<only when the area has a user interface>

| Screen | Route | Roles | Varies by | Pattern |
|---|---|---|---|---|
| <screen> | </path> | <actor>, <actor> | — or BR-004, BR-005 | <list / detail / form / dashboard / …> |
```

- Roles lists who may open the screen; a role not listed has no access. Varies by is `—` when every listed role sees the same screen, or the `BR-*` rules of the permissions, visibility or relations families that make it differ by role.
- From `—` creates the entity. Who is an actor from Actors / Roles, or `system`. Rule cites `BR-*` IDs or `—`. Screen names a row of a Screens table in any area, or `—` when no screen triggers the transition.
- Keep the section and column headers as written: `check-package.mjs` and `render-package.mjs` find the tables by them.
- Concepts and rules shared by several areas live once in `shared.md`; an area file cites them, never repeats them.
