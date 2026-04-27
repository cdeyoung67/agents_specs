# Architecture

> Agent: **b. Validator - [Automated - no human touch]** (id: ea8d8543-eb61-4c7d-bc24-9ee0ccfdc729)
> Tier 2 reference — load when implementing the agent runtime.

## Runtime composition

### Session persistence

ephemeral

### Workflow state

- **Workflow steps / resumability:** The Validator is a single automated quality-gate pass over a package with **6 binary checks — no partial credit**: **JSON parse**, **Schema keys**, **Governance**, **Medical necessity**, **PA routing**, and **Data quality**. The source does not describe intermediate checkpoints within the Validator itself; the only resumability behavior stated is that **“Failed packages loop back to the Assembler with specific error messages.”**
- **Progress visibility:** The user can expect visibility at the level of the six named checks and their pass/fail status, since each check has a defined pass condition. The source does not specify any UI progress indicator beyond these checks.
- **Unexpected interruption / resume behavior:** The source is silent on interruption handling, persistence, or “pick up where I left off” semantics. What is explicit is that **“A package is not delivered until all 6 checks pass.”** If validation fails, the package is returned to the Assembler with the specific error messages for the failed checks.

### Transcript compaction

Default: Not applicable for single-shot agents.
For multi-turn agents:
- Max context: 80% of model window
- Compaction trigger: Context exceeds 60% of window
- Strategy: Summarize oldest 50% of tool call results, preserve system prompts and latest 3 results verbatim

### Tool pool groupings

- **Primary pool: Validation / quality-gate checks**
  - The agent draws from a single reusable pool of six binary validation checks described in the source as an “automated quality gate.”
  - Capability domain: **data validation / schema validation / rule-based QA**
  - Included checks:
    1. **JSON parse** — “File is valid, parseable JSON”
    2. **Schema keys** — “Top-level key set matches v3.0 canonical schema exactly (15 keys)”
    3. **Governance** — “`governance.federal` has ≥1 entry AND `governance.state_mandates` has ≥1 entry”
    4. **Medical necessity** — “`medical_necessity.postnatal_wes_wgs_criteria.criteria` has ≥3 items”
    5. **PA routing** — “`prior_authorization.pa_s` has ≥1 entry with non-empty `submission_method`”
    6. **Data quality** — “`data_quality.research_gaps` is non-empty”
  - Selection: apply all six checks as a unit; “A package is not delivered until all 6 checks pass.”

- **Failure-handling pool: Assembler feedback / loopback**
  - Capability domain: **error reporting / workflow routing**
  - Use when any check fails: “Failed packages loop back to the Assembler with specific error messages.”
  - Selection: triggered on any failed binary check; no partial credit.

### Configuration profiles

Production:
  strictValidation: true, normalizationRuleset: 'v2', semanticCheck: true, timeout: 30s
Staging:
  strictValidation: true, normalizationRuleset: 'v2', semanticCheck: true, timeout: 60s
Development:
  strictValidation: false, normalizationRuleset: 'v2', semanticCheck: false, timeout: 120s

### System event logging

Log format: Structured JSON
Fields per tool call: { agentId, toolName, startTime, duration_ms, tokenCount, status, errorCode }
Levels: INFO for success, WARN for degradation, ERROR for failures
Destination: Application Insights + Log Analytics
Retention: 90 days hot, 1 year cold

### Event routing

- **Event types**
  - **Pass event:** emitted only when “**all 6 checks pass**” and “**A package is not delivered until all 6 checks pass**.”
  - **Fail event:** emitted when any check fails; “**Failed packages loop back to the Assembler with specific error messages**.”
  - **Check-level failure detail:** the failure payload should include the specific check and its message, grounded in the six named checks: **JSON parse, Schema keys, Governance, Medical necessity, PA routing, Data quality**.

- **Consumers**
  - **Assembler:** primary consumer for failed packages, because “**Failed packages loop back to the Assembler with specific error messages**.”
  - **Downstream delivery path:** successful packages are released only after validation, since “**A package is not delivered until all 6 checks pass**.”
  - **Audit / dashboard / alerting systems:** NOT_IN_SOURCE

- **Fan-out behavior**
  - The source defines a single explicit routing behavior: **failed packages loop back to the Assembler**.
  - No additional fan-out to multiple consumers is specified. NOT_IN_SOURCE for any broadcast, topic, or multi-consumer distribution.

- **Failure handling**
  - Validation is **binary**: “**6 binary checks — no partial credit**.”
  - On failure, the package is **not delivered** and is routed back to the Assembler with the relevant error message.
  - No dead-letter queue, retry policy, or undeliverable-event handling is specified. NOT_IN_SOURCE

### Declared endpoints

| Target | Protocol | Operations | Trust Level | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| Assembler (failed packages loop back to the Assembler with specific error messages) | NOT_IN_SOURCE | Receives failed packages and specific error messages; returns packages for rework after any of the 6 binary checks fail | internal | NOT_IN_SOURCE | active |

### Auth boundaries

| Connection | Auth Mechanism | Permissions | Credential Scope |
| --- | --- | --- | --- |
| Input Store | internal-token | Read-only access to source material | Scoped to current session |
| Output Store | internal-token | Write curated artifacts only | Scoped to designated output path |

### Trust classification

| Connection | Trust Level | Rationale | Validation Posture |
| --- | --- | --- | --- |
| Assembler | internal-trusted | The Validator is described as an internal automated quality gate in the same workflow: it "runs 6 binary checks" and "Failed packages loop back to the Assembler with specific error messages." This indicates the Assembler is a connected internal system in the same curation pipeline. | Strict input checking; enforce all 6 binary checks with no partial credit, and return specific error messages on failure. |

### Dependency registry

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

### Auditability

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

### Compliance bindings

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

## Diagrams

- [`diagrams/agent-architecture.mmd`](../diagrams/agent-architecture.mmd) — Mermaid source
- [`diagrams/agent-architecture.png`](../diagrams/agent-architecture.png) — rendered (regenerated by exporter)
