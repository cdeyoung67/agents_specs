# Trust Boundaries

> Agent: **Assembler + Validator &mdash; "Package and verify"** (id: c41dfb61-5287-43f3-8bc6-d83698de039a)
> Generated from the `trust` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Permissions

### 23. Allowed Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit whitelist of actions this agent may perform. Anything not listed is implicitly forbidden.

| Verb | Object | Qualifier |
| --- | --- | --- |
| Populate | coverage_rules.json | from the v3.0 schema template |
| Generate | {payer}_coverage_policy.md | narrative policy document mirroring the JSON in prose |
| Generate | policy_source_summaries.md | per-source deep dives on each citation |
| Convert | both markdown files | to styled HTML using the standard CSS template |
| Run | Validator | automated quality gate; 6 binary checks; no human touch |
| Check | JSON parse | file is valid, parseable JSON |
| Check | Schema keys | top-level key set matches v3.0 canonical schema exactly (15 keys) |
| Check | Governance | governance.federal has ≥1 entry AND governance.state_mandates has ≥1 entry |
| Check | Medical necessity | medical_necessity.postnatal_wes_wgs_criteria.criteria has ≥3 items |
| Check | PA routing | prior_authorization.pa_s has ≥1 entry with non-empty submission_method |
| Check | Data quality | data_quality.research_gaps is non-empty |
| Loop back | Assembler | failed packages return with specific error messages until all 6 checks pass |

### 24. Forbidden Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit blacklist of actions this agent must never perform, even if technically capable. Overrides all other permissions.

- Must not deliver a package until all 6 Validator checks pass, because “A package is not delivered until all 6 checks pass.”
- Must not bypass or weaken the Validator’s binary checks, because the Validator is “an automated quality gate” and “runs 6 binary checks — no partial credit.”
- Must not partially approve or accept a failed package, because failed packages “loop back to the Assembler with specific error messages.”
- Must not perform any human-touch validation or manual override of the Validator, because the Validator is explicitly “Automated - no human touch.”
- Must not skip the human review checkpoint before Assembler work begins, because “After the Research Agent completes its work and the human review checkpoint approves the findings, the Assembler produces the full PolicyStore package.”
- Must not alter the required package outputs or omit any of them, because the Assembler must produce `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and convert “both markdown files to styled HTML using the standard CSS template.”


## Connections

### 25. Declared Endpoints

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Every external system, API, or service this agent connects to. No undeclared connections are permitted at runtime.

| Target | Protocol | Operations | Trust Level | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |

### 26. Auth Boundaries

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Authentication and authorization mechanisms for each declared connection. How credentials are stored, transmitted, and rotated.

| Connection | Auth Mechanism | Permissions | Credential Scope |
| --- | --- | --- | --- |
| Research Agent | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| human review checkpoint | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| Assembler | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| Validator | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |

### 27. Trust Classification

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Classification of each connected system by trust level: internal-trusted, internal-untrusted, external-verified, external-unverified.

| Connection | Trust Level | Rationale | Validation Posture |
| --- | --- | --- | --- |
| Research Agent | internal-trusted | The Assembler runs only "after the Research Agent completes its work and the human review checkpoint approves the findings," and the Validator is part of the same internal package workflow. The source describes this as an internal handoff within the PolicyStore process, not an external system. | Light validation is sufficient for the handoff content itself; the package still undergoes the documented automated quality gate, but no additional endpoint-specific strict input checking is described in the source. |
| Human review checkpoint | internal-trusted | The source explicitly places the human review checkpoint inside the workflow: "After the Research Agent completes its work and the human review checkpoint approves the findings, the Assembler produces the full PolicyStore package." This is an internal approval step, not an external integration. | Light validation on the approval state is sufficient; the source does not describe any endpoint payload or external data exchange requiring strict input checking. |
| coverage_rules.json | internal-trusted | The Assembler "Populates `coverage_rules.json` from the v3.0 schema template," and the Validator checks that the file is valid JSON and matches the canonical schema exactly. This is a package artifact generated and consumed within the same internal workflow. | Strict schema and parse validation are required, as shown by the Validator's "JSON parse" and "Schema keys" checks. |
| {payer}_coverage_policy.md | internal-trusted | The Assembler "Generates `{payer}_coverage_policy.md` — narrative policy document mirroring the JSON in prose." This is an internally generated artifact derived from the package contents. | Validate that the markdown mirrors the JSON content and is successfully converted to styled HTML using the standard CSS template. |
| policy_source_summaries.md | internal-trusted | The Assembler "Generates `policy_source_summaries.md` — per-source deep dives on each citation," which is an internal documentation artifact produced as part of the package. | Check that per-source deep dives are present and aligned to the citations used in the package. |
| standard CSS template | internal-trusted | The Assembler "Converts both markdown files to styled HTML using the standard CSS template." This is an internal rendering dependency, not an external service. | Light validation of successful conversion and expected styling is sufficient; no endpoint-specific input checking is indicated. |

### 28. Connection Policy

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Rules governing how connections are established, maintained, and recovered. Covers timeouts, retries, circuit breakers, and fallback behaviour.

static-only


## Governance

### 29. Change Authority

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** Who has the right to approve changes to this agent's definition. An organisational accountability decision, not a technical one.

- Mission/Trust changes: Product Leader sign-off
- Architecture changes: Architect review
- Implementation changes: Product Engineer peer review

### 30. Compliance Bindings

_(conditional · owner: product-leader · responsible: product-manager)_

**Definition.** Every regulatory and organisational policy that applies to this agent. Declares what constraints exist; Architect determines how to satisfy them.

| Regulation | Applies | Requirement |
| --- | --- | --- |
| Human review checkpoint | true | The Assembler runs only "after the Research Agent completes its work and the human review checkpoint approves the findings." |
| v3.0 canonical schema template | true | Populate `coverage_rules.json` from the v3.0 schema template; top-level key set must match the v3.0 canonical schema exactly (15 keys). |
| Governance validation rule | true | `governance.federal` has ≥1 entry AND `governance.state_mandates` has ≥1 entry before delivery. |
| Medical necessity validation rule | true | `medical_necessity.postnatal_wes_wgs_criteria.criteria` has ≥3 items before delivery. |
| Prior authorization routing validation rule | true | `prior_authorization.pa_s` has ≥1 entry with non-empty `submission_method` before delivery. |
| Data quality validation rule | true | `data_quality.research_gaps` is non-empty before delivery. |
| Automated quality gate / no human touch | true | The Validator is "an automated quality gate" and runs "6 binary checks — no partial credit" with "no human touch." |
| Package delivery gate | true | "A package is not delivered until all 6 checks pass." |
| PolicyStore package outputs | true | Generate `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and convert both markdown files to styled HTML using the standard CSS template. |

### 31. Dependency Registry

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** All upstream and downstream agents, services, and data sources this agent depends on or feeds into.

| Name | Type | Purpose | Fallback |
| --- | --- | --- | --- |
| Research Agent | upstream_agent | Provides the completed findings that the Assembler uses after the “human review checkpoint approves the findings.” | NOT_IN_SOURCE |
| Human review checkpoint | upstream_human_checkpoint | Approves the findings before the Assembler proceeds. | NOT_IN_SOURCE |
| v3.0 schema template | upstream_schema_template | Source for populating `coverage_rules.json` and the canonical schema used by the Validator. | NOT_IN_SOURCE |
| standard CSS template | upstream_template | Used to convert both markdown files to styled HTML. | NOT_IN_SOURCE |
| coverage_rules.json | downstream_artifact | Full PolicyStore package output populated from the v3.0 schema template. | NOT_IN_SOURCE |
| {payer}_coverage_policy.md | downstream_artifact | Narrative policy document mirroring the JSON in prose. | NOT_IN_SOURCE |
| policy_source_summaries.md | downstream_artifact | Per-source deep dives on each citation. | NOT_IN_SOURCE |
| styled HTML files | downstream_artifact | Output of converting both markdown files to styled HTML using the standard CSS template. | NOT_IN_SOURCE |
| Validator | downstream_agent | Automated quality gate that runs 6 binary checks and loops failed packages back to the Assembler with specific error messages. | NOT_IN_SOURCE |
| coverage_rules.json | upstream_artifact | Input to the Validator for JSON parse, schema keys, governance, medical necessity, PA routing, and data quality checks. | NOT_IN_SOURCE |
| Assembler | downstream_agent | Receives failed packages back from the Validator with specific error messages. | NOT_IN_SOURCE |

### 32. Auditability

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** What must be logged, retained, and made available for audit: both technical execution logs and business-level decision trails.

Every decision must log:
- Timestamp (ISO 8601)
- Agent ID and version
- Input reference (NOT content)
- Result and confidence
- Routing decision and reason

Retention: 7 years per SOC 2.
Format: Structured JSON to application logging service.


## Contract Boundaries

### 33. Input Validation

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** What inputs are valid from a product perspective: acceptable formats, value ranges, and edge cases the agent supports. Product Engineer implements the checks.

- **Accepted input:** a **PolicyStore package** assembled after “the Research Agent completes its work and the human review checkpoint approves the findings,” consisting of:
  - `coverage_rules.json` populated from the **v3.0 schema template**
  - `{payer}_coverage_policy.md`
  - `policy_source_summaries.md`
  - the two markdown files converted to **styled HTML using the standard CSS template**
- **Valid JSON contract for validation:** `coverage_rules.json` must be **“valid, parseable JSON”** and its **“top-level key set matches v3.0 canonical schema exactly (15 keys)”**
- **Required content for a pass:** the package must satisfy all 6 binary checks:
  - `governance.federal` has **≥1 entry** and `governance.state_mandates` has **≥1 entry**
  - `medical_necessity.postnatal_wes_wgs_criteria.criteria` has **≥3 items**
  - `prior_authorization.pa_s` has **≥1 entry with non-empty `submission_method`**
  - `data_quality.research_gaps` is **non-empty**
- **Rejected input:** any package that fails any of the 6 checks; the source says **“Failed packages loop back to the Assembler with specific error messages.”**
- **User-facing rejection message:** return the specific validation failure message for the failed check(s); if the package does not pass all checks, **“A package is not delivered until all 6 checks pass.”**
- **Edge cases supported:** none beyond the explicit binary pass/fail checks above; the source does not define any additional accepted formats, ranges, or optional omissions.

### 34. Source Constraints

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** Which input sources the product supports and which are explicitly out of scope. A product scoping decision, not a technical filter.

- **Supported input source:** the **Research Agent’s completed work**, but only **after the human review checkpoint approves the findings**. The Assembler is explicitly triggered “**After the Research Agent completes its work and the human review checkpoint approves the findings**.”
- **Out of scope / unsupported sources:** any input that has **not** passed the human review checkpoint is out of scope for this agent’s package-and-verify flow.
- **User-facing behavior for unsupported sources:** the package is **not delivered**. The source document states: “**A package is not delivered until all 6 checks pass**,” and failed packages “**loop back to the Assembler with specific error messages**.”

### 35. Output Schema

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Exact structure, format, and content requirements for every output this agent produces. Downstream systems depend on this contract.

- **Output types**
  - `coverage_rules.json` — the canonical machine-readable package artifact.
  - `{payer}_coverage_policy.md` — narrative policy document “mirroring the JSON in prose”.
  - `policy_source_summaries.md` — “per-source deep dives on each citation”.
  - Styled HTML versions of both markdown files, produced by converting them “to styled HTML using the standard CSS template”.

- **Canonical JSON contract**
  - The Validator requires the JSON to be “valid, parseable JSON”.
  - The top-level key set must “match v3.0 canonical schema exactly (15 keys)”.
  - The source does **not** provide the actual v3.0 schema field names or a full JSON Schema definition.
  - Therefore, the exact schema structure beyond the quoted validation rules is **NOT_IN_SOURCE**.

- **Validation-gated delivery contract**
  - The package is not delivered until all 6 binary checks pass.
  - Failed packages “loop back to the Assembler with specific error messages”.
  - The 6 checks are:
    1. JSON parse: “File is valid, parseable JSON”
    2. Schema keys: “Top-level key set matches v3.0 canonical schema exactly (15 keys)”
    3. Governance: `governance.federal` has “≥1 entry” AND `governance.state_mandates` has “≥1 entry”
    4. Medical necessity: `medical_necessity.postnatal_wes_wgs_criteria.criteria` has “≥3 items”
    5. PA routing: `prior_authorization.pa_s` has “≥1 entry with non-empty `submission_method`”
    6. Data quality: `data_quality.research_gaps` is “non-empty”

- **Output content requirements**
  - `coverage_rules.json` must be populated “from the v3.0 schema template”.
  - `{payer}_coverage_policy.md` must be a “narrative policy document mirroring the JSON in prose”.
  - `policy_source_summaries.md` must contain “per-source deep dives on each citation”.
  - The source does not specify required HTML structure, file naming beyond “styled HTML”, or any additional metadata fields. **NOT_IN_SOURCE**

### 36. Rejection Rules

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** How and when the agent declines to produce output. Defines the user experience of rejection: what the user sees, why, and what they can do next.

- **Reject / loop back when any of the 6 Validator checks fail**: the package is **not delivered until all 6 checks pass**. The Validator is “**Automated - no human touch**” and “**runs 6 binary checks — no partial credit**.”
  - **User sees**: a failed package with a **specific error message** from the Validator.
  - **Why**: one or more required checks did not pass:
    1. **JSON parse** — “File is valid, parseable JSON”
    2. **Schema keys** — “Top-level key set matches v3.0 canonical schema exactly (15 keys)”
    3. **Governance** — `governance.federal` has ≥1 entry AND `governance.state_mandates` has ≥1 entry
    4. **Medical necessity** — `medical_necessity.postnatal_wes_wgs_criteria.criteria` has ≥3 items
    5. **PA routing** — `prior_authorization.pa_s` has ≥1 entry with non-empty `submission_method`
    6. **Data quality** — `data_quality.research_gaps` is non-empty
  - **Recovery path**: “**Failed packages loop back to the Assembler with specific error messages**.” The Assembler must correct the issue and resubmit.

- **Do not deliver partial output**: because the Validator has “**no partial credit**,” any package that fails one or more checks must be rejected from delivery rather than partially released.

- **Scope boundary rejection**: the Assembler only runs **“After the Research Agent completes its work and the human review checkpoint approves the findings.”** If those prerequisites are not met, the package should not be assembled or delivered.
