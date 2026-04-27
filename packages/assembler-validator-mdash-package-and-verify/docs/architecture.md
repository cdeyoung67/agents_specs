# Architecture

> Agent: **Assembler + Validator &mdash; "Package and verify"** (id: c41dfb61-5287-43f3-8bc6-d83698de039a)
> Tier 2 reference — load when implementing the agent runtime.

## Runtime composition

### Session persistence

session

### Workflow state

- **Workflow stages and resumability**
  - **Assembler** is resumable at the package level. It produces four artifacts in order:
    1. `coverage_rules.json` from the v3.0 schema template
    2. `{payer}_coverage_policy.md`
    3. `policy_source_summaries.md`
    4. styled HTML versions of both markdown files using the standard CSS template
  - **Validator** is resumable after each full validation pass. It runs “**6 binary checks — no partial credit**” and returns specific error messages when a check fails.
  - A package is **not delivered until all 6 checks pass**.

- **Progress visibility**
  - The source explicitly exposes the workflow as two named phases: **“a. Assembler”** and **“b. Validator - [Automated - no human touch]”**.
  - Validation progress is visible as the set of six checks:
    1. JSON parse
    2. Schema keys
    3. Governance
    4. Medical necessity
    5. PA routing
    6. Data quality
  - Each check has a clear pass condition, so the user can see which gate failed and why.

- **Resume behavior after interruption or failure**
  - If validation fails, the package **“loop[s] back to the Assembler with specific error messages.”**
  - Resume means restarting from the **Assembler** with the Validator’s error messages applied, then rerunning the automated checks.
  - Because the Validator is described as binary and package-level, there is no partial delivery; the workflow resumes only after the last failed gate is corrected.

- **Delivery rule**
  - Final delivery occurs only when the package passes all checks: **“A package is not delivered until all 6 checks pass.”**

### Transcript compaction

- **Compaction trigger:** NOT_IN_SOURCE
- **Strategy:** NOT_IN_SOURCE
- **Preserve:** NOT_IN_SOURCE
- **Drop:** NOT_IN_SOURCE

### Tool pool groupings

- **Assembler pool**
  - **Primary capability:** package assembly for the PolicyStore deliverable after “the Research Agent completes its work and the human review checkpoint approves the findings.”
  - **Tools in pool:** populate `coverage_rules.json` from the v3.0 schema template; generate `{payer}_coverage_policy.md`; generate `policy_source_summaries.md`; convert both markdown files to styled HTML using the standard CSS template.
  - **Assigned use:** used by the **Assembler** stage to produce the “full PolicyStore package.”

- **Validator pool**
  - **Primary capability:** automated quality gate for package verification.
  - **Tools in pool:** JSON parse check; schema key validation against “v3.0 canonical schema exactly (15 keys)”; governance check; medical necessity check; PA routing check; data quality check.
  - **Assigned use:** used by the **Validator - [Automated - no human touch]** stage.
  - **Selection rule:** package is not delivered until “all 6 checks pass”; failed packages “loop back to the Assembler with specific error messages.”

- **PolicyStore package output pool**
  - **Primary capability:** final package artifacts.
  - **Tools in pool:** `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, styled HTML outputs.
  - **Assigned use:** the assembled deliverable that the Validator gates before delivery.

### Configuration profiles

Production:
  complianceRuleset: 'v3', hitlTimeout: 4h, qualitySummary: true, timeout: 30s
Staging:
  complianceRuleset: 'v3', hitlTimeout: 24h, qualitySummary: true, timeout: 60s
Development:
  complianceRuleset: 'v3-dev', hitlTimeout: none, qualitySummary: false, timeout: 120s

### System event logging

- **Log format:** Structured logs for every significant agent action, using **structured JSON**.
- **What to log:** 
  - **tool calls**
  - **decisions**
  - **state transitions**
  - **errors**
- **Agent-specific events to capture:** 
  - Assembler actions: populating `coverage_rules.json` from the v3.0 schema template; generating `{payer}_coverage_policy.md`; generating `policy_source_summaries.md`; converting both markdown files to styled HTML using the standard CSS template.
  - Validator actions: each of the **6 binary checks** and their outcomes; failed packages looping back to the Assembler with **specific error messages**.
- **Schema fields:** NOT_IN_SOURCE
- **Levels:** NOT_IN_SOURCE
- **Destination / observability integration:** NOT_IN_SOURCE
- **Retention period:** NOT_IN_SOURCE
- **PII handling:** NOT_IN_SOURCE
- **Auditability alignment:** The Validator is an **“Automated quality gate”** and “**A package is not delivered until all 6 checks pass**,” so logs should support traceability of package assembly and validation outcomes.

### Event routing

- **Event types**
  - **Package assembled**: emitted when the Assembler “produces the full PolicyStore package” after “the Research Agent completes its work and the human review checkpoint approves the findings.”
  - **Validation check passed / failed**: emitted by the Validator for each of the “6 binary checks — no partial credit.”
  - **Package delivered**: emitted only when “all 6 checks pass.”
  - **Package looped back**: emitted when a check fails and “Failed packages loop back to the Assembler with specific error messages.”

- **Consumers**
  - **Downstream agents**: the Assembler consumes Validator failure events because failed packages “loop back to the Assembler.”
  - **Audit store**: package lifecycle events should be retained for traceability of the “full PolicyStore package” and the “specific error messages.”
  - **Dashboards / alerting systems**: NOT_IN_SOURCE

- **Fan-out behavior**
  - Validator failure events fan out to the Assembler only, with the “specific error messages” attached.
  - Delivery is gated: “A package is not delivered until all 6 checks pass.”

- **Failure handling**
  - On any failed check, the package is not delivered and is routed back to the Assembler.
  - The source does not specify retries, dead-letter handling, or alternate consumers for undeliverable events.

### Declared endpoints

| Target | Protocol | Operations | Trust Level | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |

### Auth boundaries

| Connection | Auth Mechanism | Permissions | Credential Scope |
| --- | --- | --- | --- |
| Research Agent | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| human review checkpoint | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| Assembler | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| Validator | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |

### Trust classification

| Connection | Trust Level | Rationale | Validation Posture |
| --- | --- | --- | --- |
| Research Agent | internal-trusted | The Assembler runs only "after the Research Agent completes its work and the human review checkpoint approves the findings," and the Validator is part of the same internal package workflow. The source describes this as an internal handoff within the PolicyStore process, not an external system. | Light validation is sufficient for the handoff content itself; the package still undergoes the documented automated quality gate, but no additional endpoint-specific strict input checking is described in the source. |
| Human review checkpoint | internal-trusted | The source explicitly places the human review checkpoint inside the workflow: "After the Research Agent completes its work and the human review checkpoint approves the findings, the Assembler produces the full PolicyStore package." This is an internal approval step, not an external integration. | Light validation on the approval state is sufficient; the source does not describe any endpoint payload or external data exchange requiring strict input checking. |
| coverage_rules.json | internal-trusted | The Assembler "Populates `coverage_rules.json` from the v3.0 schema template," and the Validator checks that the file is valid JSON and matches the canonical schema exactly. This is a package artifact generated and consumed within the same internal workflow. | Strict schema and parse validation are required, as shown by the Validator's "JSON parse" and "Schema keys" checks. |
| {payer}_coverage_policy.md | internal-trusted | The Assembler "Generates `{payer}_coverage_policy.md` — narrative policy document mirroring the JSON in prose." This is an internally generated artifact derived from the package contents. | Validate that the markdown mirrors the JSON content and is successfully converted to styled HTML using the standard CSS template. |
| policy_source_summaries.md | internal-trusted | The Assembler "Generates `policy_source_summaries.md` — per-source deep dives on each citation," which is an internal documentation artifact produced as part of the package. | Check that per-source deep dives are present and aligned to the citations used in the package. |
| standard CSS template | internal-trusted | The Assembler "Converts both markdown files to styled HTML using the standard CSS template." This is an internal rendering dependency, not an external service. | Light validation of successful conversion and expected styling is sufficient; no endpoint-specific input checking is indicated. |

### Dependency registry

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

### Auditability

Every decision must log:
- Timestamp (ISO 8601)
- Agent ID and version
- Input reference (NOT content)
- Result and confidence
- Routing decision and reason

Retention: 7 years per SOC 2.
Format: Structured JSON to application logging service.

### Compliance bindings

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

## Diagrams

- [`diagrams/agent-architecture.mmd`](../diagrams/agent-architecture.mmd) — Mermaid source
- [`diagrams/agent-architecture.png`](../diagrams/agent-architecture.png) — rendered (regenerated by exporter)
