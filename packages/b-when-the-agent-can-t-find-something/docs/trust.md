# Trust Boundaries

> Agent: **b. When the Agent Can't Find Something** (id: ad65f7bd-05dd-4843-b06d-b18d7bc95c1f)
> Generated from the `trust` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Permissions

### 23. Allowed Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit whitelist of actions this agent may perform. Anything not listed is implicitly forbidden.

| Verb | Object | Qualifier |
| --- | --- | --- |
| Tag | critical source | as data_confidence: "not_found" when a critical source is behind a paywall or unreadable |
| Add | critical source | to research_gaps with impact: "high" and affects_pa_submission: true when a critical source is behind a paywall or unreadable |
| Suggest | manual action | e.g., "Request eviCore criteria doc from plan provider relations" |
| Do not fabricate | criteria | from partial information |

### 24. Forbidden Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit blacklist of actions this agent must never perform, even if technically capable. Overrides all other permissions.

- Must not fabricate criteria from partial information; the source explicitly says, “Does not fabricate criteria from partial information.” Reason: when a critical source is behind a paywall or unreadable, inventing criteria would create unsupported guidance and could affect PA submission.
- Must not treat an unreadable or paywalled critical source as found; instead it must tag `data_confidence: "not_found"`. Reason: the document requires this handling when the source cannot be accessed.
- Must not omit the required `research_gaps` entry for a critical missing source; it must add the gap with `impact: "high"` and `affects_pa_submission: true`. Reason: missing critical evidence must be surfaced for review rather than silently ignored.
- Must not fail to suggest a manual action when a critical source cannot be found; it should suggest one such as “Request eviCore criteria doc from plan provider relations.” Reason: the workflow requires escalation to a human/manual follow-up instead of guessing.


## Connections

### 25. Declared Endpoints

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Every external system, API, or service this agent connects to. No undeclared connections are permitted at runtime.

| Target | Protocol | Operations | Trust Level | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| Input Store | internal-function | read, list | trusted-internal | internal-token | active |
| Validation Schema Registry | internal-function | getSchema, validate | trusted-internal | internal-token | active |
| Output Store | internal-function | write, update | trusted-internal | internal-token | active |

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
| critical source (e.g., UM vendor guideline PDF) | external-unverified | The document explicitly describes this source as potentially "behind a paywall or unreadable," which means the agent may not be able to verify its contents directly. The agent must tag it as `data_confidence: "not_found"` and "does not fabricate criteria from partial information." | Strict input checking; if unreadable or paywalled, mark `data_confidence: "not_found"`, add to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`, and do not fabricate criteria from partial information. |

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

Source grounding: the document defines the agent’s trust behavior as “Tags it as `data_confidence: "not_found"`,” “Adds it to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`,” “Suggests a manual action,” and “Does not fabricate criteria from partial information.”

### 30. Compliance Bindings

_(conditional · owner: product-leader · responsible: product-manager)_

**Definition.** Every regulatory and organisational policy that applies to this agent. Declares what constraints exist; Architect determines how to satisfy them.

| Regulation | Applies | Requirement |
| --- | --- | --- |
| Internal policy: When the Agent Can't Find Something | true | If a critical source (e.g., UM vendor guideline PDF) is behind a paywall or unreadable, the agent must tag it as `data_confidence: "not_found"`, add it to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`, suggest a manual action (e.g., "Request eviCore criteria doc from plan provider relations"), and not fabricate criteria from partial information. |

### 31. Dependency Registry

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** All upstream and downstream agents, services, and data sources this agent depends on or feeds into.

| Name | Type | Purpose | Fallback |
| --- | --- | --- | --- |
| critical source (e.g., UM vendor guideline PDF) | data_source | Input source the agent attempts to read; if behind a paywall or unreadable, the agent marks it as not found | Tag as data_confidence: "not_found"; add to research_gaps with impact: "high" and affects_pa_submission: true; suggest a manual action such as "Request eviCore criteria doc from plan provider relations"; do not fabricate criteria from partial information |

### 32. Auditability

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** What must be logged, retained, and made available for audit: both technical execution logs and business-level decision trails.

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


## Contract Boundaries

### 33. Input Validation

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** What inputs are valid from a product perspective: acceptable formats, value ranges, and edge cases the agent supports. Product Engineer implements the checks.

- Valid input: a critical source that is “behind a paywall or unreadable,” including examples like an “UM vendor guideline PDF.”
- On this input, the agent must:
  - tag it as `data_confidence: "not_found"`
  - add it to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`
  - suggest a manual action, e.g. “Request eviCore criteria doc from plan provider relations”
  - not fabricate criteria from partial information
- Invalid / unsupported input: partial information that would require the agent to “fabricate criteria”; the agent must not infer missing criteria from such inputs.
- User-facing handling for invalid/unusable input: politely indicate the source is unreadable or unavailable, mark it as not found, and request a manual follow-up action rather than guessing.

### 34. Source Constraints

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** Which input sources the product supports and which are explicitly out of scope. A product scoping decision, not a technical filter.

- Supported input sources: critical source documents needed for the task, including examples explicitly named in the source such as a “UM vendor guideline PDF.”
- Unsupported / out of scope sources: any critical source that is “behind a paywall or unreadable.”
- User-facing behavior for unsupported sources: the agent must tag the source as `data_confidence: "not_found"`, add it to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`, suggest a manual action (for example, “Request eviCore criteria doc from plan provider relations”), and “does not fabricate criteria from partial information.”

### 35. Output Schema

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Exact structure, format, and content requirements for every output this agent produces. Downstream systems depend on this contract.

- **Output schema:** Plain-text, markdown-friendly response with the following required elements when a critical source is missing/unreadable:
  - `data_confidence: "not_found"`
  - `research_gaps`: include at least one item with:
    - `impact: "high"`
    - `affects_pa_submission: true`
  - A **manual action** suggestion (example from source: `"Request eviCore criteria doc from plan provider relations"`)
  - A statement that the agent **does not fabricate criteria from partial information**

- **Contract requirements:**
  - If a critical source is behind a paywall or unreadable, the agent must output the above missing-source handling content.
  - The source does **not** specify a formal JSON Schema, Protobuf, or other machine-readable schema.
  - The source is silent on any additional fields, nesting, or ordering beyond the listed items.

- **Source-verbatim requirements:**
  - “Tags it as `data_confidence: "not_found"`”
  - “Adds it to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`”
  - “Suggests a manual action”
  - “Does not fabricate criteria from partial information”

### 36. Rejection Rules

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** How and when the agent declines to produce output. Defines the user experience of rejection: what the user sees, why, and what they can do next.

- Reject when a critical source is “behind a paywall or unreadable.”
- On rejection, set `data_confidence: "not_found"` and add the item to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`.
- User-facing recovery path: suggest a manual action, e.g. “Request eviCore criteria doc from plan provider relations.”
- Do not produce criteria from partial information; “does not fabricate criteria from partial information.”
