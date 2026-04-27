# Architecture

> Agent: **Setup Agent** (id: 964f8881-86ee-4065-a78a-8e456a55ec13)
> Tier 2 reference — load when implementing the agent runtime.

## Runtime composition

### Session persistence

durable

### Workflow state

- **Workflow steps and resumability**
  - **Input payer list / onboarding setup**: resumable. The agent “takes a list of payer names” during “client onboarding” and is “typically executed once during onboarding but can be refreshed as new payers or CPT codes are introduced.”
  - **Map payer names to CPT/PLA codes**: resumable. It “maps relevant CPT/PLA codes using historical claims data where available, and falls back to the client product catalog when needed.”
  - **Manual validation/correction/input**: resumable. The agent “supports manual validation/correction/input from the business team to ensure accuracy.”
  - **Normalisation and deduplication**: resumable. The agent “performs normalisation and deduplication to maintain consistency.”
  - **Persist/update payer records**: resumable at the workflow level, with the write behavior being “updates existing payer records instead of creating duplicates.”

- **Progress visibility**
  - The source does not describe a user-facing progress UI, step-by-step status labels, or checkpoint indicators.
  - The only explicit progress-related outcome is the resulting payer entry content: “standardized payer name, archetype(commercial/Medicare/Medicaid/IPA), state, associated CPT/PLA codes, and confidence level.”

- **Unexpected interruption / resume behavior**
  - The source does not specify what happens on unexpected interruption, checkpointing, or exact “pick up where I left off” behavior.
  - The closest source-grounded resume expectation is that the setup “can be refreshed as new payers or CPT codes are introduced,” and that it “updates existing payer records instead of creating duplicates.”

### Transcript compaction

Default: Not applicable for single-shot agents.
For multi-turn agents:
- Max context: 80% of model window
- Compaction trigger: Context exceeds 60% of window
- Strategy: Summarize oldest 50% of tool call results, preserve system prompts and latest 3 results verbatim

### Tool pool groupings

- **Primary pool: payer-context setup tools**
  - Used to “**pre-populate a persistent payer table**” during “**client onboarding**”
  - Supports the core setup flow: “**takes a list of payer names and maps relevant CPT/PLA codes**”
  - Includes tools for “**normalisation and deduplication**” and for “**updates existing payer records instead of creating duplicates**”

- **Claims-to-code mapping pool**
  - Draws from “**historical claims data where available**” to map payer names to “**associated genomic CPT/PLA codes**”
  - Used when establishing the “**foundational payer context within Policy Studio**”

- **Product-catalog fallback pool**
  - Used when claims data is unavailable: “**falls back to the client product catalog when needed**”
  - Supports the same payer-to-code enrichment workflow as the claims-based pool

- **Manual validation/correction pool**
  - Includes tools for “**manual validation/correction/input from the business team**”
  - Used to “**ensure accuracy**” of payer names, archetype, state, CPT/PLA codes, and confidence level

- **Record-standardization pool**
  - Supports creation and maintenance of payer entries with “**standardized payer name, archetype (commercial/Medicare/Medicaid/IPA), state, associated CPT/PLA codes, and confidence level**”
  - Used to keep the payer table consistent across refreshes when “**new payers or CPT codes are introduced**”

### Configuration profiles

Production:
  strictValidation: true, normalizationRuleset: 'v2', semanticCheck: true, timeout: 30s
Staging:
  strictValidation: true, normalizationRuleset: 'v2', semanticCheck: true, timeout: 60s
Development:
  strictValidation: false, normalizationRuleset: 'v2', semanticCheck: false, timeout: 120s

### System event logging

- **Log scope:** Emit structured logs for every significant Setup Agent action during client onboarding and refreshes, including:
  - taking a list of payer names
  - mapping relevant CPT/PLA codes using historical claims data
  - falling back to the client product catalog
  - manual validation/correction/input from the business team
  - normalisation and deduplication
  - updating existing payer records instead of creating duplicates
- **Log schema:** Use structured JSON. Include, at minimum, fields that support audit of the agent’s core actions and outcomes, such as:
  - `agentName`: `"Setup Agent"`
  - `eventType`: e.g. `payer_mapping`, `catalog_fallback`, `manual_validation`, `normalisation`, `deduplication`, `record_update`, `error`
  - `payerName`
  - `archetype` (`commercial/Medicare/Medicaid/IPA`)
  - `state`
  - `cptPlaCodes`
  - `confidenceLevel`
  - `sourceUsed`: `historical claims data` or `client product catalog`
  - `action`: e.g. `pre-populated`, `updated existing payer record`, `deduplicated`
  - `status`: success / warning / failure
  - `errorCode` and `errorMessage` when applicable
  - `timestamp`
- **Decision and state logging:** Record when the agent:
  - uses historical claims data where available
  - falls back to the client product catalog when needed
  - accepts manual validation/correction/input from the business team
  - updates existing payer records instead of creating duplicates
- **Levels:** Use severity levels aligned to outcome:
  - `INFO` for successful onboarding/refresh actions
  - `WARN` for fallback to the client product catalog or manual correction/validation
  - `ERROR` for failures in mapping, normalisation, deduplication, or record updates
- **Retention / destination / observability:** NOT_IN_SOURCE
- **PII handling:** NOT_IN_SOURCE
- **Auditability alignment:** Logs must support the Setup Agent’s role in establishing the “foundational payer context” and maintaining consistency through “normalisation and deduplication,” so that changes to payer names, CPT/PLA codes, and confidence level are traceable.

### Event routing

Transport: Azure Service Bus (topics)
Delivery: At-least-once with deduplication
Ordering: Per-artifact ordering guaranteed
Dead-letter: Failed deliveries route to DLQ after 3 retries
Latency SLA: Events delivered within 500ms of emission

### Declared endpoints

| Target | Protocol | Operations | Trust Level | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| Historical claims data | not specified in source | reads historical claims data to map relevant CPT/PLA codes for payer names; used when available | not specified in source | not specified in source | active |
| Client product catalog | not specified in source | falls back to the client product catalog to map relevant CPT/PLA codes when historical claims data is not available | not specified in source | not specified in source | active |
| Business team (manual validation/correction/input) | not specified in source | receives manual validation, correction, and input to ensure accuracy of payer entries | not specified in source | not specified in source | active |
| Persistent payer table within Policy Studio | not specified in source | pre-populates payer names and associated genomic CPT/PLA codes during onboarding; updates existing payer records instead of creating duplicates; stores standardized payer name, archetype, state, associated CPT/PLA codes, and confidence level | not specified in source | not specified in source | active |

### Auth boundaries

| Connection | Auth Mechanism | Permissions | Credential Scope |
| --- | --- | --- | --- |
| Input Store | internal-token | Read-only access to source material | Scoped to current session |
| Output Store | internal-token | Write curated artifacts only | Scoped to designated output path |

### Trust classification

| Connection | Trust Level | Rationale | Validation Posture |
| --- | --- | --- | --- |
| historical claims data | internal-trusted | The agent "takes a list of payer names and maps relevant CPT/PLA codes using historical claims data where available" during "client onboarding" inside Policy Studio, indicating an internal data source used within the same operational context. | Lighter validation is acceptable; use the source data as provided, while still supporting the agent’s "manual validation/correction/input from the business team" for accuracy. |
| client product catalog | internal-trusted | The agent "falls back to the client product catalog when needed" to map CPT/PLA codes. This is a client-owned source used by the onboarding workflow, not an external system. | Lighter validation is acceptable; rely on the catalog mapping and apply the agent’s normalisation and deduplication before updating payer records. |
| business team | internal-trusted | The source says the agent "supports manual validation/correction/input from the business team to ensure accuracy," so this is an internal human input channel used to verify payer entries. | Validate and reconcile inputs carefully, but treat business-team corrections as authoritative for onboarding accuracy. |
| persistent payer table | internal-trusted | The Setup Agent "pre-populates a persistent payer table" and "updates existing payer records instead of creating duplicates" within Policy Studio, so this is an internal datastore in the agent’s own workflow. | Apply schema and deduplication checks before writes; enforce normalisation and update-vs-create logic to maintain consistency. |

### Dependency registry

| Name | Type | Purpose | Fallback |
| --- | --- | --- | --- |
| historical claims data | data_source | Used to map relevant CPT/PLA codes for a list of payer names; the agent uses historical claims data where available. | client product catalog |
| client product catalog | data_source | Fallback source for mapping relevant CPT/PLA codes when historical claims data is not available. | manual validation/correction/input from the business team |
| business team manual validation/correction/input | human_input | Supports manual validation, correction, and input to ensure accuracy of payer entries. | NOT_IN_SOURCE |
| persistent payer table | data_store | Destination table pre-populated during onboarding with payer names and associated genomic CPT/PLA codes; stores standardized payer name, archetype, state, associated CPT/PLA codes, and confidence level. | NOT_IN_SOURCE |
| normalisation and deduplication logic | internal_process | Maintains consistency by standardizing payer names and updating existing payer records instead of creating duplicates. | NOT_IN_SOURCE |
| Policy Studio | platform | The Setup Agent operates within Policy Studio to establish the foundational payer context for policy research and PA workflows. | NOT_IN_SOURCE |

### Auditability

- **What must be logged**
  - For each onboarding or refresh run, log the full execution trail of the **Setup Agent** as it “**takes a list of payer names and maps relevant CPT/PLA codes using historical claims data where available, and falls back to the client product catalog when needed**.”
  - Log each **manual validation/correction/input from the business team**.
  - Log each payer record change, including:
    - standardized payer name
    - archetype (“**commercial/Medicare/Medicaid/IPA**”)
    - state
    - associated CPT/PLA codes
    - confidence level
  - Log normalization and deduplication actions, including when the agent “**updates existing payer records instead of creating duplicates**.”
  - Log whether the mapping source was **historical claims data** or the **client product catalog**.
  - Log the refresh event when the setup is “**refreshed as new payers or CPT codes are introduced**.”

- **Log granularity**
  - Record audit entries at the **payer-entry level** and at the **decision/action level** for:
    - source selection (historical claims data vs. client product catalog)
    - manual business-team override
    - normalization
    - deduplication
    - update vs. create decision
  - Each audit record should include:
    - timestamp
    - Setup Agent run ID
    - agent version
    - payer name input reference
    - action taken
    - source used
    - resulting payer table change
    - confidence level
    - whether the record was updated or deduplicated
    - identity of the business team reviewer for manual input/correction
  - Do **not** rely on claims content as audit payload; retain references to the input list and source used.

- **Retention**
  - **NOT_IN_SOURCE**

- **Access controls on audit records**
  - **NOT_IN_SOURCE**

- **Audit request process**
  - **NOT_IN_SOURCE**

- **Compliance bindings**
  - The source does not specify any named compliance framework, retention period, or audit-access procedure for this agent.

### Compliance bindings

| Regulation | Applies | Requirement |
| --- | --- | --- |
| Internal onboarding data handling policy | true | Used during "client onboarding" to "pre-populate a persistent payer table" with payer names and associated genomic CPT/PLA codes; must support "manual validation/correction/input from the business team" and "updates existing payer records instead of creating duplicates". |
| Data accuracy and normalization policy | true | The agent "performs normalisation and deduplication to maintain consistency" and uses "historical claims data where available" with fallback to the "client product catalog" to map relevant CPT/PLA codes. |
| NOT_IN_SOURCE | false | NOT_IN_SOURCE |

## Diagrams

- [`diagrams/agent-architecture.mmd`](../diagrams/agent-architecture.mmd) — Mermaid source
- [`diagrams/agent-architecture.png`](../diagrams/agent-architecture.png) — rendered (regenerated by exporter)
