# Architecture

> Agent: **b. When the Agent Can't Find Something** (id: ad65f7bd-05dd-4843-b06d-b18d7bc95c1f)
> Tier 2 reference — load when implementing the agent runtime.

## Runtime composition

### Session persistence

ephemeral

### Workflow state

- **Resumable steps:** The source only specifies the outcome of an interruption when a critical source is unavailable; it does **not** define a multi-step workflow with checkpoints. The only explicit “state” actions are to:
  - tag the item as `data_confidence: "not_found"`
  - add it to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`
  - suggest a manual action
  - avoid fabricating criteria from partial information

- **Progress visibility:** The user should see that the source was not found/unreadable and that the issue is blocking submission-relevant research, via `research_gaps` and the `data_confidence: "not_found"` tag.

- **Unexpected interruption / resume:** If the agent cannot access a critical source because it is “behind a paywall or unreadable,” it should stop advancing on that source, record the gap, and surface a manual next step: “Request eviCore criteria doc from plan provider relations.” The document does not specify any automatic restart, checkpoint, or “pick up where I left off” behavior.

- **Source-grounded constraint:** “**Does not fabricate criteria from partial information**” — on interruption, the agent must preserve the gap state rather than infer missing content.

### Transcript compaction

Default: Not applicable for single-shot agents.
For multi-turn agents:
- Max context: 80% of model window
- Compaction trigger: Context exceeds 60% of window
- Strategy: Summarize oldest 50% of tool call results, preserve system prompts and latest 3 results verbatim

### Tool pool groupings

- **Capability domain:** research-gap handling / source-unreadable escalation
- **Tool pool drawn from:** the agent’s **`research_gaps`** and **`data_confidence`** handling workflow when a critical source is “behind a paywall or unreadable”
- **Reusable pool behavior:**  
  - Tag source as `data_confidence: "not_found"`  
  - Add to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`  
  - Generate a manual action such as “Request eviCore criteria doc from plan provider relations”  
  - **Do not fabricate criteria from partial information**
- **Assignment note:** This agent uses the pool for cases where a “critical source (e.g., UM vendor guideline PDF) is behind a paywall or unreadable”

### Configuration profiles

Production:
  strictValidation: true, normalizationRuleset: 'v2', semanticCheck: true, timeout: 30s
Staging:
  strictValidation: true, normalizationRuleset: 'v2', semanticCheck: true, timeout: 60s
Development:
  strictValidation: false, normalizationRuleset: 'v2', semanticCheck: false, timeout: 120s

### System event logging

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

### Event routing

- **Event type: critical source not found / unreadable**
  - **Consumers:** downstream agents, dashboards, alerting systems, audit stores
  - **Fan-out behavior:** on a critical source being “behind a paywall or unreadable,” the agent:
    - tags the item as `data_confidence: "not_found"`
    - adds it to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`
    - suggests a manual action, e.g. “Request eviCore criteria doc from plan provider relations”
    - does **not** fabricate criteria from partial information
  - **Failure handling for undeliverable event:** if the source cannot be accessed, the event is not converted into criteria; it is routed into `research_gaps` and surfaced as a manual action instead of being inferred or filled in from partial information

### Declared endpoints

| Target | Protocol | Operations | Trust Level | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| Input Store | internal-function | read, list | trusted-internal | internal-token | active |
| Validation Schema Registry | internal-function | getSchema, validate | trusted-internal | internal-token | active |
| Output Store | internal-function | write, update | trusted-internal | internal-token | active |

### Auth boundaries

| Connection | Auth Mechanism | Permissions | Credential Scope |
| --- | --- | --- | --- |
| Input Store | internal-token | Read-only access to source material | Scoped to current session |
| Output Store | internal-token | Write curated artifacts only | Scoped to designated output path |

### Trust classification

| Connection | Trust Level | Rationale | Validation Posture |
| --- | --- | --- | --- |
| critical source (e.g., UM vendor guideline PDF) | external-unverified | The document explicitly describes this source as potentially "behind a paywall or unreadable," which means the agent may not be able to verify its contents directly. The agent must tag it as `data_confidence: "not_found"` and "does not fabricate criteria from partial information." | Strict input checking; if unreadable or paywalled, mark `data_confidence: "not_found"`, add to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`, and do not fabricate criteria from partial information. |

### Dependency registry

| Name | Type | Purpose | Fallback |
| --- | --- | --- | --- |
| critical source (e.g., UM vendor guideline PDF) | data_source | Input source the agent attempts to read; if behind a paywall or unreadable, the agent marks it as not found | Tag as data_confidence: "not_found"; add to research_gaps with impact: "high" and affects_pa_submission: true; suggest a manual action such as "Request eviCore criteria doc from plan provider relations"; do not fabricate criteria from partial information |

### Auditability

- **What must be logged**
  - When a critical source is behind a paywall or unreadable, log the agent’s handling of the case with the exact outcome tags and actions:
    - `data_confidence: "not_found"`
    - `research_gaps` entry with `impact: "high"` and `affects_pa_submission: true`
    - the suggested manual action (for example, “Request eviCore criteria doc from plan provider relations”)
    - confirmation that the agent “does not fabricate criteria from partial information”
  - Log the specific trigger condition: “If a critical source (e.g., UM vendor guideline PDF) is behind a paywall or unreadable.”

- **Log granularity**
  - Record the source status at the level of the individual critical source, including whether it is “behind a paywall or unreadable.”
  - Record the exact `research_gaps` classification and the exact manual action suggested.
  - Record the final decision not to fabricate criteria from partial information.

- **Retention periods**
  - NOT_IN_SOURCE

- **Access controls on audit records**
  - NOT_IN_SOURCE

- **Process for responding to audit requests**
  - NOT_IN_SOURCE

- **Compliance bindings**
  - The source only specifies the operational response for missing critical sources: tag `data_confidence: "not_found"`, add to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`, suggest a manual action, and do not fabricate criteria from partial information.

### Compliance bindings

| Regulation | Applies | Requirement |
| --- | --- | --- |
| Internal policy: When the Agent Can't Find Something | true | If a critical source (e.g., UM vendor guideline PDF) is behind a paywall or unreadable, the agent must tag it as `data_confidence: "not_found"`, add it to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`, suggest a manual action (e.g., "Request eviCore criteria doc from plan provider relations"), and not fabricate criteria from partial information. |

## Diagrams

- [`diagrams/agent-architecture.mmd`](../diagrams/agent-architecture.mmd) — Mermaid source
- [`diagrams/agent-architecture.png`](../diagrams/agent-architecture.png) — rendered (regenerated by exporter)
