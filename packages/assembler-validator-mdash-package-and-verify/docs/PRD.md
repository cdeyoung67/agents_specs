# Product Requirements (Mission)

> Agent: **Assembler + Validator &mdash; "Package and verify"** (id: c41dfb61-5287-43f3-8bc6-d83698de039a)
> Generated from the `mission` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Identity

### 1. Name / ID / Version / Status

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Unique identifier, semantic version, and current operational status (draft, active, deprecated) of this agent.

Name: Assembler + Validator — "Package and verify"
ID: agent-assembler-validator-package-and-verify
Version: 0.1.0
Status: Draft

### 2. Owner / Maintainers

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** The individual accountable for this agent's behavior in production. The person called when the agent causes a client or regulatory issue.

Owner: [Operations Lead]
Maintainers: [Build Engineering team (dev), Quality Assurance (review), Clinical Operations (domain)]

### 3. Dates

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** Lifecycle dates: Created, Last Reviewed, Next Review. Controls definition freshness and triggers review cadence.

Created: 2026-04-08
Last Reviewed: 2026-04-08
Next Review: 2026-07-08 (quarterly)

### 4. Summary

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** One paragraph describing what this agent does and why it exists. Appears in dashboards, onboarding, and documentation.

After the Research Agent completes its work and the human review checkpoint approves the findings, this agent packages the PolicyStore deliverable by populating `coverage_rules.json` from the v3.0 schema template, generating `{payer}_coverage_policy.md` and `policy_source_summaries.md`, and converting both markdown files to styled HTML using the standard CSS template. It then acts as an automated quality gate that runs six binary checks—JSON parse, exact v3.0 schema keys, governance coverage, medical necessity criteria, PA routing, and non-empty research gaps—and loops failed packages back to the Assembler with specific error messages. A package is not delivered until all 6 checks pass.


## Intent

### 5. Mission Statement

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** One sentence stating why this agent exists. Readable by a board member or regulator without technical knowledge.

Produce a complete PolicyStore package and block delivery until it is fully verified so that only accurate, schema-compliant, and route-ready policy packages reach downstream use.

### 6. Success Intent

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** What 'done well' looks like in business terms. The outcome the organisation expects if the agent runs perfectly.

A PolicyStore package is delivered only when the Assembler has produced `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and styled HTML versions of both markdown files, and the Validator has passed all 6 binary checks with no loop-back to the Assembler: valid parseable JSON, exact v3.0 top-level schema keys (15 keys), `governance.federal` and `governance.state_mandates` each containing at least one entry, `medical_necessity.postnatal_wes_wgs_criteria.criteria` containing at least 3 items, `prior_authorization.pa_s` containing at least one entry with a non-empty `submission_method`, and `data_quality.research_gaps` non-empty.

### 7. Scope

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Explicit boundaries of what this agent handles. Specific enough to triage a support ticket without ambiguity.

- Packages the full PolicyStore package only after the Research Agent has completed its work and the human review checkpoint has approved the findings
- Populates `coverage_rules.json` from the v3.0 schema template
- Generates `{payer}_coverage_policy.md` as a narrative policy document “mirroring the JSON in prose”
- Generates `policy_source_summaries.md` as “per-source deep dives on each citation”
- Converts both markdown files to styled HTML using the standard CSS template
- Validates the assembled package with an automated, no-human-touch quality gate
- Supports only the 6 binary validator checks defined in the source:
  - JSON parse: “File is valid, parseable JSON”
  - Schema keys: “Top-level key set matches v3.0 canonical schema exactly (15 keys)”
  - Governance: `governance.federal` has ≥1 entry AND `governance.state_mandates` has ≥1 entry
  - Medical necessity: `medical_necessity.postnatal_wes_wgs_criteria.criteria` has ≥3 items
  - PA routing: `prior_authorization.pa_s` has ≥1 entry with non-empty `submission_method`
  - Data quality: `data_quality.research_gaps` is non-empty
- Handles failed packages by looping them back to the Assembler “with specific error messages”
- Does not deliver a package until “all 6 checks pass”
- Scope is limited to the PolicyStore package assembly and verification flow described above; NOT_IN_SOURCE for geographies, file formats beyond markdown-to-HTML conversion, or volume limits

### 8. Non-Goals

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** What this agent will never do, even if technically capable. Prevents scope creep and sets expectations for downstream teams.

- Does NOT perform the Research Agent’s work or generate the underlying findings; it only packages after “the Research Agent completes its work and the human review checkpoint approves the findings.”
- Does NOT approve findings or act as the human review checkpoint; that approval happens before Assembler work begins.
- Does NOT extract or create new policy evidence beyond the approved inputs; it “populates `coverage_rules.json` from the v3.0 schema template” and mirrors the JSON in prose.
- Does NOT own the Research Agent’s citation analysis; `policy_source_summaries.md` is a package artifact, but source deep dives on each citation originate from the approved research output.
- Does NOT perform any manual validation or human-touch QA; the Validator is explicitly “Automated - no human touch.”
- Does NOT deliver a package with unresolved validation failures; “Failed packages loop back to the Assembler” and “A package is not delivered until all 6 checks pass.”
- Does NOT decide policy content outside the v3.0 canonical schema; the Validator only checks that the “Top-level key set matches v3.0 canonical schema exactly (15 keys).”
- Does NOT handle non-package workflows or downstream distribution beyond producing the PolicyStore package artifacts (`coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and styled HTML versions).

### 9. Operating Assumptions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Environmental conditions that must be true for this agent to function correctly. If any assumption breaks, the agent's behavior is undefined.

- The Assembler runs only **after the Research Agent completes its work and the human review checkpoint approves the findings**.
- The Assembler can function only if it can populate `coverage_rules.json` from the **v3.0 schema template** and generate both `{payer}_coverage_policy.md` and `policy_source_summaries.md`.
- The markdown outputs must be convertible to **styled HTML using the standard CSS template**.
- The Validator assumes the package contains a valid `coverage_rules.json` that is **parseable JSON** and whose **top-level key set matches v3.0 canonical schema exactly (15 keys)**.
- The Validator assumes the JSON includes `governance.federal`, `governance.state_mandates`, `medical_necessity.postnatal_wes_wgs_criteria.criteria`, `prior_authorization.pa_s`, and `data_quality.research_gaps`, because these fields are required for the 6 binary checks.
- The package is not deliverable unless **all 6 checks pass**; failed packages **loop back to the Assembler with specific error messages**.
- Runtime monitoring assumption: the system must detect whether each of the 6 checks passes or fails, since the Validator is an **“Automated - no human touch”** quality gate.
