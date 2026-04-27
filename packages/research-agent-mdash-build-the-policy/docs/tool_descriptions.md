# Tool Descriptions

> Agent: **Research Agent &mdash; "Build the policy"** (id: 586b5bb5-0cf9-4310-b07f-74bf37fabc04)
> Generated from the `tools` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Tool Registry

### 10. Available Tools

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** The tools this agent needs to fulfil its mission, defined from a product requirements perspective. Architect reviews feasibility.

| Tool Name | Category | Version | Status | Purpose |
| --- | --- | --- | --- | --- |
| Web search / public web browser | research | active | active | Needed to perform the protocol’s repeated searches for plan type, parent company, state program, service area, PA vendor, provider services contacts, PA phone/fax, portal URL, state-specific genomic testing mandates, state Medicaid agency rules, plan-level and corporate policies, professional guidelines, CPT code coverage, billing rules, and appeal/timeline information. |
| Document/page reader | research | active | active | Needed to confirm which sources were actual page reads vs. AI overviews, and to extract specific details from plan, Medicaid, guideline, and policy pages for governance research, medical necessity criteria, PA process, and billing extras. |
| Claims data lookup | claims | active | active | Needed to cross-reference claims data for which CPT codes are billed to the payer, then determine per-code coverage status, prior authorization requirements, and setting/age restrictions. |
| Policy/guideline document retrieval | research | active | active | Needed to identify the UM vendor and specific guideline document, then extract postnatal criteria, prenatal criteria, exclusions, general requirements, and documentation checklist items from the governing medical necessity source. |
| Workflow/process mapping tool | operations | active | active | Needed to map the submission workflow for portal, phone, fax, and forms; determine whether two-tier PA applies; and capture waiver conditions, turnaround times, peer-to-peer review, and appeal levels/timelines. |
| Citation/source tracking | research | active | active | Needed to log which sources were actually read versus inferred from secondary sources, and to support the data quality assessment with per-section confidence ratings and research gaps sorted by PA impact. |

### 11. Tool Descriptions

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Functional description of each registered tool: what it does, input/output contract, latency, and side effects.

- **Tool registry status:** NOT_IN_SOURCE
- **Registered tools:** NOT_IN_SOURCE
- **Tool descriptions:** NOT_IN_SOURCE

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

- **Tool Pool Groupings**
  - **Research / web-retrieval pool**
    - Used for the agent’s core research workflow across all 8 steps: “Search for state-specific genomic testing mandates,” “Search state Medicaid agency rules,” “Find plan-level and corporate policies,” “Identify professional guidelines,” “Cross-reference claims data,” and “Research billing rules.”
    - This pool supports the agent’s repeated need to gather and verify source material for `plan_profile`, `governance`, `medical_necessity`, `prior_authorization`, `cpt_codes`, `coverage_pathways`, `claims_billing_extras`, and `data_quality`.
    - Source basis: “The Research Agent executes an 8-step protocol” and each step explicitly requires searching, finding, cross-referencing, or researching external information.
  - **Document-reading / source-verification pool**
    - Used where the protocol requires distinguishing “actual page reads vs. AI overviews” and documenting “which sources were actually read vs. inferred from secondary sources.”
    - Especially relevant to Step 2 (`governance`) and Step 8 (`data_quality`), where the agent must “Log which sources were actual page reads vs. AI overviews” and “Document which sources were actually read vs. inferred from secondary sources.”
    - Source basis: “Log which sources were actual page reads vs. AI overviews” and “Document which sources were actually read vs. inferred from secondary sources.”
  - **Structured extraction / schema-population pool**
    - Used to convert research findings into the v3.0 schema sections named in the protocol: `plan_profile`, `governance`, `medical_necessity`, `prior_authorization`, `cpt_codes`, `coverage_pathways`, `claims_billing_extras`, and `data_quality`.
    - This pool is the reusable assembly for turning gathered evidence into the required output sections.
    - Source basis: “Every step produces a specific section of the v3.0 schema.”
  - **Claims / code-crosswalk pool**
    - Used specifically for Step 5: “Cross-reference claims data for which codes are billed to this payer,” and for mapping “each code to a coverage pathway and PA.”
    - Also supports Step 6, where pathways combine “governance + medical necessity + eligible codes.”
    - Source basis: “Cross-reference claims data for which codes are billed to this payer” and “Map each code to a coverage pathway and PA.”
  - **Policy / medical-necessity analysis pool**
    - Used for Step 2 and Step 3, where the agent must identify mandates, rules, guidelines, criteria, exclusions, and documentation checklists.
    - Source basis: “Search for state-specific genomic testing mandates,” “Confirm EPSDT applicability,” “Identify professional guidelines the plan references,” and “Extract postnatal criteria… prenatal criteria, exclusions, and general requirements.”
  - **PA workflow / process-analysis pool**
    - Used for Step 4 to map “portal, phone, fax, forms,” identify “two-tier PA,” “PA waiver conditions,” “turnaround times,” “peer-to-peer review process,” and “appeal levels and timelines.”
    - Source basis: “Map the submission workflow” and the listed process elements.
  - **Billing / denial-analysis pool**
    - Used for Step 7 to research “billing rules (GTU, NCCI edits, claim formatting),” “fee schedules if accessible,” and “denial handling scenarios with recommended actions and legal citations.”
    - Source basis: “Billing Extras (secondary)” and the listed research tasks.
  - **Quality-assessment pool**
    - Used for Step 8 to assign “confidence ratings (verified / high / inferred / not_found)” and list “research gaps sorted by PA impact.”
    - Source basis: “Data Quality Assessment” and its required outputs.

### 14. Configuration Profiles

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Parameter sets and environment configurations for tool pools. Allows the same tool to behave differently by environment (dev, staging, prod).

Production:
  temperature: 0.1, max_tokens: 2000, search_top_k: 20, timeout: 30s
Staging:
  temperature: 0.1, max_tokens: 2000, search_top_k: 20, timeout: 60s
Development:
  temperature: 0.3, max_tokens: 4000, search_top_k: 50, timeout: 120s

### 15. Agent Type Bindings

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Mapping between this agent's archetype and the tool assemblies it is permitted to use. Prevents unauthorized tool access at the platform level.

| Tool Pool | Config Profile | Agent-Specific Overrides |
| --- | --- | --- |
| Research Agent | production | NOT_IN_SOURCE |


## Runtime Budget

### 16. Token Budget

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Maximum token consumption per invocation, per session, and per billing period. Prevents runaway cost and protects other tenants.

Per-call: max 8,000 input + 2,000 output tokens
Per-session: max 40,000 total tokens across all tool calls
Daily budget: $100/day across all invocations
Alert at: 80% of daily budget
Halt at: 100% of daily budget (queue remaining work)

### 17. Session Persistence

_(conditional · owner: product-manager · responsible: architect)_

**Definition.** What state the user expects to survive across turns or sessions. Defines the product requirement for continuity. Architect designs the mechanism.

session

### 18. Workflow State

_(conditional · owner: product-manager · responsible: architect)_

**Definition.** The user's expectation of progress visibility and resumability in multi-step workflows. Defines what 'pick up where I left off' means.

- **Workflow structure:** The agent follows an **“8-step protocol”** and “**Every step produces a specific section of the v3.0 schema**.” The steps are:
  1. **Plan Identification** → `plan_profile`
  2. **Governance Research** → `governance`
  3. **Medical Necessity Criteria** → `medical_necessity`
  4. **PA & Process** → `prior_authorization`
  5. **CPT Code Coverage** → `cpt_codes`
  6. **Coverage Pathways** → `coverage_pathways`
  7. **Billing Extras** → `claims_billing_extras`
  8. **Data Quality Assessment** → `data_quality`

- **Resumable steps / checkpoints:** The document does **not** explicitly define checkpointing, idempotency, or restart behavior. It only states that each step “**produces a specific section**” of the schema. No step is marked resumable or non-resumable in the source.

- **Progress indicators visible to the user:** The source implies progress can be shown as **step completion by section name** (for example, `plan_profile`, `governance`, `medical_necessity`, etc.), but it does **not** specify a UI progress bar, percentage, or status labels. The clearest source-backed indicator is the current step/section being produced.

- **Unexpected interruption / resume behavior:** **NOT_IN_SOURCE**

- **Source-grounded summary:** The only explicit workflow visibility in the document is the ordered 8-step protocol and the fact that each step maps to a named output section. No resumability policy is described.

### 19. Transcript Compaction

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** Strategy for pruning long conversation transcripts to stay within context limits without discarding critical information.

- **NOT_IN_SOURCE**


## Streaming & Events

### 20. Streaming Events

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** Real-time event emissions during agent execution: partial results, progress indicators, status updates. Required for responsive user interfaces.

| Event Name | Trigger | Payload Schema | Consumers |
| --- | --- | --- | --- |
| research.started | Agent execution begins for the 8-step protocol | { timestamp, protocol: '8-step protocol', schema_version: 'v3.0', agent: 'Research Agent — "Build the policy"' } | Frontend UI, progress indicators |
| step.started | A protocol step begins | { timestamp, step_number, step_name, produces_section } | Frontend UI, step tracker |
| step.completed | A protocol step finishes and produces its v3.0 schema section | { timestamp, step_number, step_name, produces_section, status } | Frontend UI, results panel |
| research.progress | Intermediate progress during research tasks such as searching, identifying, extracting, or mapping | { timestamp, step_number, step_name, progress_note } | Frontend UI, progress indicators |
| research.partial_result | A partial section result is available before the full protocol completes | { timestamp, step_number, step_name, section_name, partial_data } | Frontend UI, partial results view |
| research.data_quality.updated | Data quality assessment is produced or updated | { timestamp, section_name, confidence_rating, research_gaps, source_read_status } | Frontend UI, quality dashboard |
| research.completed | All 8 steps complete and the v3.0 schema is fully produced | { timestamp, status, completed_sections: ['plan_profile','governance','medical_necessity','prior_authorization','cpt_codes','coverage_pathways','claims_billing_extras','data_quality'] } | Frontend UI, completion state |

### 21. System Event Logging

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Structured logs for every significant agent action: tool calls, decisions, state transitions, and errors. Foundation for observability and audit.

- **Log format:** Structured logs for every significant agent action, aligned to the agent’s 8-step protocol and the v3.0 schema sections it produces (`plan_profile`, `governance`, `medical_necessity`, `prior_authorization`, `cpt_codes`, `coverage_pathways`, `claims_billing_extras`, `data_quality`).
- **What to log:** Each step transition and each major research action, including:
  - tool calls used to “Search for state-specific genomic testing mandates,” “Search state Medicaid agency rules,” “Identify the UM vendor and specific guideline document,” “Map the submission workflow,” “Cross-reference claims data,” and “Assign per-section confidence ratings”
  - decisions such as “most critical” step handling and pathway mapping
  - state transitions between the 8 steps
  - errors, missing-source conditions, and research gaps
  - source provenance, especially the distinction the document requires: “actual page reads vs. AI overviews” and “sources that were actually read vs. inferred from secondary sources”
- **Schema:** Structured JSON.
  - Suggested per-event fields:
    - `agentId`
    - `stepName` or `schemaSection` (one of: `plan_profile`, `governance`, `medical_necessity`, `prior_authorization`, `cpt_codes`, `coverage_pathways`, `claims_billing_extras`, `data_quality`)
    - `eventType` (`tool_call`, `decision`, `state_transition`, `error`, `source_read`, `source_inference`)
    - `sourceType` (`actual_page_read`, `ai_overview`, `secondary_source`)
    - `sourceCitation`
    - `action`
    - `status`
    - `errorCode`
    - `timestamp`
    - `duration_ms`
    - `confidence` for `data_quality` outputs
    - `notes` for research gaps or rationale
- **Auditability alignment:** Preserve enough detail to reconstruct how each output section was derived, especially for the required logging of “which sources were actual page reads vs. AI overviews” and “which sources were actually read vs. inferred from secondary sources.”
- **PII handling:** NOT_IN_SOURCE
- **Retention period:** NOT_IN_SOURCE
- **Integration with observability platforms (SIEM, APM):** NOT_IN_SOURCE

### 22. Event Routing

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** How events are dispatched to consumers: downstream agents, dashboards, alerting systems, and audit stores.

Transport: Azure Service Bus (topics)
Delivery: At-least-once with deduplication
Ordering: Per-request ordering guaranteed
Dead-letter: Failed deliveries route to DLQ after 3 retries
Latency SLA: Events delivered within 500ms of emission
