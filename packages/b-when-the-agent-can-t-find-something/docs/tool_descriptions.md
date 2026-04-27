# Tool Descriptions

> Agent: **b. When the Agent Can't Find Something** (id: ad65f7bd-05dd-4843-b06d-b18d7bc95c1f)
> Generated from the `tools` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Tool Registry

### 10. Available Tools

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** The tools this agent needs to fulfil its mission, defined from a product requirements perspective. Architect reviews feasibility.

| Tool Name | Category | Version | Status | Purpose |
| --- | --- | --- | --- | --- |
| Research gaps tracker | data management | unknown | active | Adds unreadable or paywalled critical sources to research_gaps with impact: "high" and affects_pa_submission: true when the agent cannot find a source. |
| Data confidence tagger | data quality | unknown | active | Tags critical sources as data_confidence: "not_found" when a source is behind a paywall or unreadable. |
| Manual action suggester | workflow | unknown | active | Suggests a manual action such as "Request eviCore criteria doc from plan provider relations" when a critical source cannot be found. |
| Criteria fabrication guard | validation | unknown | active | Prevents the agent from fabricating criteria from partial information. |

### 11. Tool Descriptions

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Functional description of each registered tool: what it does, input/output contract, latency, and side effects.

- **No registered tools are specified in the source document.** The document only describes the agent’s behavior when a critical source is “behind a paywall or unreadable,” not any tool registry entries, tool names, inputs, outputs, latency, or side effects.
- **Tool-use behavior implied by the source:** when a critical source cannot be accessed, the agent should:
  - tag it as `data_confidence: "not_found"`
  - add it to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`
  - suggest a manual action such as “Request eviCore criteria doc from plan provider relations”
  - “does not fabricate criteria from partial information”

NOT_IN_SOURCE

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

- **Capability domain:** research-gap handling / source-unreadable escalation
- **Tool pool drawn from:** the agent’s **`research_gaps`** and **`data_confidence`** handling workflow when a critical source is “behind a paywall or unreadable”
- **Reusable pool behavior:**  
  - Tag source as `data_confidence: "not_found"`  
  - Add to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`  
  - Generate a manual action such as “Request eviCore criteria doc from plan provider relations”  
  - **Do not fabricate criteria from partial information**
- **Assignment note:** This agent uses the pool for cases where a “critical source (e.g., UM vendor guideline PDF) is behind a paywall or unreadable”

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
| Curation species | production | No agent-specific overrides stated in source. |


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

- **Resumable steps:** The source only specifies the outcome of an interruption when a critical source is unavailable; it does **not** define a multi-step workflow with checkpoints. The only explicit “state” actions are to:
  - tag the item as `data_confidence: "not_found"`
  - add it to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`
  - suggest a manual action
  - avoid fabricating criteria from partial information

- **Progress visibility:** The user should see that the source was not found/unreadable and that the issue is blocking submission-relevant research, via `research_gaps` and the `data_confidence: "not_found"` tag.

- **Unexpected interruption / resume:** If the agent cannot access a critical source because it is “behind a paywall or unreadable,” it should stop advancing on that source, record the gap, and surface a manual next step: “Request eviCore criteria doc from plan provider relations.” The document does not specify any automatic restart, checkpoint, or “pick up where I left off” behavior.

- **Source-grounded constraint:** “**Does not fabricate criteria from partial information**” — on interruption, the agent must preserve the gap state rather than infer missing content.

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
| data_confidence.not_found | When a critical source is behind a paywall or unreadable | {"data_confidence":"not_found"} | ["frontend UI","research gaps display"] |
| research_gaps.added | When the agent adds the source to research_gaps | {"impact":"high","affects_pa_submission":true} | ["frontend UI","research gaps display"] |
| manual_action.suggested | When the agent suggests a manual action | {"action":"Request eviCore criteria doc from plan provider relations"} | ["frontend UI","task list"] |
| criteria.not_fabricated | When partial information is available but the agent must not fabricate criteria | {"behavior":"Does not fabricate criteria from partial information"} | ["frontend UI","audit log"] |

### 21. System Event Logging

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Structured logs for every significant agent action: tool calls, decisions, state transitions, and errors. Foundation for observability and audit.

- **Structured logs:** The source specifies only the agent’s observable actions and outcomes when it cannot find a critical source. Log the following events as structured records:
  - `data_confidence: "not_found"` when a critical source is behind a paywall or unreadable
  - `research_gaps` entry creation with `impact: "high"` and `affects_pa_submission: true`
  - suggested manual action generation, e.g. `"Request eviCore criteria doc from plan provider relations"`
  - refusal to fabricate criteria from partial information (`"Does not fabricate criteria from partial information"`)

- **Log schema:** Capture at minimum:
  - `agent_name`: `"b. When the Agent Can't Find Something"`
  - `event_type`: one of `data_confidence_tagged`, `research_gap_added`, `manual_action_suggested`, `fabrication_prevented`
  - `source_status`: `"behind a paywall"` or `"unreadable"` when applicable
  - `data_confidence`: `"not_found"`
  - `research_gaps.impact`: `"high"`
  - `research_gaps.affects_pa_submission`: `true`
  - `manual_action`: the suggested next step
  - `decision`: `"does not fabricate criteria from partial information"`

- **Retention / observability / PII:** NOT_IN_SOURCE

- **Auditability alignment:** The source supports auditability by requiring the agent to record that it could not verify the source, to flag the gap as high impact, and to preserve the exact manual follow-up instead of inventing criteria.

### 22. Event Routing

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** How events are dispatched to consumers: downstream agents, dashboards, alerting systems, and audit stores.

- **Event type: critical source not found / unreadable**
  - **Consumers:** downstream agents, dashboards, alerting systems, audit stores
  - **Fan-out behavior:** on a critical source being “behind a paywall or unreadable,” the agent:
    - tags the item as `data_confidence: "not_found"`
    - adds it to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`
    - suggests a manual action, e.g. “Request eviCore criteria doc from plan provider relations”
    - does **not** fabricate criteria from partial information
  - **Failure handling for undeliverable event:** if the source cannot be accessed, the event is not converted into criteria; it is routed into `research_gaps` and surfaced as a manual action instead of being inferred or filled in from partial information
