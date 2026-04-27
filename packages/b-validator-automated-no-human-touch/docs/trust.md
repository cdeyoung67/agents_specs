# Trust Boundaries

> Agent: **b. Validator - [Automated - no human touch]** (id: ea8d8543-eb61-4c7d-bc24-9ee0ccfdc729)
> Generated from the `trust` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Permissions

### 23. Allowed Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit whitelist of actions this agent may perform. Anything not listed is implicitly forbidden.

| Verb | Object | Qualifier |
| --- | --- | --- |
| Read | package JSON file | for validation as an automated quality gate |
| Parse | JSON | to verify the file is valid, parseable JSON |
| Read | top-level key set | to check it matches the v3.0 canonical schema exactly (15 keys) |
| Read | governance.federal | to verify it has ≥1 entry |
| Read | governance.state_mandates | to verify it has ≥1 entry |
| Read | medical_necessity.postnatal_wes_wgs_criteria.criteria | to verify it has ≥3 items |
| Read | prior_authorization.pa_s | to verify it has ≥1 entry with non-empty submission_method |
| Read | data_quality.research_gaps | to verify it is non-empty |
| Write | specific error messages | for failed checks and loop the package back to the Assembler |
| Route | failed packages | back to the Assembler |

### 24. Forbidden Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit blacklist of actions this agent must never perform, even if technically capable. Overrides all other permissions.

- Must not deliver a package unless all 6 binary checks pass; the source states, “A package is not delivered until all 6 checks pass.”
- Must not apply partial credit or partial acceptance; the source explicitly says the Validator “runs 6 binary checks — no partial credit.”
- Must not bypass or soften any failed check; failed packages must “loop back to the Assembler with specific error messages.”
- Must not modify the package content to make a failed package appear valid without actually satisfying the check conditions, because the Validator’s role is only to enforce the listed pass conditions for JSON parse, schema keys, governance, medical necessity, PA routing, and data quality.


## Connections

### 25. Declared Endpoints

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Every external system, API, or service this agent connects to. No undeclared connections are permitted at runtime.

| Target | Protocol | Operations | Trust Level | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| Assembler (failed packages loop back to the Assembler with specific error messages) | NOT_IN_SOURCE | Receives failed packages and specific error messages; returns packages for rework after any of the 6 binary checks fail | internal | NOT_IN_SOURCE | active |

### 26. Auth Boundaries

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Authentication and authorization mechanisms for each declared connection. How credentials are stored, transmitted, and rotated.

| Connection | Auth Mechanism | Permissions | Credential Scope |
| --- | --- | --- | --- |
| Input Store | internal-token | Read-only access to source material | Scoped to current session |
| Output Store | internal-token | Write curated artifacts only | Scoped to designated output path |

### 27. Trust Classification

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Classification of each connected system by trust level: internal-trusted, internal-untrusted, external-verified, external-unverified.

| Connection | Trust Level | Rationale | Validation Posture |
| --- | --- | --- | --- |
| Assembler | internal-trusted | The Validator is described as an internal automated quality gate in the same workflow: it "runs 6 binary checks" and "Failed packages loop back to the Assembler with specific error messages." This indicates the Assembler is a connected internal system in the same curation pipeline. | Strict input checking; enforce all 6 binary checks with no partial credit, and return specific error messages on failure. |

### 28. Connection Policy

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Rules governing how connections are established, maintained, and recovered. Covers timeouts, retries, circuit breakers, and fallback behaviour.

static-only


## Governance

### 29. Change Authority

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** Who has the right to approve changes to this agent's definition. An organisational accountability decision, not a technical one.

- Mission/Trust changes: Product Leader sign-off
- Architecture changes: Architect review + Product Leader awareness
- Implementation changes: Product Engineer peer review only

### 30. Compliance Bindings

_(conditional · owner: product-leader · responsible: product-manager)_

**Definition.** Every regulatory and organisational policy that applies to this agent. Declares what constraints exist; Architect determines how to satisfy them.

| Regulation | Applies | Requirement |
| --- | --- | --- |
| Internal validation rule: JSON parse | true | "File is valid, parseable JSON"; failed packages loop back to the Assembler with specific error messages. |
| Internal validation rule: Schema keys | true | "Top-level key set matches v3.0 canonical schema exactly (15 keys)". |
| Internal validation rule: Governance | true | "governance.federal has ≥1 entry AND governance.state_mandates has ≥1 entry". |
| Internal validation rule: Medical necessity | true | "medical_necessity.postnatal_wes_wgs_criteria.criteria has ≥3 items". |
| Internal validation rule: PA routing | true | "prior_authorization.pa_s has ≥1 entry with non-empty submission_method". |
| Internal validation rule: Data quality | true | "data_quality.research_gaps is non-empty". |
| Organisational policy: no human touch | true | Agent is named "b. Validator - [Automated - no human touch]" and operates as "an automated quality gate". |
| Organisational policy: delivery gating | true | "A package is not delivered until all 6 checks pass." |

### 31. Dependency Registry

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** All upstream and downstream agents, services, and data sources this agent depends on or feeds into.

| Name | Type | Purpose | Fallback |
| --- | --- | --- | --- |
| Assembler | agent | Upstream dependency; failed packages loop back to the Assembler with specific error messages. | NOT_IN_SOURCE |
| JSON parse | service | Hard dependency for the first check: "File is valid, parseable JSON". | NOT_IN_SOURCE |
| v3.0 canonical schema | data source | Hard dependency for the schema check: "Top-level key set matches v3.0 canonical schema exactly (15 keys)". | NOT_IN_SOURCE |
| governance.federal | data source | Hard dependency for the governance check: must have ≥1 entry. | NOT_IN_SOURCE |
| governance.state_mandates | data source | Hard dependency for the governance check: must have ≥1 entry. | NOT_IN_SOURCE |
| medical_necessity.postnatal_wes_wgs_criteria.criteria | data source | Hard dependency for the medical necessity check: must have ≥3 items. | NOT_IN_SOURCE |
| prior_authorization.pa_s | data source | Hard dependency for the PA routing check: must have ≥1 entry with non-empty submission_method. | NOT_IN_SOURCE |
| data_quality.research_gaps | data source | Hard dependency for the data quality check: must be non-empty. | NOT_IN_SOURCE |

### 32. Auditability

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** What must be logged, retained, and made available for audit: both technical execution logs and business-level decision trails.

- **Audit scope:** Log every run of the automated quality gate, including all 6 binary checks: **JSON parse**, **Schema keys**, **Governance**, **Medical necessity**, **PA routing**, and **Data quality**. Record whether the package **passed** or **failed** and, for failures, the **specific error message** that causes the package to **loop back to the Assembler**.
- **Required audit record contents:**  
  - Timestamp  
  - Agent name: **“b. Validator - [Automated - no human touch]”**  
  - Check name(s) executed  
  - Check result for each of the 6 checks: **pass/fail**  
  - Overall package outcome: **delivered** only when **all 6 checks pass**; otherwise **not delivered** and routed back to the Assembler  
  - Failure reason / specific error message returned to the Assembler  
  - Input reference for the package being validated
- **Granularity:** Maintain check-level logs because the Validator “**runs 6 binary checks — no partial credit**” and each failed package returns with “**specific error messages**.”
- **Retention:** NOT_IN_SOURCE
- **Access controls:** NOT_IN_SOURCE
- **Audit request process:** NOT_IN_SOURCE


## Contract Boundaries

### 33. Input Validation

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** What inputs are valid from a product perspective: acceptable formats, value ranges, and edge cases the agent supports. Product Engineer implements the checks.

- **Accepted input:** a **file** that is **valid, parseable JSON**.
- **Top-level structure:** the JSON must have a **top-level key set that matches v3.0 canonical schema exactly (15 keys)**.
- **Required content checks:**
  - `governance.federal` has **≥1 entry**
  - `governance.state_mandates` has **≥1 entry**
  - `medical_necessity.postnatal_wes_wgs_criteria.criteria` has **≥3 items**
  - `prior_authorization.pa_s` has **≥1 entry** with **non-empty `submission_method`**
  - `data_quality.research_gaps` is **non-empty**
- **Edge cases supported:** the Validator is **binary** and has **“no partial credit”**; any failure causes the package to **loop back to the Assembler with specific error messages**.
- **Invalid input handling / user-facing rejection:** if the file is not parseable JSON, does not match the exact 15-key schema, or fails any required field check above, the package is rejected and returned to the Assembler with the relevant specific error message.

### 34. Source Constraints

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** Which input sources the product supports and which are explicitly out of scope. A product scoping decision, not a technical filter.

- Supported input source: the Assembler’s package output for this automated quality gate. The Validator “runs 6 binary checks” on the incoming package and “failed packages loop back to the Assembler with specific error messages.”
- In scope: a package that is intended to be delivered only after it is “valid, parseable JSON” and matches the “v3.0 canonical schema exactly (15 keys).”
- Out of scope: any package that does not satisfy the six required checks, including missing `governance.federal`, missing `governance.state_mandates`, fewer than 3 `medical_necessity.postnatal_wes_wgs_criteria.criteria` items, missing `prior_authorization.pa_s` with non-empty `submission_method`, or empty `data_quality.research_gaps`.
- User-facing behavior for unsupported sources: the package is not delivered; it is returned to the Assembler with “specific error messages.”

### 35. Output Schema

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Exact structure, format, and content requirements for every output this agent produces. Downstream systems depend on this contract.

- **Output type:** A single validation result for the submitted package, representing whether the package passes the Validator’s 6 binary checks.
- **Contracted content:** The output must indicate the outcome of each of the six checks exactly as defined in the source:
  1. `JSON parse` — “File is valid, parseable JSON”
  2. `Schema keys` — “Top-level key set matches v3.0 canonical schema exactly (15 keys)”
  3. `Governance` — “`governance.federal` has ≥1 entry AND `governance.state_mandates` has ≥1 entry”
  4. `Medical necessity` — “`medical_necessity.postnatal_wes_wgs_criteria.criteria` has ≥3 items”
  5. `PA routing` — “`prior_authorization.pa_s` has ≥1 entry with non-empty `submission_method`”
  6. `Data quality` — “`data_quality.research_gaps` is non-empty”
- **Pass/fail semantics:** “no partial credit.” Each check is binary, and “A package is not delivered until all 6 checks pass.”
- **Failure handling:** Failed packages “loop back to the Assembler with specific error messages.”
- **Schema structure:** NOT_IN_SOURCE

### 36. Rejection Rules

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** How and when the agent declines to produce output. Defines the user experience of rejection: what the user sees, why, and what they can do next.

- Reject any package that fails one of the 6 binary checks; there is “no partial credit,” and “failed packages loop back to the Assembler with specific error messages.”
- User-facing rejection behavior: the package is not delivered until all 6 checks pass.
- Rejection triggers:
  - JSON parse fails: “File is valid, parseable JSON” is not met.
  - Schema keys fail: top-level key set does not “match v3.0 canonical schema exactly (15 keys).”
  - Governance fails: `governance.federal` has fewer than 1 entry or `governance.state_mandates` has fewer than 1 entry.
  - Medical necessity fails: `medical_necessity.postnatal_wes_wgs_criteria.criteria` has fewer than 3 items.
  - PA routing fails: `prior_authorization.pa_s` has no entry with non-empty `submission_method`.
  - Data quality fails: `data_quality.research_gaps` is empty.
- Recovery path: return the failed package to the Assembler with the specific error message for the failed check(s).
