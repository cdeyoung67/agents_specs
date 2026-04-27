# Architecture

> Agent: **a. Assembler** (id: bd460ea2-a95e-4ce0-af86-790b978c2f38)
> Tier 2 reference — load when implementing the agent runtime.

## Runtime composition

### Session persistence

session

### Workflow state

- **Workflow steps are resumable at the package-construction level**: after the **Research Agent completes its work and the human review checkpoint approves the findings**, the Assembler can resume from the next unfinished artifact in the PolicyStore package build.
- **Progress visibility**: the source only exposes the ordered outputs the Assembler produces:
  1. `coverage_rules.json` from the v3.0 schema template
  2. `{payer}_coverage_policy.md`
  3. `policy_source_summaries.md`
  4. conversion of both markdown files to styled HTML using the standard CSS template
- **Checkpointing implied by the source**: the only explicit checkpoint is **“human review checkpoint approves the findings”** before Assembler starts. No intermediate checkpoints, status markers, or user-facing progress indicators are specified.
- **Unexpected interruption / resume behavior**: the source does not say how partial output is handled, whether individual artifacts are idempotent, or whether the Assembler restarts from the last completed file. It only states the Assembler “produces the full PolicyStore package” after approval.

### Transcript compaction

Default: Not applicable for single-shot agents.
For multi-turn agents:
- Max context: 80% of model window
- Compaction trigger: Context exceeds 60% of window
- Strategy: Summarize oldest 50% of tool call results, preserve system prompts and latest 3 results verbatim

### Tool pool groupings

- **Primary tool pool: PolicyStore package assembly**
  - Used to “produce the full PolicyStore package” after the Research Agent completes its work and the human review checkpoint approves the findings.
  - Includes:
    - populating `coverage_rules.json` from the v3.0 schema template
    - generating `{payer}_coverage_policy.md` as the “narrative policy document mirroring the JSON in prose”
    - generating `policy_source_summaries.md` as “per-source deep dives on each citation”
    - converting both markdown files to styled HTML using the standard CSS template
- **Capability domain:** document-writing / schema-population / markdown-to-HTML conversion
- **Selection:** This agent draws from this pool for the end-to-end assembly step described in the source; no fallback pool is specified in the document.

### Configuration profiles

Production:
  complianceRuleset: 'v3', hitlTimeout: 4h, qualitySummary: true, timeout: 30s
Staging:
  complianceRuleset: 'v3', hitlTimeout: 24h, qualitySummary: true, timeout: 60s
Development:
  complianceRuleset: 'v3-dev', hitlTimeout: none, qualitySummary: false, timeout: 120s

### System event logging

Log format: Structured JSON
Fields per tool call: { agentId, toolName, startTime, duration_ms, tokenCount, status, errorCode }
Levels: INFO for success, WARN for degradation, ERROR for failures
Destination: Application Insights + Log Analytics
Retention: 90 days hot, 1 year cold

### Event routing

Transport: Azure Service Bus (topics)
Delivery: Exactly-once for certification events, at-least-once for others
Ordering: Per-output ordering guaranteed (session-based)
Dead-letter: Failed deliveries route to DLQ after 3 retries
Latency SLA: Certification events within 100ms, others within 500ms

### Declared endpoints

| Target | Protocol | Operations | Trust Level | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |

### Auth boundaries

| Connection | Auth Mechanism | Permissions | Credential Scope |
| --- | --- | --- | --- |
| Research Agent / human review checkpoint | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |

### Trust classification

| Connection | Trust Level | Rationale | Validation Posture |
| --- | --- | --- | --- |
| Research Agent | internal-trusted | The Assembler operates only after the Research Agent completes its work and the human review checkpoint approves the findings, indicating an internal upstream dependency within the same workflow. | Lighter validation; accept approved outputs and perform basic schema/content checks against the v3.0 schema template. |
| Human review checkpoint | internal-trusted | The source describes a human review checkpoint that must approve the findings before the Assembler produces the PolicyStore package, placing it inside the same controlled process boundary. | Lighter validation; verify approval status and proceed with standard workflow checks. |
| v3.0 schema template | internal-trusted | The Assembler populates coverage_rules.json from the v3.0 schema template, which is an internal template used to generate the package artifacts. | Schema-check generated JSON against the v3.0 template. |
| {payer}_coverage_policy.md | internal-trusted | This markdown file is produced by the Assembler as part of the full PolicyStore package, so it is an internal generated artifact rather than an external system. | Validate that the narrative mirrors the JSON in prose and that required sections are present. |
| policy_source_summaries.md | internal-trusted | This markdown file is also generated by the Assembler as part of the package, making it an internal artifact within the same workflow. | Validate per-source deep dives on each citation and check consistency with source citations. |
| standard CSS template | internal-trusted | The Assembler converts both markdown files to styled HTML using the standard CSS template, indicating an internal styling asset used in the same package generation process. | Apply standard transformation checks to confirm HTML output uses the expected template. |

### Dependency registry

| Name | Type | Purpose | Fallback |
| --- | --- | --- | --- |
| Research Agent | agent | Upstream dependency: completes its work before a. Assembler runs; provides the findings that are then packaged into the PolicyStore output. | hard |
| human review checkpoint | human_checkpoint | Upstream dependency: must approve the findings before a. Assembler produces the full PolicyStore package. | hard |
| v3.0 schema template | schema_template | Used to populate `coverage_rules.json`. | hard |
| {payer}_coverage_policy.md | markdown_output | Downstream artifact generated by a. Assembler; the narrative policy document mirrors the JSON in prose. | hard |
| policy_source_summaries.md | markdown_output | Downstream artifact generated by a. Assembler; per-source deep dives on each citation. | hard |
| standard CSS template | css_template | Used to convert both markdown files to styled HTML. | hard |
| styled HTML | html_output | Downstream artifact produced from both markdown files using the standard CSS template. | hard |
| coverage_rules.json | json_output | Downstream artifact populated from the v3.0 schema template as part of the full PolicyStore package. | hard |
| PolicyStore package | package_output | Downstream deliverable produced by a. Assembler after Research Agent completion and human review approval. | hard |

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
| Human review checkpoint | true | The Assembler acts only "after the Research Agent completes its work and the human review checkpoint approves the findings" before producing the full PolicyStore package. |
| v3.0 schema template | true | "Populates `coverage_rules.json` from the v3.0 schema template". |
| {payer}_coverage_policy.md | true | Generates the narrative policy document, described as "mirroring the JSON in prose". |
| policy_source_summaries.md | true | Generates "per-source deep dives on each citation". |
| standard CSS template | true | Converts both markdown files to styled HTML "using the standard CSS template". |

## Diagrams

- [`diagrams/agent-architecture.mmd`](../diagrams/agent-architecture.mmd) — Mermaid source
- [`diagrams/agent-architecture.png`](../diagrams/agent-architecture.png) — rendered (regenerated by exporter)
