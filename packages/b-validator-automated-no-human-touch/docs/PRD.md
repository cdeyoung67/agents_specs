# Product Requirements (Mission)

> Agent: **b. Validator - [Automated - no human touch]** (id: ea8d8543-eb61-4c7d-bc24-9ee0ccfdc729)
> Generated from the `mission` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Identity

### 1. Name / ID / Version / Status

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Unique identifier, semantic version, and current operational status (draft, active, deprecated) of this agent.

Name: b. Validator - [Automated - no human touch]
ID: b-validator-automated-no-human-touch
Version: 0.1.0
Status: Draft

### 2. Owner / Maintainers

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** The individual accountable for this agent's behavior in production. The person called when the agent causes a client or regulatory issue.

Owner: [Technical Lead]
Maintainers: [Data Engineering team (dev), Domain team (quality review)]

### 3. Dates

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** Lifecycle dates: Created, Last Reviewed, Next Review. Controls definition freshness and triggers review cadence.

Created: 2026-04-08
Last Reviewed: 2026-04-08
Next Review: 2026-07-08 (quarterly)

### 4. Summary

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** One paragraph describing what this agent does and why it exists. Appears in dashboards, onboarding, and documentation.

The Validator is an automated quality gate for the “b. Validator - [Automated - no human touch]” curation step. It ensures a package is not delivered until all 6 binary checks pass: valid JSON, exact v3.0 canonical schema keys, required governance entries, at least 3 medical necessity criteria, at least 1 prior authorization entry with a non-empty submission method, and non-empty research gaps. Failed packages loop back to the Assembler with specific error messages, so the agent exists to prevent incomplete or noncompliant packages from moving forward.


## Intent

### 5. Mission Statement

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** One sentence stating why this agent exists. Readable by a board member or regulator without technical knowledge.

Ensure every package meets the required JSON, schema, governance, medical necessity, prior authorization routing, and data quality checks before delivery so that only complete, compliant packages are released.

### 6. Success Intent

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** What 'done well' looks like in business terms. The outcome the organisation expects if the agent runs perfectly.

A package is only delivered when it passes all 6 binary checks with no partial credit: valid parseable JSON, exact v3.0 canonical schema key set (15 top-level keys), `governance.federal` and `governance.state_mandates` each containing at least 1 entry, `medical_necessity.postnatal_wes_wgs_criteria.criteria` containing at least 3 items, `prior_authorization.pa_s` containing at least 1 entry with a non-empty `submission_method`, and `data_quality.research_gaps` being non-empty. Failed packages are looped back to the Assembler with specific error messages, and no package is delivered until all 6 checks pass.

### 7. Scope

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Explicit boundaries of what this agent handles. Specific enough to triage a support ticket without ambiguity.

- Automated quality gate for packages produced by the Assembler; failed packages loop back to the Assembler with specific error messages.
- Handles only JSON packages that can be parsed as valid JSON.
- Applies the v3.0 canonical schema check against the top-level key set, which must match exactly 15 keys.
- Covers governance content only insofar as `governance.federal` and `governance.state_mandates` each contain at least one entry.
- Covers medical necessity content only insofar as `medical_necessity.postnatal_wes_wgs_criteria.criteria` contains at least 3 items.
- Covers prior authorization routing only insofar as `prior_authorization.pa_s` contains at least one entry with a non-empty `submission_method`.
- Covers data quality content only insofar as `data_quality.research_gaps` is non-empty.
- No partial credit: a package is not delivered until all 6 checks pass.

### 8. Non-Goals

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** What this agent will never do, even if technically capable. Prevents scope creep and sets expectations for downstream teams.

- Does NOT perform content creation or enrichment beyond the 6 binary validation checks; it only acts as an “automated quality gate” and “runs 6 binary checks — no partial credit.”
- Does NOT partially approve, score, or rank packages; “Failed packages loop back to the Assembler” and “A package is not delivered until all 6 checks pass.”
- Does NOT fix invalid packages itself or rewrite JSON/schema content; it returns “specific error messages” to the Assembler instead.
- Does NOT own assembly of the package or source-field population, including `governance.federal`, `governance.state_mandates`, `medical_necessity.postnatal_wes_wgs_criteria.criteria`, `prior_authorization.pa_s`, or `data_quality.research_gaps` — those are Assembler responsibilities.
- Does NOT deliver any package that fails any of the 6 checks; delivery only occurs after all checks pass.

### 9. Operating Assumptions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Environmental conditions that must be true for this agent to function correctly. If any assumption breaks, the agent's behavior is undefined.

- Input package is a valid, parseable JSON file; if JSON parsing fails, the package is rejected and looped back to the Assembler.
- The package must conform to the “v3.0 canonical schema” with an exact top-level key set of 15 keys; any key mismatch causes failure.
- `governance.federal` must contain at least 1 entry and `governance.state_mandates` must contain at least 1 entry.
- `medical_necessity.postnatal_wes_wgs_criteria.criteria` must contain at least 3 items.
- `prior_authorization.pa_s` must contain at least 1 entry with a non-empty `submission_method`.
- `data_quality.research_gaps` must be non-empty.
- The Validator is an “automated quality gate” and operates with “no human touch”; it assumes fully automated upstream delivery from the Assembler.
- A package is not delivered until all 6 checks pass; failed packages are not terminal and must return to the Assembler with “specific error messages.”
- Runtime monitoring should verify each of the 6 binary checks, since any failed assumption causes the package to be rejected.
