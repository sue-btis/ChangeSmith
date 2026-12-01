import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { checkPackage } from "./check-package.mjs";

const MANIFEST = `schema_version: 3
project: demo
status: approved

review:
  baseline_id: RV-001
  ledger: docs/design/review.md

authoritative_sources:
  product:
    path: docs/product/prd.md
    owns: [purpose]
  domain:
    path: docs/design/domain.md
    owns: [ubiquitous_language]
  architecture_decisions:
    path: docs/design/architecture/adr/
    owns: [technical_decision_rationale]
  quality_attributes:
    path: docs/design/architecture/quality-attributes.md
    owns: [operations]
  http_api:
    path: docs/design/api/openapi.yaml
    owns: [http_contract]

not_applicable:
  - http_api

change_folders: docs/changes/
`;

const TOPICS = [
  "hosting", "dns", "tls", "secrets", "identity", "sensitive-data", "observability", "backups", "ci-cd",
  "external-services", "cross-repo",
];

function operationalBaseline(rows = {}) {
  const lines = TOPICS.map((topic) => rows[topic] ?? `| \`${topic}\` | decided | ADR-001 |`);
  return `# Quality attributes\n\n## Operational baseline\n| Topic | Decision | Source |\n|---|---|---|\n${lines.join("\n")}\n`;
}

const VALID = {
  "docs/spec/manifest.yaml": MANIFEST,
  "docs/product/prd.md": "# PRD\n\n### FR-001\nA.\n### FR-002\nB.\n\n## 12. MVP Scope\n- FR-001, FR-002 — core\n\n## 13. Success\n",
  "docs/design/domain.md": "# Domain\nCovers FR-001 per ADR-001.\n",
  "docs/design/architecture/adr/ADR-001-store.md":
    "# ADR-001\n\nStatus: Accepted\nAccepted by: Alex, 2026-10-19, «va»\n",
  "docs/design/review.md": "## Findings\n- Severity: `MAJOR`\n- Status: `RESOLVED`\n",
  "docs/design/architecture/quality-attributes.md": operationalBaseline(),
  "docs/build/plan.md": "# Plan\n\nBaseline: RV-001\n\n## Milestone M01\n- FR-001\n- FR-002\n",
};

function makePackage(overrides = {}) {
  const root = mkdtempSync(join(tmpdir(), "check-package-"));
  for (const [path, content] of Object.entries({ ...VALID, ...overrides })) {
    if (content === null) continue;
    const file = join(root, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
  return root;
}

function errorsFor(overrides) {
  const root = makePackage(overrides);
  try {
    return checkPackage(root).errors.join("\n");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("a valid package passes", () => {
  assert.equal(errorsFor({}), "");
});

test("an older schema is skipped", () => {
  const root = makePackage({ "docs/spec/manifest.yaml": "schema_version: 2\nstatus: approved\n" });
  try {
    assert.deepEqual(checkPackage(root), { skipped: true, schema: "2", errors: [] });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a missing applicable path is reported, a not-applicable one is not", () => {
  const errors = errorsFor({ "docs/design/domain.md": null });
  assert.match(errors, /\[paths\] domain/);
  assert.doesNotMatch(errors, /http_api/);
});

test("keys outside the template and invalid statuses are reported", () => {
  const errors = errorsFor({
    "docs/spec/manifest.yaml": MANIFEST.replace("status: approved", "status: listo") + "resolved:\n  - D-1\n",
  });
  assert.match(errors, /\[manifest-keys\] key outside the template: resolved/);
  assert.match(errors, /\[manifest-status\] invalid status: listo/);
});

test("a Status line left in the PRD is reported", () => {
  assert.match(errorsFor({ "docs/product/prd.md": "Status: Ready\n" + VALID["docs/product/prd.md"] }),
    /\[status-lines\] docs\/product\/prd.md/);
});

test("an Accepted ADR without a quoted Accepted by line is reported", () => {
  assert.match(errorsFor({ "docs/design/architecture/adr/ADR-001-store.md": "Status: Accepted\n" }),
    /ADR-001: Accepted without/);
});

test("an authority relying on a Proposed ADR is reported", () => {
  assert.match(errorsFor({ "docs/design/architecture/adr/ADR-001-store.md": "Status: Proposed\n" }),
    /relies on ADR-001, which is still Proposed/);
});

test("cited IDs must exist in their owner", () => {
  const errors = errorsFor({ "docs/design/domain.md": "Covers FR-009 and ADR-007.\n" });
  assert.match(errors, /cites FR-009, which the PRD does not define/);
  assert.match(errors, /cites ADR-007, which has no ADR file/);
});

test("an MVP FR missing from the plan and change specs is reported", () => {
  const errors = errorsFor({ "docs/build/plan.md": "# Plan\n- FR-001\n" });
  assert.match(errors, /FR-002 is in the MVP but in no milestone/);
});

test("an MVP FR covered by a change spec counts as planned", () => {
  const errors = errorsFor({
    "docs/build/plan.md": "# Plan\n- FR-001\n",
    "docs/changes/2026-10-19-extra/spec.md": "Covers FR-002.\n",
  });
  assert.equal(errors, "");
});

test("an MVP section without FR IDs is reported", () => {
  const prd = "### FR-001\nA.\n\n## 12. MVP Scope\n- core\n";
  assert.match(errorsFor({ "docs/product/prd.md": prd, "docs/build/plan.md": "# Plan\n- FR-001\n" }),
    /MVP section cites no FR IDs/);
});

test("ledger enums must be in English", () => {
  const errors = errorsFor({ "docs/design/review.md": "- Severity: `Bloqueante`\n- Status: `Abierto`\n" });
  assert.match(errors, /severity not in English enum: Bloqueante/);
  assert.match(errors, /status not in English enum: Abierto/);
});

test("a quoted schema version with a BOM and a comment is still read", () => {
  const manifest = "﻿" + MANIFEST.replace("schema_version: 3", 'schema_version: "3" # current');
  const root = makePackage({ "docs/spec/manifest.yaml": manifest });
  try {
    assert.equal(checkPackage(root).skipped, false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("an NFR mention does not count as coverage of the FR with the same number", () => {
  const errors = errorsFor({ "docs/build/plan.md": "# Plan\n- FR-001\n- NFR-002\n" });
  assert.match(errors, /FR-002 is in the MVP but in no milestone/);
});

test("FRs listed under the MVP Out heading are not required in the plan", () => {
  const prd = VALID["docs/product/prd.md"].replace("- FR-001, FR-002 — core", "### In\n- FR-001\n### Out\n- FR-002");
  assert.equal(errorsFor({ "docs/product/prd.md": prd, "docs/build/plan.md": "# Plan\n- FR-001\n" }), "");
});

test("not_applicable accepts the key: and reason forms", () => {
  const withReason = MANIFEST.replace("  - http_api", "  - http_api: no HTTP API");
  const withKey = MANIFEST.replace("  - http_api", "  - key: http_api");
  assert.equal(errorsFor({ "docs/spec/manifest.yaml": withReason }), "");
  assert.equal(errorsFor({ "docs/spec/manifest.yaml": withKey }), "");
});

test("an ADR is identified by its heading when the file name has no ADR id", () => {
  assert.equal(errorsFor({
    "docs/design/architecture/adr/ADR-001-store.md": null,
    "docs/design/architecture/adr/0001-store.md": VALID["docs/design/architecture/adr/ADR-001-store.md"],
  }), "");
});

test("a nested path under an authority does not replace the authority path", () => {
  const manifest = MANIFEST.replace(
    "    path: docs/design/domain.md\n",
    "    path: docs/design/domain.md\n    snapshot:\n      path: docs/missing.json\n",
  );
  assert.equal(errorsFor({ "docs/spec/manifest.yaml": manifest }), "");
});

test("read_first paths must exist", () => {
  const manifest = MANIFEST.replace("authoritative_sources:", "read_first:\n  - docs/nope.md\n\nauthoritative_sources:");
  assert.match(errorsFor({ "docs/spec/manifest.yaml": manifest }), /read_first: docs\/nope.md/);
});

test("PRD §15 statuses must be Open or Decided", () => {
  const prd = VALID["docs/product/prd.md"] + "\n## 15. Product Decisions\n| ID | Question | Status |\n|---|---|---|\n| PD-001 | ¿x? | Abierta |\n";
  assert.match(errorsFor({ "docs/product/prd.md": prd }), /PD-001 status not Open\/Decided: Abierta/);
});

test("change specs are found through change_folders and ADRs cite real PRD ids", () => {
  const manifest = MANIFEST.replace("change_folders: docs/changes/", "change_folders: docs/build/");
  const errors = errorsFor({
    "docs/spec/manifest.yaml": manifest,
    "docs/build/plan.md": "# Plan\n- FR-001\n",
    "docs/build/m02/spec.md": "Covers FR-002.\n",
    "docs/design/architecture/adr/ADR-001-store.md":
      "# ADR-001\n\nStatus: Accepted\nAccepted by: Alex, 2026-10-19, «va»\nRelated: FR-404\n",
  });
  assert.doesNotMatch(errors, /FR-002 is in the MVP/);
  assert.match(errors, /ADR-001-store.md cites FR-404/);
});

const WITH_ARCHITECTURE = MANIFEST.replace("  architecture_decisions:", `  architecture:
    path: docs/design/architecture/architecture.md
    view: docs/design/architecture/diagram.html
    owns: [system_structure]
  architecture_decisions:`);

const ARCHITECTURE = `# Architecture

## People
| ID | Name | Role |
|---|---|---|
| user | User | Signs in |

## Containers
| ID | Name | Responsibility | Technology | Zone | Boundary | State |
|---|---|---|---|---|---|---|
| web | Web app | UI | React | public internet | inside | to_create |
| api | API | Rules | .NET | private network | inside | to_create |
| idp | Identity | Sign-in | Entra ID | third party | outside | exists |

## Relations
| From | To | Purpose | Protocol | Kind |
|---|---|---|---|---|
| user | web | Uses | HTTPS | public |
| web | api | Calls | HTTPS/JSON | public |
| api | idp | Validates tokens | OIDC | dependency |
`;

const DIAGRAM = `<svg viewBox="0 0 10 10">
<rect data-node="user"/><rect data-node="web"/><rect data-node="api"/><rect data-node="idp"/>
<line data-edge="user>web"/><line data-edge="web>api"/><polyline data-edge="api&gt;idp"/>
</svg>`;

function architectureErrors(overrides) {
  return errorsFor({
    "docs/spec/manifest.yaml": WITH_ARCHITECTURE,
    "docs/design/architecture/architecture.md": ARCHITECTURE,
    "docs/design/architecture/diagram.html": DIAGRAM,
    ...overrides,
  });
}

test("a diagram that draws exactly the architecture tables passes", () => {
  assert.equal(architectureErrors({}), "");
});

test("a container or relation missing from the diagram is reported", () => {
  const errors = architectureErrors({
    "docs/design/architecture/diagram.html": DIAGRAM.replace('<rect data-node="idp"/>', "").replace('<polyline data-edge="api&gt;idp"/>', ""),
  });
  assert.match(errors, /\[architecture-view\] .*diagram.html does not draw idp/);
  assert.match(errors, /does not draw relation api -> idp/);
});

test("a box or arrow with no row in the tables is reported", () => {
  const errors = architectureErrors({
    "docs/design/architecture/diagram.html": DIAGRAM.replace("</svg>", '<rect data-node="cache"/><line data-edge="idp>web"/></svg>'),
  });
  assert.match(errors, /draws cache, which is not a person or container/);
  assert.match(errors, /draws idp -> web, which is not a relation/);
});

test("relations to unknown containers and values outside the enums are reported", () => {
  const errors = architectureErrors({
    "docs/design/architecture/architecture.md": ARCHITECTURE
      .replace("| api | idp | Validates tokens | OIDC | dependency |", "| api | db | Reads | SQL | sql |")
      .replace("| inside | to_create |\n| api", "| dentro | nuevo |\n| api"),
  });
  assert.match(errors, /relation api -> db names db, which is not a person or container/);
  assert.match(errors, /kind not in .*: sql/);
  assert.match(errors, /web: boundary not inside\/outside: dentro/);
  assert.match(errors, /web: state not exists\/to_create: nuevo/);
});

test("a pending cell with owner and milestone is accepted in an enum column", () => {
  const errors = architectureErrors({
    "docs/design/architecture/architecture.md": ARCHITECTURE.replace("| outside | exists |", "| to confirm: Alex · before M01 | exists |"),
  });
  assert.equal(errors, "");
});

test("a declared view that does not exist is reported", () => {
  assert.match(architectureErrors({ "docs/design/architecture/diagram.html": null }), /\[paths\] architecture: view .* does not exist/);
});

test("data attributes inside HTML comments are not counted as drawn", () => {
  const commented = `<!-- <rect data-node="ID"/> <line data-edge="<From>><To>"/> -->\n${DIAGRAM}`;
  assert.equal(architectureErrors({ "docs/design/architecture/diagram.html": commented }), "");
});

test("with views, only the containers view is compared with the tables", () => {
  const containers = DIAGRAM.replace("<svg ", '<svg data-view="containers" ');
  const context = '<svg data-view="context" viewBox="0 0 10 10"><rect data-node="system"/><line data-edge="user>system"/></svg>';
  assert.equal(architectureErrors({ "docs/design/architecture/diagram.html": context + containers }), "");
});

test("a page with views but no containers view is reported", () => {
  const context = '<svg data-view="context" viewBox="0 0 10 10"></svg>';
  assert.match(architectureErrors({ "docs/design/architecture/diagram.html": context }), /has views but no data-view="containers"/);
});

test("a deployment view must draw every container", () => {
  const containers = DIAGRAM.replace("<svg ", '<svg data-view="containers" ');
  const deployment = '<svg data-view="deployment" viewBox="0 0 10 10"><rect data-node="web"/><rect data-node="api"/></svg>';
  const errors = architectureErrors({ "docs/design/architecture/diagram.html": containers + deployment });
  assert.match(errors, /\[deployment-view\] .*deployment view does not draw idp/);
  assert.doesNotMatch(errors, /deployment view does not draw user/);
});

test("the operational baseline needs every topic, a source when decided, and a reason when not applicable", () => {
  const quality = operationalBaseline({
    dns: "| `dns` | not applicable | |",
    tls: "| `tls` | nginx on the VM | |",
  }).replace("| `cross-repo` | decided | ADR-001 |\n", "");
  const errors = errorsFor({ "docs/design/architecture/quality-attributes.md": quality });
  assert.match(errors, /\[operational-baseline\] dns: not applicable without a reason/);
  assert.match(errors, /\[operational-baseline\] tls: a decided row needs its decision and source/);
  assert.match(errors, /\[operational-baseline\] missing topic cross-repo/);
});

test("quality attributes must be an authority or marked not applicable", () => {
  const withoutQuality = MANIFEST.replace(/ {2}quality_attributes:\n.*\n.*\n/, "");
  assert.match(errorsFor({ "docs/spec/manifest.yaml": withoutQuality }), /quality_attributes is neither an authority nor marked not applicable/);
  const notApplicable = withoutQuality.replace("  - http_api", "  - http_api\n  - quality_attributes");
  assert.equal(errorsFor({ "docs/spec/manifest.yaml": notApplicable }), "");
});

test("a pending value needs an owner and a milestone or event", () => {
  const errors = errorsFor({
    "docs/design/architecture/quality-attributes.md": operationalBaseline({ tls: "| `tls` | to confirm | |" }),
  });
  assert.match(errors, /\[pending\] .*quality-attributes.md: "to confirm" needs an owner and a milestone or event/);
});

test("a pending value blocks the acceptance of its milestone", () => {
  const quality = operationalBaseline({ tls: "| `tls` | por confirmar: Alex · antes de M01 | |" });
  const accepted = "# Verification\n\nVerdict: Pass\nAcceptance: Accepted — Alex, 2026-11-30, «ok»\n";
  const errors = errorsFor({
    "docs/design/architecture/quality-attributes.md": quality,
    "docs/changes/2026-11-30-M01-core/verification.md": accepted,
  });
  assert.match(errors, /\[pending\] .*is still open but M01 was accepted/);
  const pendingAcceptance = accepted.replace("Accepted — Alex, 2026-11-30, «ok»", "Pending — user test");
  assert.equal(errorsFor({
    "docs/design/architecture/quality-attributes.md": quality,
    "docs/changes/2026-11-30-M01-core/verification.md": pendingAcceptance,
  }), "");
});

test("a pending value must reach the plan by milestone or by event", () => {
  const errors = errorsFor({
    "docs/design/architecture/quality-attributes.md": operationalBaseline({
      dns: "| `dns` | to confirm: Ops · before M09 | |",
      backups: "| `backups` | to confirm: Ops · before real data | |",
    }),
  });
  assert.match(errors, /names M09, which the plan does not have/);
  assert.match(errors, /waits for "real data", which no "Stop if" of the plan names/);
  const routed = errorsFor({
    "docs/design/architecture/quality-attributes.md": operationalBaseline({
      backups: "| `backups` | to confirm: Ops · before real data | |",
    }),
    "docs/build/plan.md": VALID["docs/build/plan.md"] + "- Stop if: stop until Ops confirms backups before real data\n",
  });
  assert.equal(routed, "");
});

test("an ADR keeps its pending values in table rows, not prose", () => {
  const adr = "# ADR-001\n\nStatus: Accepted\nAccepted by: Alex, 2026-10-19, «va»\n\nRuns behind a proxy. **Por confirmar**: Ops · antes de M01.\n";
  const errors = errorsFor({ "docs/design/architecture/adr/ADR-001-store.md": adr });
  assert.match(errors, /\[pending\] .*ADR-001-store.md: .* is a pending value in ADR prose/);
  const inTable = adr.replace("Runs behind a proxy. **Por confirmar**: Ops · antes de M01.", "| Item | Value |\n|---|---|\n| proxy | to confirm: Ops · before M01 |");
  assert.equal(errorsFor({ "docs/design/architecture/adr/ADR-001-store.md": inTable }), "");
});

test("the verb in a sentence is not a pending value", () => {
  const adr = "# ADR-001\n\nStatus: Accepted\nAccepted by: Alex, 2026-10-19, «va»\n\nProposals are shown to confirm in the conversation.\n";
  assert.equal(errorsFor({ "docs/design/architecture/adr/ADR-001-store.md": adr }), "");
});

test("the words inside a sentence are not a pending value", () => {
  const prd = VALID["docs/product/prd.md"].replace("A.\n", "Press Save to confirm. Asks the user to confirm, then deletes. Steps to confirm: one.\n");
  const openapi = 'openapi: 3.1.0\ninfo:\n  description: "Code sent by SMS to confirm"\n';
  const manifest = MANIFEST.replace("  - http_api\n", "");
  assert.equal(errorsFor({
    "docs/product/prd.md": prd,
    "docs/spec/manifest.yaml": manifest,
    "docs/design/api/openapi.yaml": openapi,
  }), "");
  const pendingInYaml = 'openapi: 3.1.0\ninfo:\n  description: "to confirm"\n';
  assert.match(errorsFor({ "docs/spec/manifest.yaml": manifest, "docs/design/api/openapi.yaml": pendingInYaml }),
    /openapi.yaml: "to confirm" needs an owner/);
});

test("milestones match by number in any notation", () => {
  const quality = operationalBaseline({ tls: "| `tls` | to confirm: Alex · before M-1 | |" });
  const accepted = "Verdict: Pass\nAcceptance: Accepted — Alex, 2026-11-30, «ok»\n";
  const errors = errorsFor({
    "docs/design/architecture/quality-attributes.md": quality,
    "docs/changes/M01/verification.md": accepted,
  });
  assert.match(errors, /still open but M-1 was accepted/);
  assert.doesNotMatch(errors, /which the plan does not have/);
  assert.doesNotMatch(errorsFor({
    "docs/design/architecture/quality-attributes.md": quality,
    "docs/changes/2026-11-30-M10-core/verification.md": accepted,
  }), /was accepted/);
});

test("an event counts only inside a Stop if of the plan", () => {
  const quality = operationalBaseline({ backups: "| `backups` | to confirm: Ops · before real data | |" });
  const mentioned = VALID["docs/build/plan.md"] + "\nReal data arrives later.\n";
  assert.match(errorsFor({ "docs/design/architecture/quality-attributes.md": quality, "docs/build/plan.md": mentioned }),
    /waits for "real data"/);
});

test("a Spanish pending value reaches the plan through Detener si", () => {
  const quality = operationalBaseline({ backups: "| `backups` | por confirmar: Ops · antes de cargar datos reales | |" });
  assert.match(errorsFor({ "docs/design/architecture/quality-attributes.md": quality }),
    /waits for "cargar datos reales", which no "Stop if" of the plan names/);
  const routed = errorsFor({
    "docs/design/architecture/quality-attributes.md": quality,
    "docs/build/plan.md": VALID["docs/build/plan.md"] + "- Detener si: Ops no confirma los respaldos antes de cargar datos reales\n",
  });
  assert.equal(routed, "");
});

test("a Spanish pending value is accepted in an enum column", () => {
  const errors = architectureErrors({
    "docs/design/architecture/architecture.md": ARCHITECTURE.replace("| outside | exists |", "| por confirmar: Alex · antes de M01 | exists |"),
  });
  assert.equal(errors, "");
});

test("an emphasized marker inside prose is a pending value", () => {
  const manifest = MANIFEST.replace("  - http_api\n", "");
  const openapi = "openapi: 3.1.0\ninfo:\n  description: Status values *to confirm*.\n";
  assert.match(errorsFor({ "docs/spec/manifest.yaml": manifest, "docs/design/api/openapi.yaml": openapi }),
    /openapi.yaml: "to confirm.*needs an owner/);
});

test("a sentence that starts with the marker as a verb is prose", () => {
  const prd = VALID["docs/product/prd.md"].replace("A.\n", "- To confirm the payment, the user enters the OTP.\nNote: to confirm, press Save.\n");
  const manifest = MANIFEST.replace("  - http_api\n", "");
  const openapi = 'openapi: 3.1.0\ninfo:\n  summary: To confirm a booking\n  description: "To confirm the order, pay."\n';
  assert.equal(errorsFor({ "docs/product/prd.md": prd, "docs/spec/manifest.yaml": manifest, "docs/design/api/openapi.yaml": openapi }), "");
});

test("an inline pending value ends at its closing parenthesis", () => {
  const prd = VALID["docs/product/prd.md"].replace("A.\n", "A (to confirm: Ana · before M01) the system saves.\n");
  assert.equal(errorsFor({ "docs/product/prd.md": prd }), "");
});

const PRD_WITH_RULES = VALID["docs/product/prd.md"] + "\n## Business Rules\n- BR-001 — publish rule\n- BR-002 — close rule\n";
const DOMAIN = `# Domain

## Actors / Roles
- HR: runs cycles
- Leader: follows the team

## State Transitions

### Cycle
States: Scheduled, Open, Closed

| From | Action | To | Who | Rule | Screen |
|---|---|---|---|---|---|
| — | publish | Scheduled | HR | BR-001 | Cycles |
| Scheduled | period ends | Open | system | — | — |
| Open | close early | Closed | HR | BR-002 | Cycles |

## Screens

| Screen | Route | Roles | Varies by | Pattern |
|---|---|---|---|---|
| Cycles | /cycles | HR | — | list |
| Team progress | /team | Leader | BR-001 | dashboard |
`;
const domainErrors = (domain) => errorsFor({ "docs/product/prd.md": PRD_WITH_RULES, "docs/design/domain.md": domain });

test("transition and screen tables that agree with each other pass", () => {
  assert.equal(domainErrors(DOMAIN), "");
});

test("a transition to an undeclared state, by an unknown actor or to an unlisted screen is reported", () => {
  const errors = domainErrors(DOMAIN.replace("| Open | close early | Closed | HR | BR-002 | Cycles |",
    "| Open | close early | Archived | Auditor | BR-002 | Reports |"));
  assert.match(errors, /Cycle: Open -> Archived: Archived is not a declared state/);
  assert.match(errors, /Auditor is not in Actors \/ Roles/);
  assert.match(errors, /screen Reports is not in the Screens table/);
});

test("a Rule cell must cite BR IDs, and the PRD must define them", () => {
  assert.match(domainErrors(DOMAIN.replace("| BR-002 |", "| close rule |")), /Rule must cite BR IDs or —: close rule/);
  assert.match(domainErrors(DOMAIN.replace("| BR-002 |", "| BR-009 |")), /cites BR-009, which the PRD does not define/);
});

test("a screen without route or roles, or listed twice, is reported", () => {
  const errors = domainErrors(DOMAIN.replace("| Team progress | /team | Leader | BR-001 | dashboard |",
    "| Team progress | — |  | — | dashboard |\n| Cycles | /cycles-2 | HR | — | list |"));
  assert.match(errors, /Team progress has no route/);
  assert.match(errors, /Team progress has no roles/);
  assert.match(errors, /Cycles is listed twice/);
});

test("a table outside State Transitions is checked too, backticked cells are read, and a short row is reported", () => {
  const errors = domainErrors(`${DOMAIN}\n## Other\n\n| From | Action | To | Who | Rule | Screen |\n|---|---|---|---|---|---|\n| Open | close | Closed | \`system\` | — | — |\n\n| X | Y |\n|---|---|\n| a | b |\n`);
  assert.match(errors, /Other: no "States:" line/);
  assert.doesNotMatch(errors, /system is not in Actors/);
  assert.doesNotMatch(errors, /a -> /);
  assert.match(domainErrors(DOMAIN.replace("| Open | close early | Closed | HR | BR-002 | Cycles |", "| Open | close early |")), /Cycle: row "Open | close early" has 2 cells, not 6/);
});

test("a transition table without a States line is reported; a domain without these tables passes", () => {
  assert.match(domainErrors(DOMAIN.replace("States: Scheduled, Open, Closed\n", "")), /Cycle: no "States:" line/);
  assert.equal(domainErrors("# Domain\n\n## State Transitions\n```mermaid\nstateDiagram-v2\n```\n"), "");
});

test("a domain folder is read as one: actors from shared.md, screens from every area", () => {
  const folderManifest = MANIFEST.replace("path: docs/design/domain.md", "path: docs/design/domain/");
  const shared = "# Domain\n\n## Actors / Roles\n- HR: runs cycles\n- Leader: follows the team\n\n## Areas\n| Area | Owns | Code seam |\n|---|---|---|\n| Cycles | cycles | web/cycles |\n| Team | progress | web/team |\n";
  const cycles = DOMAIN.split("## State Transitions")[1].split("## Screens")[0];
  const errors = (team) => errorsFor({
    "docs/spec/manifest.yaml": folderManifest,
    "docs/product/prd.md": PRD_WITH_RULES,
    "docs/design/domain.md": null,
    "docs/design/domain/shared.md": shared,
    "docs/design/domain/cycles.md": `# Cycles\n\n## State Transitions${cycles}`,
    "docs/design/domain/team.md": team,
  });
  const team = "# Team\n\n## Screens\n\n| Screen | Route | Roles | Pattern |\n|---|---|---|---|\n| Cycles | /cycles | HR | — | list |\n| Team progress | /team | Leader | BR-001 | dashboard |\n";
  assert.equal(errors(team), "");
  assert.match(errors(team.replace("| Team progress | /team | Leader |", "| Team progress | /team | Auditor |")), /Team progress: role Auditor is not in Actors \/ Roles/);
  assert.match(errors(team.replace("| Cycles | /cycles | HR | — | list |\n", "")), /screen Cycles is not in the Screens table/);
});

test("an area PRD with prefixed IDs defines the rules the domain cites", () => {
  const manifest = MANIFEST.replace("  domain:\n", "  product_sales:\n    path: docs/product/sales/prd.md\n    owns: [functional_requirements, business_rules]\n  domain:\n");
  const salesPrd = "# Sales PRD\n\n- BR-S001 (lifecycle) — publish rule\n- BR-S002 (permissions) — close rule\n";
  const domain = DOMAIN
    .replace("| — | publish | Scheduled | HR | BR-001 | Cycles |", "| — | publish | Scheduled | HR | BR-S001 | Cycles |")
    .replace("| Team progress | /team | Leader | BR-001 | dashboard |", "| Team progress | /team | Leader | BR-S001, BR-S002 | dashboard |");
  const files = {
    "docs/spec/manifest.yaml": manifest, "docs/product/prd.md": PRD_WITH_RULES,
    "docs/product/sales/prd.md": salesPrd, "docs/design/domain.md": domain,
  };
  assert.equal(errorsFor(files), "");
  const dangling = errorsFor({ ...files, "docs/design/domain.md": domain.replace("BR-S002", "BR-S009") });
  assert.match(dangling, /cites BR-S009, which the PRD does not define/);
  const malformed = errorsFor({ ...files, "docs/design/domain.md": domain.replace("BR-S002", "BR-S2") });
  assert.match(malformed, /Varies by must cite BR IDs or —: BR-S001, BR-S2/);
});

test("Varies by must be — or BR IDs the PRD defines", () => {
  assert.match(domainErrors(DOMAIN.replace("| Leader | BR-001 |", "| Leader | own team only |")), /Team progress: Varies by must cite BR IDs or —: own team only/);
  assert.match(domainErrors(DOMAIN.replace("| Leader | BR-001 |", "| Leader | BR-007 |")), /cites BR-007, which the PRD does not define/);
});
