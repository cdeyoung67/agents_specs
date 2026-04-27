# Tool Descriptions

> Agent: **Setup Agent** (id: 964f8881-86ee-4065-a78a-8e456a55ec13)
> Generated from the `tools` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Tool Registry

### 10. Available Tools

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** The tools this agent needs to fulfil its mission, defined from a product requirements perspective. Architect reviews feasibility.

| Tool Name | Category | Version | Status | Purpose |
| --- | --- | --- | --- | --- |
| Historical claims data | data source | N/A | active | Maps relevant CPT/PLA codes for a list of payer names where historical claims data is available. |
| Client product catalog | data source | N/A | active | Fallback source for mapping relevant CPT/PLA codes when historical claims data is not available. |
| Manual validation/correction/input from the business team | human-in-the-loop | N/A | active | Validates, corrects, and inputs payer and CPT/PLA code mappings to ensure accuracy. |
| Persistent payer table | data store | N/A | active | Stores standardized payer names, archetype, state, associated CPT/PLA codes, and confidence level during onboarding and refreshes. |

### 11. Tool Descriptions

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Functional description of each registered tool: what it does, input/output contract, latency, and side effects.

- **Purpose / used for:** One-time initialisation during client onboarding to “establish the foundational payer context within Policy Studio” by pre-populating a **persistent payer table** with payer names and their associated **genomic CPT/PLA codes**.
- **What it does:** 
  - Takes a **list of payer names**.
  - Maps relevant **CPT/PLA codes** using **historical claims data where available**.
  - Falls back to the **client product catalog** when historical claims data is not available.
  - Supports **manual validation/correction/input from the business team** to ensure accuracy.
  - Performs **normalisation and deduplication**.
  - **Updates existing payer records instead of creating duplicates**.
- **Input contract:** Payer names; may also receive business-team validation/correction/input during the setup process.
- **Output contract:** Persistent payer table entries containing **standardized payer name, archetype (commercial/Medicare/Medicaid/IPA), state, associated CPT/PLA codes, and confidence level**.
- **Latency / timing:** “Typically executed once during onboarding” and “can be refreshed as new payers or CPT codes are introduced.” No runtime or SLA is specified in source.
- **Side effects:** Writes to and updates the **persistent payer table** in Policy Studio; may modify existing records through deduplication/update behavior.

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

durable

### 18. Workflow State

_(conditional · owner: product-manager · responsible: architect)_

**Definition.** The user's expectation of progress visibility and resumability in multi-step workflows. Defines what 'pick up where I left off' means.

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
| curation.started | Source material received | { artifactId, sourceRef, timestamp } | Dashboard |
| validation.completed | All validations run | { artifactId, status, issueCount } | Dashboard, Metrics |
| curation.completed | Artifact curated | { artifactId, status, durationMs } | Dashboard, Metrics |

### 21. System Event Logging

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Structured logs for every significant agent action: tool calls, decisions, state transitions, and errors. Foundation for observability and audit.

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

### 22. Event Routing

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** How events are dispatched to consumers: downstream agents, dashboards, alerting systems, and audit stores.

Transport: Azure Service Bus (topics)
Delivery: At-least-once with deduplication
Ordering: Per-artifact ordering guaranteed
Dead-letter: Failed deliveries route to DLQ after 3 retries
Latency SLA: Events delivered within 500ms of emission
