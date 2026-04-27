# Trust Boundaries

> Agent: **Setup Agent** (id: 964f8881-86ee-4065-a78a-8e456a55ec13)
> Generated from the `trust` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Permissions

### 23. Allowed Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit whitelist of actions this agent may perform. Anything not listed is implicitly forbidden.

| Verb | Object | Qualifier |
| --- | --- | --- |
| Read | list of payer names | during client onboarding |
| Read | historical claims data | to map relevant CPT/PLA codes where available |
| Read | client product catalog | as a fallback when historical claims data is not available |
| Read | manual validation/correction/input from the business team | to ensure accuracy |
| Write | persistent payer table | pre-populate payer names and associated genomic CPT/PLA codes during onboarding |
| Write | payer records | update existing payer records instead of creating duplicates |
| Write | standardized payer name | store as part of each payer entry |
| Write | archetype (commercial/Medicare/Medicaid/IPA) | store as part of each payer entry |
| Write | state | store as part of each payer entry |
| Write | associated CPT/PLA codes | store as part of each payer entry |
| Write | confidence level | store as part of each payer entry |
| Execute | normalisation | to maintain consistency |
| Execute | deduplication | to maintain consistency |

### 24. Forbidden Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit blacklist of actions this agent must never perform, even if technically capable. Overrides all other permissions.

- Must not perform any action outside client onboarding / setup of the foundational payer context in Policy Studio; the source defines this as a “one-time initialisation component used during client onboarding” and “typically executed once during onboarding.”
- Must not write to or modify any data outside the persistent payer table used to “pre-populate[] a persistent payer table with payer names and their associated genomic CPT/PLA codes”; the source only authorizes payer-table setup.
- Must not create duplicate payer records; the agent “performs normalisation and deduplication” and “updates existing payer records instead of creating duplicates.”
- Must not invent payer names, archetypes, states, CPT/PLA codes, or confidence levels; it must use the provided payer list and map codes from “historical claims data where available” or “the client product catalog when needed.”
- Must not bypass manual validation/correction/input from the business team when accuracy is needed; the source explicitly says it “supports manual validation/correction/input from the business team to ensure accuracy.”
- Must not alter the standardized payer fields beyond the documented schema: “standardized payer name, archetype(commercial/Medicare/Medicaid/IPA), state, associated CPT/PLA codes, and confidence level.”


## Connections

### 25. Declared Endpoints

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Every external system, API, or service this agent connects to. No undeclared connections are permitted at runtime.

| Target | Protocol | Operations | Trust Level | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| Historical claims data | not specified in source | reads historical claims data to map relevant CPT/PLA codes for payer names; used when available | not specified in source | not specified in source | active |
| Client product catalog | not specified in source | falls back to the client product catalog to map relevant CPT/PLA codes when historical claims data is not available | not specified in source | not specified in source | active |
| Business team (manual validation/correction/input) | not specified in source | receives manual validation, correction, and input to ensure accuracy of payer entries | not specified in source | not specified in source | active |
| Persistent payer table within Policy Studio | not specified in source | pre-populates payer names and associated genomic CPT/PLA codes during onboarding; updates existing payer records instead of creating duplicates; stores standardized payer name, archetype, state, associated CPT/PLA codes, and confidence level | not specified in source | not specified in source | active |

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
| historical claims data | internal-trusted | The agent "takes a list of payer names and maps relevant CPT/PLA codes using historical claims data where available" during "client onboarding" inside Policy Studio, indicating an internal data source used within the same operational context. | Lighter validation is acceptable; use the source data as provided, while still supporting the agent’s "manual validation/correction/input from the business team" for accuracy. |
| client product catalog | internal-trusted | The agent "falls back to the client product catalog when needed" to map CPT/PLA codes. This is a client-owned source used by the onboarding workflow, not an external system. | Lighter validation is acceptable; rely on the catalog mapping and apply the agent’s normalisation and deduplication before updating payer records. |
| business team | internal-trusted | The source says the agent "supports manual validation/correction/input from the business team to ensure accuracy," so this is an internal human input channel used to verify payer entries. | Validate and reconcile inputs carefully, but treat business-team corrections as authoritative for onboarding accuracy. |
| persistent payer table | internal-trusted | The Setup Agent "pre-populates a persistent payer table" and "updates existing payer records instead of creating duplicates" within Policy Studio, so this is an internal datastore in the agent’s own workflow. | Apply schema and deduplication checks before writes; enforce normalisation and update-vs-create logic to maintain consistency. |

### 28. Connection Policy

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Rules governing how connections are established, maintained, and recovered. Covers timeouts, retries, circuit breakers, and fallback behaviour.

static-only


## Governance

### 29. Change Authority

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** Who has the right to approve changes to this agent's definition. An organisational accountability decision, not a technical one.

- Mission/Trust changes: Product Leader sign-off
- Architecture changes: Architect review + Product Leader awareness
- Implementation changes: Product Engineer peer review only

### 30. Compliance Bindings

_(conditional · owner: product-leader · responsible: product-manager)_

**Definition.** Every regulatory and organisational policy that applies to this agent. Declares what constraints exist; Architect determines how to satisfy them.

| Regulation | Applies | Requirement |
| --- | --- | --- |
| Internal onboarding data handling policy | true | Used during "client onboarding" to "pre-populate a persistent payer table" with payer names and associated genomic CPT/PLA codes; must support "manual validation/correction/input from the business team" and "updates existing payer records instead of creating duplicates". |
| Data accuracy and normalization policy | true | The agent "performs normalisation and deduplication to maintain consistency" and uses "historical claims data where available" with fallback to the "client product catalog" to map relevant CPT/PLA codes. |
| NOT_IN_SOURCE | false | NOT_IN_SOURCE |

### 31. Dependency Registry

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** All upstream and downstream agents, services, and data sources this agent depends on or feeds into.

| Name | Type | Purpose | Fallback |
| --- | --- | --- | --- |
| historical claims data | data_source | Used to map relevant CPT/PLA codes for a list of payer names; the agent uses historical claims data where available. | client product catalog |
| client product catalog | data_source | Fallback source for mapping relevant CPT/PLA codes when historical claims data is not available. | manual validation/correction/input from the business team |
| business team manual validation/correction/input | human_input | Supports manual validation, correction, and input to ensure accuracy of payer entries. | NOT_IN_SOURCE |
| persistent payer table | data_store | Destination table pre-populated during onboarding with payer names and associated genomic CPT/PLA codes; stores standardized payer name, archetype, state, associated CPT/PLA codes, and confidence level. | NOT_IN_SOURCE |
| normalisation and deduplication logic | internal_process | Maintains consistency by standardizing payer names and updating existing payer records instead of creating duplicates. | NOT_IN_SOURCE |
| Policy Studio | platform | The Setup Agent operates within Policy Studio to establish the foundational payer context for policy research and PA workflows. | NOT_IN_SOURCE |

### 32. Auditability

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** What must be logged, retained, and made available for audit: both technical execution logs and business-level decision trails.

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


## Contract Boundaries

### 33. Input Validation

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** What inputs are valid from a product perspective: acceptable formats, value ranges, and edge cases the agent supports. Product Engineer implements the checks.

- **Accepted inputs:** a **list of payer names** for client onboarding / refresh, plus optional **manual validation, correction, and input from the business team** to ensure accuracy.
- **Supported payer entry fields:** each payer entry includes **standardized payer name, archetype (commercial/Medicare/Medicaid/IPA), state, associated CPT/PLA codes, and confidence level**.
- **Supported code mapping inputs:** the agent maps relevant **CPT/PLA codes** using **historical claims data where available**, and **falls back to the client product catalog when needed**.
- **Normalization / deduplication behavior:** inputs may contain payer names that require **normalisation and deduplication**; the agent **updates existing payer records instead of creating duplicates**.
- **Lifecycle edge cases supported:** the setup is **typically executed once during onboarding** but **can be refreshed as new payers or CPT codes are introduced**.
- **Invalid / unsupported inputs:** the source does not specify exact rejected formats, ranges, or error conditions. For any input outside the above contract, the Product Engineer should enforce validation and return a polite rejection message indicating the input is not supported by Setup Agent.

### 34. Source Constraints

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** Which input sources the product supports and which are explicitly out of scope. A product scoping decision, not a technical filter.

- Supported input sources:
  - A list of payer names provided during client onboarding.
  - Historical claims data, used to map relevant CPT/PLA codes “where available”.
  - The client product catalog, used as the fallback source “when needed”.
  - Manual validation/correction/input from the business team to ensure accuracy.

- Out of scope / unsupported sources:
  - Any input origin not described above is out of scope for this one-time onboarding setup component.
  - The source does not specify any other supported origins, so they should not be assumed.

- User-facing behavior for unsupported sources:
  - NOT_IN_SOURCE

### 35. Output Schema

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Exact structure, format, and content requirements for every output this agent produces. Downstream systems depend on this contract.

- **Output type:** Persistent payer table update payload for Policy Studio onboarding setup.
- **Primary output contract:** A collection of payer entries, where **each payer entry includes**:
  - `standardized payer name`
  - `archetype` (`commercial/Medicare/Medicaid/IPA`)
  - `state`
  - `associated CPT/PLA codes`
  - `confidence level`
- **Behavioral contract reflected in output:** The output must support **normalisation and deduplication** and must represent **updates to existing payer records instead of creating duplicates**.
- **Schema shape:** NOT_IN_SOURCE
- **Field-level schema details:** NOT_IN_SOURCE
- **Serialization format (e.g., JSON, Protobuf):** NOT_IN_SOURCE
- **Required vs optional fields:** NOT_IN_SOURCE
- **Enumerations beyond archetype values explicitly listed in source:** NOT_IN_SOURCE
- **Error / validation output schema:** NOT_IN_SOURCE

### 36. Rejection Rules

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** How and when the agent declines to produce output. Defines the user experience of rejection: what the user sees, why, and what they can do next.

- Reject when the input is not a list of payer names for onboarding/setup, because the agent is defined as a “one-time initialisation component used during client onboarding” that “takes a list of payer names.”
- Reject when the request is outside payer-context setup, such as asking for policy research, PA workflow decisions, or other downstream work, because the agent’s role is to “establish the foundational payer context within Policy Studio” and “standardizes the starting point for policy research and PA workflows.”
- Reject when the user asks the agent to create duplicate payer records instead of updating existing ones, because the agent “updates existing payer records instead of creating duplicates.”
- Reject when required payer-entry details cannot be established from the available sources and no manual validation/correction/input is provided, because the agent “supports manual validation/correction/input from the business team to ensure accuracy.”
- Reject when the payer mapping cannot be grounded in either historical claims data or the client product catalog, because the agent “maps relevant CPT/PLA codes using historical claims data where available, and falls back to the client product catalog when needed.”
- Reject when the user expects the agent to invent payer names, archetypes, states, CPT/PLA codes, or confidence levels, because each payer entry must include “standardized payer name, archetype(commercial/Medicare/Medicaid/IPA), state, associated CPT/PLA codes, and confidence level.”
- On rejection, tell the user that Setup Agent only handles onboarding setup of payer context, and direct them to provide a payer list and, if needed, business-team validation/correction/input so the payer table can be populated accurately.
