# Tool Descriptions

> Agent: **Assembler + Validator &mdash; "Package and verify"** (id: c41dfb61-5287-43f3-8bc6-d83698de039a)
> Generated from the `tools` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Tool Registry

### 10. Available Tools

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** The tools this agent needs to fulfil its mission, defined from a product requirements perspective. Architect reviews feasibility.

| Tool Name | Category | Version | Status | Purpose |
| --- | --- | --- | --- | --- |
| v3.0 schema template JSON writer | file generation | v3.0 | active | Populates `coverage_rules.json` from the v3.0 schema template. |
| Markdown policy document generator | file generation | NOT_IN_SOURCE | active | Generates `{payer}_coverage_policy.md` — narrative policy document mirroring the JSON in prose. |
| Policy source summaries generator | file generation | NOT_IN_SOURCE | active | Generates `policy_source_summaries.md` — per-source deep dives on each citation. |
| Markdown-to-styled-HTML converter | document conversion | NOT_IN_SOURCE | active | Converts both markdown files to styled HTML using the standard CSS template. |
| JSON parse validator | validation | NOT_IN_SOURCE | active | Checks that the package file is valid, parseable JSON. |
| Schema key validator | validation | v3.0 canonical schema | active | Verifies the top-level key set matches the v3.0 canonical schema exactly (15 keys). |
| Governance completeness validator | validation | NOT_IN_SOURCE | active | Checks that `governance.federal` has ≥1 entry and `governance.state_mandates` has ≥1 entry. |
| Medical necessity criteria validator | validation | NOT_IN_SOURCE | active | Checks that `medical_necessity.postnatal_wes_wgs_criteria.criteria` has ≥3 items. |
| PA routing validator | validation | NOT_IN_SOURCE | active | Checks that `prior_authorization.pa_s` has ≥1 entry with non-empty `submission_method`. |
| Data quality validator | validation | NOT_IN_SOURCE | active | Checks that `data_quality.research_gaps` is non-empty. |

### 11. Tool Descriptions

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Functional description of each registered tool: what it does, input/output contract, latency, and side effects.

- **Assembler**
  - **Used for:** After “the Research Agent completes its work and the human review checkpoint approves the findings,” it “produces the full PolicyStore package.”
  - **Input:** Approved research findings from the Research Agent; the package is built from the “v3.0 schema template.”
  - **Output:** 
    - `coverage_rules.json` populated from the v3.0 schema template
    - `{payer}_coverage_policy.md` — “narrative policy document mirroring the JSON in prose”
    - `policy_source_summaries.md` — “per-source deep dives on each citation”
    - Styled HTML versions of both markdown files, created by converting “both markdown files to styled HTML using the standard CSS template”
  - **Side effects:** Writes/overwrites the PolicyStore package files.
  - **Latency:** NOT_IN_SOURCE

- **Validator**
  - **Used for:** “An automated quality gate” that runs after assembly; “no human touch.”
  - **Input:** The assembled package, including `coverage_rules.json` and the generated policy documents.
  - **Output:** Binary pass/fail result for each of 6 checks, plus “specific error messages” when a package fails and loops back to the Assembler.
  - **Checks:** 
    1. **JSON parse** — “File is valid, parseable JSON”
    2. **Schema keys** — “Top-level key set matches v3.0 canonical schema exactly (15 keys)”
    3. **Governance** — `governance.federal` has “≥1 entry AND `governance.state_mandates` has ≥1 entry”
    4. **Medical necessity** — `medical_necessity.postnatal_wes_wgs_criteria.criteria` has “≥3 items”
    5. **PA routing** — `prior_authorization.pa_s` has “≥1 entry with non-empty `submission_method`”
    6. **Data quality** — `data_quality.research_gaps` is “non-empty”
  - **Side effects:** On failure, “Failed packages loop back to the Assembler with specific error messages.”
  - **Delivery rule:** “A package is not delivered until all 6 checks pass.”
  - **Latency:** NOT_IN_SOURCE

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

### 14. Configuration Profiles

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Parameter sets and environment configurations for tool pools. Allows the same tool to behave differently by environment (dev, staging, prod).

Production:
  complianceRuleset: 'v3', hitlTimeout: 4h, qualitySummary: true, timeout: 30s
Staging:
  complianceRuleset: 'v3', hitlTimeout: 24h, qualitySummary: true, timeout: 60s
Development:
  complianceRuleset: 'v3-dev', hitlTimeout: none, qualitySummary: false, timeout: 120s

### 15. Agent Type Bindings

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Mapping between this agent's archetype and the tool assemblies it is permitted to use. Prevents unauthorized tool access at the platform level.

| Tool Pool | Config Profile | Agent-Specific Overrides |
| --- | --- | --- |
| Assembler + Validator — "Package and verify" | production | Automated quality gate; runs 6 binary checks with no partial credit. Failed packages loop back to the Assembler with specific error messages. Package is not delivered until all 6 checks pass. |


## Runtime Budget

### 16. Token Budget

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Maximum token consumption per invocation, per session, and per billing period. Prevents runaway cost and protects other tenants.

Per-call: max 6,000 input + 1,000 output tokens (quality assessment only)
Per-session: max 15,000 total tokens
Daily budget: $50/day
Alert at: 80% of daily budget
Halt at: 100% of daily budget (queue remaining work, never skip compliance)

### 17. Session Persistence

_(conditional · owner: product-manager · responsible: architect)_

**Definition.** What state the user expects to survive across turns or sessions. Defines the product requirement for continuity. Architect designs the mechanism.

session

### 18. Workflow State

_(conditional · owner: product-manager · responsible: architect)_

**Definition.** The user's expectation of progress visibility and resumability in multi-step workflows. Defines what 'pick up where I left off' means.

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

### 19. Transcript Compaction

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** Strategy for pruning long conversation transcripts to stay within context limits without discarding critical information.

- **Compaction trigger:** NOT_IN_SOURCE
- **Strategy:** NOT_IN_SOURCE
- **Preserve:** NOT_IN_SOURCE
- **Drop:** NOT_IN_SOURCE


## Streaming & Events

### 20. Streaming Events

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** Real-time event emissions during agent execution: partial results, progress indicators, status updates. Required for responsive user interfaces.

| Event Name | Trigger | Payload Schema | Consumers |
| --- | --- | --- | --- |
| assembler.started | After the Research Agent completes its work and the human review checkpoint approves the findings; the Assembler begins producing the full PolicyStore package | {"payer":"{payer}","artifacts":["coverage_rules.json","{payer}_coverage_policy.md","policy_source_summaries.md","styled HTML versions of both markdown files"],"timestamp":"event timestamp"} | ["Frontend UI","Dashboard"] |
| assembler.artifact_generated | Assembler populates `coverage_rules.json` from the v3.0 schema template and generates the markdown and HTML deliverables | {"artifact_name":"coverage_rules.json \| {payer}_coverage_policy.md \| policy_source_summaries.md \| styled HTML","source":"v3.0 schema template","timestamp":"event timestamp"} | ["Frontend UI","Dashboard"] |
| validator.started | The Validator starts its automated quality gate after the Assembler produces the package | {"checks_total":6,"mode":"Automated - no human touch","timestamp":"event timestamp"} | ["Frontend UI","Dashboard","Metrics"] |
| validator.check_passed | One of the 6 binary checks passes | {"check_name":"JSON parse \| Schema keys \| Governance \| Medical necessity \| PA routing \| Data quality","pass_condition":"File is valid, parseable JSON \| Top-level key set matches v3.0 canonical schema exactly (15 keys) \| `governance.federal` has ≥1 entry AND `governance.state_mandates` has ≥1 entry \| `medical_necessity.postnatal_wes_wgs_criteria.criteria` has ≥3 items \| `prior_authorization.pa_s` has ≥1 entry with non-empty `submission_method` \| `data_quality.research_gaps` is non-empty","timestamp":"event timestamp"} | ["Frontend UI","Dashboard","Metrics"] |
| validator.check_failed | One of the 6 binary checks fails | {"check_name":"JSON parse \| Schema keys \| Governance \| Medical necessity \| PA routing \| Data quality","error_message":"specific error messages","loop_back_to":"Assembler","timestamp":"event timestamp"} | ["Frontend UI","Dashboard","Metrics"] |
| package.delivered | All 6 checks pass; the package is delivered | {"status":"all 6 checks pass","timestamp":"event timestamp"} | ["Frontend UI","Dashboard","Metrics"] |

### 21. System Event Logging

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Structured logs for every significant agent action: tool calls, decisions, state transitions, and errors. Foundation for observability and audit.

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

### 22. Event Routing

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** How events are dispatched to consumers: downstream agents, dashboards, alerting systems, and audit stores.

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
