# Tool Descriptions

> Agent: **Payer Intelligence Agent aka Input Agent** (id: c6e9d908-72bd-4670-abee-59959c211301)
> Generated from the `tools` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Tool Registry

### 10. Available Tools

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** The tools this agent needs to fulfil its mission, defined from a product requirements perspective. Architect reviews feasibility.

| Tool Name | Category | Version | Status | Purpose |
| --- | --- | --- | --- | --- |
| Payer table lookup | database | current | active | Clean and validate the single payer name input; if a match is found, read key details such as Primary Payor Group Name and state directly from the data. |
| Web search | search | current | active | Identify payer details when no match is found in the Payer table and assign a confidence level for user review and confirmation. |
| Historical claims data access | data source | current | active | Source CPT/PLA codes using the priority hierarchy, starting with historical claims data, and tag each code by source for traceability. |
| Client product catalog access | data source | current | active | Source CPT/PLA codes when historical claims data is insufficient, following the required priority hierarchy, and tag each code by source for traceability. |
| Manual review input | human-in-the-loop | current | active | Support manual review when CPT/PLA codes cannot be resolved from historical claims data or client product catalog, and when policy sources are flagged not_accessible for manual retrieval. |
| Policy source retrieval via Chrome direct page | browser | current | active | Retrieve applicable policy sources using the access_method chrome_direct_page for the research plan. |
| Policy source retrieval via Google AI Overview | search | current | active | Retrieve applicable policy sources using the access_method google_ai_overview for the research plan. |
| Uploaded document ingestion | document processing | current | active | Allow user-provided policy sources to be added through document upload (PDF, Word, scanned files) and support the access_method uploaded_pdf. |
| Policy/article URL entry | user input | current | active | Allow user to modify policy sources by entering a policy or article URL during Override (Modify Plan). |
| Copy-paste content ingestion | user input | current | active | Allow user to modify policy sources by copy-pasting policy content or excerpts during Override (Modify Plan). |
| Screenshot/image upload | document processing | current | active | Allow user to modify policy sources by uploading screenshots or images during Override (Modify Plan). |

### 11. Tool Descriptions

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Functional description of each registered tool: what it does, input/output contract, latency, and side effects.

- NOT_IN_SOURCE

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

- **Payer/identity resolution pool**
  - **Primary:** Payer table lookup and validation against the payer name
  - **Fallback:** Web search to identify payer details when “no match is found”
  - **Selection:** Use the Payer table first; if no match, “performs a web search to identify the payer details” and assigns a confidence level for user review

- **CPT/PLA code fetch pool**
  - **Primary:** Historical claims data
  - **Fallback:** Client product catalog
  - **Tertiary/manual:** Manual review if needed
  - **Selection:** Follow the stated priority hierarchy: “historical claims data, followed by client product catalog, and then manual review if needed”; each code is tagged by source (“claims, catalog, or manual”)

- **Payer attributes extraction pool**
  - **Primary:** Structured payer attribute capture from the validated payer record / plan inputs
  - **Selection:** Used to capture “payer type (eg. Medicaid MCO / IPA), state, parent organization, program (Medicaid / Medicare / Commercial) and fee model details (reimbursement type and pricing reference such as CAMMIS or CMS CLFS)”

- **Policy source identification pool**
  - **Primary:** Governance-hierarchy source discovery for the payer type
  - **Selection:** Builds the “full source list” dynamically for each payer and tags each source with:
    - **access_method:** `chrome_direct_page / google_ai_overview / uploaded_pdf / not_accessible`
    - **data_confidence:** `verified / high / inferred / not_found`
  - **Manual-retrieval branch:** Sources flagged `not_accessible` are added to a manual retrieval list with a suggested action

- **User confirmation / override pool**
  - **Primary:** Confirmation screen assembly and plan pause
  - **Selection:** Presents “payer attributes summary, resolved CPT/PLA code list with source tags, and the full research plan with access method and confidence” and waits for explicit approval before downstream work
  - **Override inputs supported:** “Document upload (PDF, Word, scanned files), Policy / article URL entry, Copy-paste of policy content or excerpts, Upload of screenshots or images”

- **Plan rebuild / rerun pool**
  - **Primary:** Step 2 restart and plan regeneration
  - **Selection:** On “Re-run,” the agent “restarts the process from Step 2 with updated inputs” and “rebuilds the plan from scratch”

### 14. Configuration Profiles

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Parameter sets and environment configurations for tool pools. Allows the same tool to behave differently by environment (dev, staging, prod).

Production:
  maxConcurrentAgents: 10, agentTimeout: 120s, stateCheckpointInterval: 30s
Staging:
  maxConcurrentAgents: 5, agentTimeout: 300s, stateCheckpointInterval: 10s
Development:
  maxConcurrentAgents: 2, agentTimeout: 600s, stateCheckpointInterval: 5s

### 15. Agent Type Bindings

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Mapping between this agent's archetype and the tool assemblies it is permitted to use. Prevents unauthorized tool access at the platform level.

| Tool Pool | Config Profile | Agent-Specific Overrides |
| --- | --- | --- |
| Orchestration species | production \| temperature: 0.05 (override for higher precision) | Deterministic planning layer; five sequential steps with one confirmation gate; no downstream policy work until user approves. Permitted tool use is limited to tools needed for payer name validation against the Payer table, web search when no match is found, CPT/PLA code sourcing from historical claims data, client product catalog, and manual review, and policy source identification with access_method tags (chrome_direct_page / google_ai_overview / uploaded_pdf / not_accessible) and data_confidence tags (verified / high / inferred / not_found). |


## Runtime Budget

### 16. Token Budget

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Maximum token consumption per invocation, per session, and per billing period. Prevents runaway cost and protects other tenants.

Per-call: N/A (orchestrator does not call LLMs directly)
Per-session: max 50,000 tokens across all child agent delegations
Daily budget: Inherited from child agent budgets
Alert at: 80% of session budget
Halt at: 100% of session budget

### 17. Session Persistence

_(conditional · owner: product-manager · responsible: architect)_

**Definition.** What state the user expects to survive across turns or sessions. Defines the product requirement for continuity. Architect designs the mechanism.

session

### 18. Workflow State

_(conditional · owner: product-manager · responsible: architect)_

**Definition.** The user's expectation of progress visibility and resumability in multi-step workflows. Defines what 'pick up where I left off' means.

- Workflow is a deterministic planning layer with “five sequential steps” and “one confirmation gate”; “no downstream policy work until the user approves.”
- Resumable steps:
  - Step 1 — Payer Name Input: if the payer name is cleaned/validated and a match is found, the agent reads details from the Payer table; if no match is found, it performs web search, assigns a confidence level, and asks the user to review and confirm before continuing.
  - Step 2 — CPT / PLA Code Fetch: codes are sourced by priority hierarchy (“historical claims data, followed by client product catalog, and then manual review if needed”) and each code is tagged by source for traceability.
  - Step 3 — Payer Attributes: captures payer type, state, parent organization, program, and fee model details.
  - Step 4 — Research Strategy: Source Identification: identifies applicable policy sources and tags each with access_method and data_confidence; sources flagged not_accessible are added to a manual retrieval list with a suggested action.
  - Step 5 — Confirmation Gate — User Review: presents the complete research plan and pauses until explicit user confirmation.
- Progress visibility shown to the user:
  - “payer attributes summary”
  - “resolved CPT/PLA code list with source tags”
  - “the full research plan with access method and confidence”
- Resume / interruption behavior:
  - On user “Approve,” the plan is finalized and passed to the Research Agent for execution.
  - On “Override (Modify Plan),” the user can add/edit/remove payer classification, CPT/PLA code list, and policy sources; “All dependent layers automatically updated.”
  - On “Re-run,” the process “restarts from Step 2 with updated inputs” and “rebuilds the plan from scratch.”
  - If interrupted before approval, the workflow resumes from the last completed step up to the confirmation gate; no downstream policy work begins until approval.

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
| payer_name_input.received | Step 1 — Payer Name Input begins and the agent takes the single input: the payer name | { payer_name, cleaned_payer_name, validation_status, matched_payer_table_record, primary_payor_group_name, state, confidence_level, timestamp } | User Interface, Progress Indicator |
| payer_name.validation_failed | The name is cleaned and validated against the Payer table and no match is found | { payer_name, cleaned_payer_name, validation_status, web_search_started, confidence_level, timestamp } | User Interface, Review Prompt |
| payer_details.resolved | If a match is found, the agent reads key details such as Primary Payor Group Name, state directly from the data; if no match is found, the agent performs a web search to identify the payer details | { payer_name, primary_payor_group_name, state, source_type, confidence_level, timestamp } | User Interface, Confirmation Gate |
| cpt_pla.codes_fetched | Step 2 — CPT / PLA Code Fetch completes using the priority hierarchy: historical claims data, client product catalog, then manual review if needed | { payer_name, cpt_pla_codes, code_source_tags, source_priority_used, timestamp } | User Interface, Confirmation Gate |
| payer_attributes.captured | Step 3 — Payer Attributes completes and the agent captures key payer attributes | { payer_type, state, parent_organization, program, fee_model_details, reimbursement_type, pricing_reference, timestamp } | User Interface, Confirmation Gate |
| policy_sources.identified | Step 4 — Research Strategy: Source Identification completes and the agent identifies all applicable policy sources, ordered by governance hierarchy | { payer_type, policy_sources, governance_hierarchy, access_method, data_confidence, timestamp } | User Interface, Confirmation Gate |
| policy_sources.manual_retrieval_listed | Sources flagged not_accessible are added to a manual retrieval list with a suggested action | { source_name, access_method, suggested_action, data_confidence, timestamp } | User Interface, Manual Retrieval Workflow |
| confirmation_gate.presented | Step 5 — Confirmation Gate — User Review begins and the agent presents the complete research plan and pauses | { payer_attributes_summary, resolved_cpt_pla_code_list, code_source_tags, research_plan, access_method, confidence, timestamp } | User Interface |
| confirmation_gate.approved | The user action is Approve, which finalizes the plan and passes it to the Research Agent for execution | { payer_attributes_summary, resolved_cpt_pla_code_list, research_plan, approval_status, timestamp } | Research Agent, User Interface |
| confirmation_gate.overridden | The user action is Override (Modify Plan), allowing add / edit / remove across all components and automatically updating dependent layers | { modified_components, payer_classification, cpt_pla_code_list, policy_sources, updated_dependent_layers, timestamp } | User Interface, Research Plan Builder |
| confirmation_gate.rerun_requested | The user action is Re-run, which restarts the process from Step 2 with updated inputs and rebuilds the plan from scratch | { updated_inputs, restart_step, rebuild_status, timestamp } | User Interface, Orchestration Engine |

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
Delivery: At-least-once with deduplication
Ordering: Per-workflow ordering guaranteed (session-based)
Dead-letter: Failed deliveries route to DLQ after 3 retries
Latency SLA: Events delivered within 500ms of emission
