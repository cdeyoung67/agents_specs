# Tool Descriptions

> Agent: **b. Validator - [Automated - no human touch]** (id: ea8d8543-eb61-4c7d-bc24-9ee0ccfdc729)
> Generated from the `tools` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Tool Registry

### 10. Available Tools

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** The tools this agent needs to fulfil its mission, defined from a product requirements perspective. Architect reviews feasibility.

| Tool Name | Category | Version | Status | Purpose |
| --- | --- | --- | --- | --- |
| JSON parser | parser | v3.0 | active | Validates that the file is "valid, parseable JSON" for the JSON parse check. |
| Schema key validator | schema validator | v3.0 canonical schema | active | Checks that the "top-level key set matches v3.0 canonical schema exactly (15 keys)". |
| Governance presence checker | rule validator | v3.0 | active | Verifies that "governance.federal has ≥1 entry AND governance.state_mandates has ≥1 entry". |
| Medical necessity criteria checker | rule validator | v3.0 | active | Verifies that "medical_necessity.postnatal_wes_wgs_criteria.criteria has ≥3 items". |
| PA routing checker | rule validator | v3.0 | active | Verifies that "prior_authorization.pa_s has ≥1 entry with non-empty submission_method". |
| Data quality checker | rule validator | v3.0 | active | Verifies that "data_quality.research_gaps is non-empty". |

### 11. Tool Descriptions

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Functional description of each registered tool: what it does, input/output contract, latency, and side effects.

- **Tool: Validator quality gate**
  - **Used for:** automated package validation before delivery; “A package is not delivered until all 6 checks pass.”
  - **Input:** a package/file intended for delivery, expected to be valid JSON matching the “v3.0 canonical schema”
  - **Output:** pass/fail result for each of 6 binary checks, plus specific error messages for failed checks; failed packages “loop back to the Assembler with specific error messages”
  - **Checks performed (all binary, no partial credit):**
    1. **JSON parse** — “File is valid, parseable JSON”
    2. **Schema keys** — “Top-level key set matches v3.0 canonical schema exactly (15 keys)”
    3. **Governance** — `governance.federal` has ≥1 entry AND `governance.state_mandates` has ≥1 entry
    4. **Medical necessity** — `medical_necessity.postnatal_wes_wgs_criteria.criteria` has ≥3 items
    5. **PA routing** — `prior_authorization.pa_s` has ≥1 entry with non-empty `submission_method`
    6. **Data quality** — `data_quality.research_gaps` is non-empty
  - **Latency:** NOT_IN_SOURCE
  - **Side effects:** on failure, sends the package back to the Assembler with specific error messages; on success, allows delivery

### 12. Tool Versions

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Pinned version identifiers for each tool. Ensures reproducibility and safe, intentional upgrades.

Default policy: Pin to specific versions in production. Upgrades require testing in staging.
- LLM models: Pin to deployment version. Upgrade requires A/B test with >= 200 samples.
- SDKs/libraries: Pin to major version. Minor/patch auto-applied after CI passes.
- External APIs: Track latest GA. Pre-release tested in staging for 2 weeks.


## Tool Assemblies

### 13. Tool Pool Groupings

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Logical groupings of tools into reusable pools that can be assigned to agent types or workflow stages as a unit.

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

### 14. Configuration Profiles

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Parameter sets and environment configurations for tool pools. Allows the same tool to behave differently by environment (dev, staging, prod).

Production:
  strictValidation: true, normalizationRuleset: 'v2', semanticCheck: true, timeout: 30s
Staging:
  strictValidation: true, normalizationRuleset: 'v2', semanticCheck: true, timeout: 60s
Development:
  strictValidation: false, normalizationRuleset: 'v2', semanticCheck: false, timeout: 120s

### 15. Agent Type Bindings

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Mapping between this agent's archetype and the tool assemblies it is permitted to use. Prevents unauthorized tool access at the platform level.

| Tool Pool | Config Profile | Agent-Specific Overrides |
| --- | --- | --- |
| NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |


## Runtime Budget

### 16. Token Budget

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Maximum token consumption per invocation, per session, and per billing period. Prevents runaway cost and protects other tenants.

Per-call: max 4,000 input + 500 output tokens (semantic validation only)
Per-session: max 10,000 total tokens
Daily budget: $30/day (most operations are deterministic, not LLM)
Alert at: 80% of daily budget
Halt at: 100% of daily budget

### 17. Session Persistence

_(conditional · owner: product-manager · responsible: architect)_

**Definition.** What state the user expects to survive across turns or sessions. Defines the product requirement for continuity. Architect designs the mechanism.

ephemeral

### 18. Workflow State

_(conditional · owner: product-manager · responsible: architect)_

**Definition.** The user's expectation of progress visibility and resumability in multi-step workflows. Defines what 'pick up where I left off' means.

- **Workflow steps / resumability:** The Validator is a single automated quality-gate pass over a package with **6 binary checks — no partial credit**: **JSON parse**, **Schema keys**, **Governance**, **Medical necessity**, **PA routing**, and **Data quality**. The source does not describe intermediate checkpoints within the Validator itself; the only resumability behavior stated is that **“Failed packages loop back to the Assembler with specific error messages.”**
- **Progress visibility:** The user can expect visibility at the level of the six named checks and their pass/fail status, since each check has a defined pass condition. The source does not specify any UI progress indicator beyond these checks.
- **Unexpected interruption / resume behavior:** The source is silent on interruption handling, persistence, or “pick up where I left off” semantics. What is explicit is that **“A package is not delivered until all 6 checks pass.”** If validation fails, the package is returned to the Assembler with the specific error messages for the failed checks.

### 19. Transcript Compaction

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** Strategy for pruning long conversation transcripts to stay within context limits without discarding critical information.

Default: Not applicable for single-shot agents.
For multi-turn agents:
- Max context: 80% of model window
- Compaction trigger: Context exceeds 60% of window
- Strategy: Summarize oldest 50% of tool call results, preserve system prompts and latest 3 results verbatim


## Streaming & Events

### 20. Streaming Events

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** Real-time event emissions during agent execution: partial results, progress indicators, status updates. Required for responsive user interfaces.

| Event Name | Trigger | Payload Schema | Consumers |
| --- | --- | --- | --- |
| validation.started | Validator begins running the 6 binary checks | { timestamp, packageId, checkCount: 6, status: 'started' } | Frontend UI, Metrics |
| validation.check_passed | A single check passes among the 6 binary checks | { timestamp, packageId, checkName, passCondition, status: 'passed' } | Frontend UI, Metrics |
| validation.check_failed | A single check fails among the 6 binary checks | { timestamp, packageId, checkName, passCondition, errorMessage, status: 'failed' } | Frontend UI, Assembler |
| validation.completed | All 6 checks pass and the package is delivered | { timestamp, packageId, status: 'completed', delivered: true } | Frontend UI, Metrics |
| validation.looped_back | Failed packages loop back to the Assembler with specific error messages | { timestamp, packageId, status: 'looped_back', errorMessages } | Assembler, Frontend UI |

### 21. System Event Logging

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Structured logs for every significant agent action: tool calls, decisions, state transitions, and errors. Foundation for observability and audit.

Log format: Structured JSON
Fields per tool call: { agentId, toolName, startTime, duration_ms, tokenCount, status, errorCode }
Levels: INFO for success, WARN for degradation, ERROR for failures
Destination: Application Insights + Log Analytics
Retention: 90 days hot, 1 year cold

### 22. Event Routing

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** How events are dispatched to consumers: downstream agents, dashboards, alerting systems, and audit stores.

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
