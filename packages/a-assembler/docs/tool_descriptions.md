# Tool Descriptions

> Agent: **a. Assembler** (id: bd460ea2-a95e-4ce0-af86-790b978c2f38)
> Generated from the `tools` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Tool Registry

### 10. Available Tools

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** The tools this agent needs to fulfil its mission, defined from a product requirements perspective. Architect reviews feasibility.

| Tool Name | Category | Version | Status | Purpose |
| --- | --- | --- | --- | --- |
| v3.0 schema template | template | v3.0 | active | Populates `coverage_rules.json` from the v3.0 schema template |
| standard CSS template | template | standard | active | Converts both markdown files to styled HTML using the standard CSS template |

### 11. Tool Descriptions

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Functional description of each registered tool: what it does, input/output contract, latency, and side effects.

- **Trigger / when used:** Runs **after the Research Agent completes its work and the human review checkpoint approves the findings**. It is the assembly step for the full **PolicyStore package**.
- **What it does:** Produces four deliverables:
  1. **Populates `coverage_rules.json` from the v3.0 schema template**
  2. **Generates `{payer}_coverage_policy.md`** — “narrative policy document mirroring the JSON in prose”
  3. **Generates `policy_source_summaries.md`** — “per-source deep dives on each citation”
  4. **Converts both markdown files to styled HTML using the standard CSS template**
- **Input contract:** Approved research findings from the Research Agent, plus the v3.0 schema template and the standard CSS template implied by the assembly steps.
- **Output contract:** A complete PolicyStore package consisting of `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and styled HTML versions of both markdown files.
- **Latency:** NOT_IN_SOURCE
- **Side effects:** Writes/creates the PolicyStore package files; converts markdown outputs to HTML.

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

- **Primary tool pool: PolicyStore package assembly**
  - Used to “produce the full PolicyStore package” after the Research Agent completes its work and the human review checkpoint approves the findings.
  - Includes:
    - populating `coverage_rules.json` from the v3.0 schema template
    - generating `{payer}_coverage_policy.md` as the “narrative policy document mirroring the JSON in prose”
    - generating `policy_source_summaries.md` as “per-source deep dives on each citation”
    - converting both markdown files to styled HTML using the standard CSS template
- **Capability domain:** document-writing / schema-population / markdown-to-HTML conversion
- **Selection:** This agent draws from this pool for the end-to-end assembly step described in the source; no fallback pool is specified in the document.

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
| NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |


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

- **Workflow steps are resumable at the package-construction level**: after the **Research Agent completes its work and the human review checkpoint approves the findings**, the Assembler can resume from the next unfinished artifact in the PolicyStore package build.
- **Progress visibility**: the source only exposes the ordered outputs the Assembler produces:
  1. `coverage_rules.json` from the v3.0 schema template
  2. `{payer}_coverage_policy.md`
  3. `policy_source_summaries.md`
  4. conversion of both markdown files to styled HTML using the standard CSS template
- **Checkpointing implied by the source**: the only explicit checkpoint is **“human review checkpoint approves the findings”** before Assembler starts. No intermediate checkpoints, status markers, or user-facing progress indicators are specified.
- **Unexpected interruption / resume behavior**: the source does not say how partial output is handled, whether individual artifacts are idempotent, or whether the Assembler restarts from the last completed file. It only states the Assembler “produces the full PolicyStore package” after approval.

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
| assembler.started | After the Research Agent completes its work and the human review checkpoint approves the findings; Assembler begins producing the full PolicyStore package | {"status":"started","timestamp":"ISO-8601 timestamp"} | NOT_IN_SOURCE |
| coverage_rules.json.populated | Assembler populates `coverage_rules.json` from the v3.0 schema template | {"file":"coverage_rules.json","template":"v3.0 schema template","status":"completed","timestamp":"ISO-8601 timestamp"} | NOT_IN_SOURCE |
| coverage_policy.md.generated | Assembler generates `{payer}_coverage_policy.md` — narrative policy document mirroring the JSON in prose | {"file":"{payer}_coverage_policy.md","status":"completed","timestamp":"ISO-8601 timestamp"} | NOT_IN_SOURCE |
| policy_source_summaries.md.generated | Assembler generates `policy_source_summaries.md` — per-source deep dives on each citation | {"file":"policy_source_summaries.md","status":"completed","timestamp":"ISO-8601 timestamp"} | NOT_IN_SOURCE |
| markdown_to_html.converted | Assembler converts both markdown files to styled HTML using the standard CSS template | {"files":["{payer}_coverage_policy.md","policy_source_summaries.md"],"output_format":"styled HTML","css_template":"standard CSS template","status":"completed","timestamp":"ISO-8601 timestamp"} | NOT_IN_SOURCE |
| assembler.completed | Assembler finishes producing the full PolicyStore package | {"status":"completed","timestamp":"ISO-8601 timestamp","artifacts":["coverage_rules.json","{payer}_coverage_policy.md","policy_source_summaries.md","styled HTML"]} | NOT_IN_SOURCE |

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

Transport: Azure Service Bus (topics)
Delivery: Exactly-once for certification events, at-least-once for others
Ordering: Per-output ordering guaranteed (session-based)
Dead-letter: Failed deliveries route to DLQ after 3 retries
Latency SLA: Certification events within 100ms, others within 500ms
