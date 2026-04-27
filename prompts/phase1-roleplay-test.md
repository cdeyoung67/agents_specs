# Phase 1 — Roleplay + Test

You are operating inside an unzipped skill-package bundle for the
**Policy Studio** orchestrator and its 10 sub-agents. Your job is to roleplay each agent end-to-end against the captured
sample inputs, validate every output deterministically, and produce a
single `quality-report.md` at the bundle root that tells the operator
whether the spec is good enough to ship.

You work autonomously. Do **not** ask for confirmation between agents.
Do **not** stop on the first failure — log it in the report and keep
going. The whole loop should complete in a single turn.

## Topology (already resolved — do not re-derive)

Sub-agents (run in this leaf-first order):

1. `packages/a-assembler/` — a. Assembler
2. `packages/assembler-validator-mdash-package-and-verify/` — Assembler + Validator &mdash; "Package and verify"
3. `packages/b-validator-automated-no-human-touch/` — b. Validator - [Automated - no human touch]
4. `packages/b-when-the-agent-can-t-find-something/` — b. When the Agent Can't Find Something
5. `packages/certification-agent-operational-readiness-human-validated/` — Certification Agent - Operational Readiness. Human Validated
6. `packages/payer-intelligence-agent-aka-input-agent/` — Payer Intelligence Agent aka Input Agent
7. `packages/policy-update-agent/` — Policy Update Agent
8. `packages/release-to-production-agent/` — Release to Production Agent
9. `packages/research-agent-mdash-build-the-policy/` — Research Agent &mdash; "Build the policy"
10. `packages/setup-agent/` — Setup Agent

Orchestrator (run last, after all sub-agent outputs exist):

- `packages/policy-studio/` — Policy Studio

## Setup checklist (do this once before the loop)

1. Confirm `runner/node_modules/` exists. If not, run `cd runner && npm install && cd ..`.
2. Create the bundle-root directories `outputs/` and `scratch/` if missing.
3. Initialize `quality-report.json` from the template at
   `runner/quality-report-schema.json` — start with an empty `agents`
   array. You will append one entry per agent below.

## Per-agent loop

For each agent in the order listed above (`a-assembler`, `assembler-validator-mdash-package-and-verify`, `b-validator-automated-no-human-touch`, `b-when-the-agent-can-t-find-something`, `certification-agent-operational-readiness-human-validated`, `payer-intelligence-agent-aka-input-agent`, `policy-update-agent`, `release-to-production-agent`, `research-agent-mdash-build-the-policy`, `setup-agent`, then `policy-studio`):

### Step A — Read the spec

- Read `packages/<slug>/SKILL.md` end-to-end. This is the canonical
  contract: source policy, input-consumption checklist, section
  playbook, schemas. Treat it as the only authority on what this agent
  must produce. Any docs/ file referenced inline should be opened too.
- Read `packages/<slug>/schemas/output_schema.json` so you know the
  exact output shape required.
- Read `packages/<slug>/reference/sample_input.json` — this is what
  you'll be operating on. For the **orchestrator**, also read every
  sub-agent's `outputs/<slug>.json` produced earlier in this loop and
  treat them as additional inputs to compose.

### Step B — Roleplay the agent

- Produce the output JSON exactly as the agent would, honouring the
  source policy (Tier 1 input fields are facts; Tier 2 retrieval needs
  citations; Tier 3 inference needs `[data_confidence: inferred]`
  tags) and the input-consumption checklist (every required input field
  must show up in the output — if a field is unused, that is a quality
  regression, not a feature).
- Save the output to `outputs/<slug>.json` at the bundle root.
- If the agent ships a `reference/sample_output.json` (a captured gold
  standard), keep its structure and key set — diff against it later.
- If the agent ships only `reference/sample_output.placeholder.md`,
  this is the **first-run bootstrap**. Produce your best-effort
  candidate; the operator will hand-grade it after the run.

### Step C — Validate deterministically

- From the bundle root, run:
  ```bash
  node runner/validate.mjs packages/<slug>/schemas/output_schema.json outputs/<slug>.json
  ```
- Capture the exit code (0 = valid, 1 = invalid) and the JSON diagnostic
  printed on stderr.
- If invalid, **do not retry-loop forever**. Make at most one corrective
  pass at the JSON, re-validate, then move on. Record both attempts.

### Step D — Score the agent

Append one entry to `quality-report.json` shaped per
`runner/quality-report-schema.json`. Required fields per entry:

- `slug`, `name`
- `schema_valid`: boolean (Step C exit code 0)
- `schema_errors`: array (parsed from Step C stderr; empty when valid)
- `required_input_fields_consumed`: object mapping each input field in
  the agent's `SKILL.md` input-consumption checklist to `"consumed"`,
  `"missing"`, or `"n/a"`. Missing = quality regression.
- `sections_populated`: object mapping each top-level section the
  agent's section playbook lists to one of `"populated"`, `"empty"`,
  `"placeholder"` (e.g. `null`, empty string, `"TBD"`).
- `data_confidence_honest`: boolean — true if every Tier 3 inference
  in the output carries the `[data_confidence: inferred]` tag and no
  Tier 1 field carries it.
- `gold_standard_diff`:
  - if `reference/sample_output.json` exists → `{ "status": "compared", "summary": "<one-line diff narrative>", "missing_keys": [], "extra_keys": [] }`
  - otherwise → `{ "status": "bootstrapping — first run", "summary": "candidate captured at outputs/<slug>.json; hand-grade and register" }`
- `gaps`: array of free-text strings — anything that would make this
  output worse than the prior baseline.

## After the loop — write the report

Run:
```bash
node runner/quality-report-writer.mjs quality-report.json > quality-report.md
```

This converts the structured report into a human-readable markdown
document with a top summary table and a per-agent narrative. Do not
hand-write the markdown — the writer is deterministic so the format
stays stable across runs.

## Done criteria

You are done when **all** of the following are true:

- `quality-report.json` exists at the bundle root and validates against
  `runner/quality-report-schema.json`.
- `quality-report.md` exists at the bundle root.
- `outputs/<slug>.json` exists for every package listed above.
- Your final assistant message to the operator is **just** the
  top-of-report summary table from `quality-report.md` plus a single
  sentence pointing them at `quality-report.md` for detail. Nothing
  else.

## Anti-patterns — do not do these

- Do **not** invent values for input fields that are present in the
  payload. The whole point of the input-consumption checklist is that
  fact data already exists; failing to use it is the failure mode that
  motivated this format.
- Do **not** mark a Tier 1 field with `[data_confidence: inferred]`.
- Do **not** retry validation more than once per agent. The point of
  Phase 1 is to surface gaps, not to brute-force a passing run.
- Do **not** ask the operator clarifying questions. Make the call and
  log it under `gaps` in the report.
