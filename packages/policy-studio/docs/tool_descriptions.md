# Tool Descriptions

> Agent: **Policy Studio** (id: 5cbc6a5e-a103-4659-9466-a46056293519)
> Generated from the `tools` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Tool Registry

### 10. Available Tools

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** The tools this agent needs to fulfil its mission, defined from a product requirements perspective. Architect reviews feasibility.

| Tool Name | Category | Version | Status | Purpose |
| --- | --- | --- | --- | --- |
| Payer table lookup and maintenance | database | v1 | active | Needed to clean and validate payer names against the persistent payer table, read Primary Payor Group Name and state, and update existing payer records instead of creating duplicates. |
| Historical claims data access | data source | v1 | active | Needed to source CPT/PLA codes using the priority hierarchy and to map payer names to relevant genomic CPT/PLA codes during onboarding and research planning. |
| Client product catalog access | data source | v1 | active | Needed as the fallback source for CPT/PLA code mapping when historical claims data is unavailable. |
| Manual validation and correction input channel | human-in-the-loop | v1 | active | Needed to support business-team review, correction, and input for payer-code mappings and payer record accuracy. |
| Web search | browser/search | v1 | active | Needed when a payer name does not match the payer table, to identify payer details and assign a confidence level before user confirmation. |
| Policy source retrieval via Chrome direct page | browser/navigation | v1 | active | Needed to retrieve policy sources marked for direct page access in the research plan. |
| Google AI Overview retrieval | browser/search | v1 | active | Needed to retrieve policy sources marked for AI overview access in the research plan. |
| Uploaded PDF ingestion | document processing | v1 | active | Needed to retrieve policy sources provided as uploaded PDFs for research and source attribution. |
| Document upload ingestion for Word and scanned files | document processing | v1 | active | Needed to support user override of policy sources through uploaded PDF, Word, and scanned files. |
| Policy/article URL entry ingestion | document processing | v1 | active | Needed to support user override of policy sources by entering policy or article URLs. |
| Copy-paste content ingestion | document processing | v1 | active | Needed to support user override of policy sources by pasting policy content or excerpts. |
| Screenshot/image ingestion | document processing | v1 | active | Needed to support user override of policy sources by uploading screenshots or images. |
| Research plan confirmation gate UI | workflow orchestration | v1 | active | Needed to pause downstream policy work until the user approves, overrides, or reruns the payer-specific research plan. |
| Research execution workflow engine | workflow orchestration | v1 | active | Needed to execute the 8-step research protocol after user confirmation and produce the v3.0 schema sections. |
| Source attribution tagging | metadata/traceability | v1 | active | Needed to tag every piece of data with access_method and data_confidence, and to distinguish actual page reads from AI overviews. |
| Research gap tracking | workflow orchestration | v1 | active | Needed to maintain manual retrieval lists for sources flagged not_accessible and to sort research gaps by PA impact. |
| PolicyStore package assembler | document generation | v1 | active | Needed to structure research output into the required PolicyStore package, including machine-readable JSON and human-readable markdown policy document. |
| Validation and quality enforcement engine | validation | v1 | active | Needed to perform quality checks and enforce accuracy, completeness, and schema conformity for the assembled policy package. |
| Human review checkpoint | human-in-the-loop | v1 | active | Needed to let the Policy Analyst review and correct content before assembly, as required by the scope. |
| Certification review workflow | workflow orchestration | v1 | active | Needed for the business quality check that validates clinical accuracy, source traceability, and PA readiness before release. |
| PolicyStore repository storage and search | database | v1 | active | Needed to store all generated policies in a centralized, searchable repository for user and downstream access. |

### 11. Tool Descriptions

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Functional description of each registered tool: what it does, input/output contract, latency, and side effects.

- **Setup Agent**
  - **Used for:** one-time onboarding / initialisation to “establish the foundational payer context within Policy Studio”
  - **Input:** “a list of payer names”; uses “historical claims data where available” and “falls back to the client product catalog when needed”; supports “manual validation/correction/input from the business team”
  - **Output:** persistent payer table entries with “standardized payer name, archetype (commercial/Medicare/Medicaid/IPA), state, associated CPT/PLA codes, and confidence level”
  - **Behavior / side effects:** “pre-populates a persistent payer table”; “normalisation and deduplication”; “updates existing payer records instead of creating duplicates”; “typically executed once during onboarding but can be refreshed as new payers or CPT codes are introduced”
  - **Latency:** NOT_IN_SOURCE

- **Payer Intelligence Agent aka Input Agent**
  - **Used for:** deterministic planning layer that “prepares a structured, payer-specific research plan covering all sources required for prior authorization policy development”
  - **Input:** “a single input: the payer name”; then CPT/PLA codes from “historical claims data, followed by client product catalog, and then manual review if needed”
  - **Output:** complete research plan including “payer attributes summary,” “resolved CPT/PLA code list with source tags,” and “the full research plan with access method and confidence”; also produces the payer-specific source list with mandatory tags `access_method` and `data_confidence`
  - **Behavior / side effects:** “five sequential steps consist one confirmation gate, no downstream policy work until the user approves”; if no payer-table match, it “performs a web search,” “assigns a confidence level,” and “asks the user to review and confirm before continuing”; user can “Approve,” “Override (Modify Plan),” or “Re-run”
  - **Latency:** NOT_IN_SOURCE

- **Research Agent**
  - **Used for:** executes the “8-step protocol” to “build the policy” from the approved research plan
  - **Input:** approved research plan from the Payer Intelligence Agent
  - **Output:** v3.0 schema sections: `plan_profile`, `governance`, `medical_necessity`, `prior_authorization`, `cpt_codes`, `coverage_pathways`, `claims_billing_extras`, `data_quality`
  - **Behavior / side effects:** performs source research and logs “which sources were actual page reads vs. AI overviews”; step 8 assigns “per-section confidence ratings (verified / high / inferred / not_found)” and lists research gaps
  - **Latency:** NOT_IN_SOURCE

- **Assembler + Validator**
  - **Used for:** “structures the content into the required format and performs quality checks to ensure accuracy and completeness”
  - **Input:** research outputs from the Research Agent
  - **Output:** “a complete, validated PolicyStore package — a machine-readable JSON, a human-readable markdown policy document, source summaries — all conforming … to our v3.0 PA-first schema”
  - **Behavior / side effects:** validation and quality enforcement; packages policy into “JSON, Markdown, HTML” per scope
  - **Latency:** NOT_IN_SOURCE

- **Certification Agent**
  - **Used for:** “a business quality check on every completed policy”
  - **Input:** completed policy package
  - **Output:** certification decision / readiness check; validates “clinical accuracy, source traceability, and PA readiness”
  - **Behavior / side effects:** “before the policy is released”; “conditionally certified reviews” are owned by the Policy Manager
  - **Latency:** NOT_IN_SOURCE

- **Release to Production Agent**
  - **Used for:** production publishing of completed policies
  - **Input:** certified policy package
  - **Output:** stored policy record in the PolicyStore repository
  - **Behavior / side effects:** “stores all generated policies in a centralized, searchable repository, allowing users and downstream systems to easily access payer-specific policies when needed”
  - **Latency:** NOT_IN_SOURCE

### 12. Tool Versions

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Pinned version identifiers for each tool. Ensures reproducibility and safe, intentional upgrades.

- **Pinned versions:** NOT_IN_SOURCE
- **Upgrade approval policy:** NOT_IN_SOURCE
- **Required sign-off for version changes:** NOT_IN_SOURCE


## Tool Assemblies

### 13. Tool Pool Groupings

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Logical groupings of tools into reusable pools that can be assigned to agent types or workflow stages as a unit.

- **Primary pool: Payer intelligence / research planning**
  - Used for: payer name validation, payer archetype classification, CPT/PLA code resolution, payer attribute capture, and research strategy/source identification.
  - Source basis: “Payer Intelligence Agent prepares a structured, payer-specific research plan,” including “Payer Name Input,” “CPT / PLA Code Fetch,” “Payer Attributes,” and “Research Strategy: Source Identification.”
  - Selection: This pool is the default entry pool for Policy Studio because the system “takes a payer name as an input” and the Payer Intelligence Agent is the deterministic planning layer with a confirmation gate before downstream work.

- **Primary pool: Policy research / source retrieval**
  - Used for: governance research, medical necessity criteria, PA/process mapping, CPT code coverage, coverage pathways, billing extras, and data quality assessment.
  - Source basis: the Research Agent “executes an 8-step protocol” producing `governance`, `medical_necessity`, `prior_authorization`, `cpt_codes`, `coverage_pathways`, `claims_billing_extras`, and `data_quality`.
  - Selection: Drawn after user approval of the research plan; this pool covers the core “research all required policy sources and information” function.

- **Primary pool: Document assembly / policy packaging**
  - Used for: structuring content into the required format and producing the PolicyStore package outputs.
  - Source basis: “Assembler + Validator… structures the content into the required format and performs quality checks to ensure accuracy and completeness,” and scope includes “Policy packaging (JSON, Markdown, HTML).”
  - Selection: Used once research outputs are available to generate the “machine-readable JSON, a human-readable markdown policy document, source summaries” conforming to the “v3.0 PA-first schema.”

- **Primary pool: Validation / quality enforcement**
  - Used for: accuracy checks, completeness checks, schema validation, and PA-readiness enforcement.
  - Source basis: “Assembler + Validator… performs quality checks to ensure accuracy and completeness,” and “Validation and quality enforcement” is explicitly in scope.
  - Selection: Always paired with assembly because the package must be “complete, validated” and conform to the v3.0 schema.

- **Primary pool: Human review / certification**
  - Used for: human review checkpoints, clinical accuracy validation, source traceability review, and PA readiness sign-off.
  - Source basis: “Human Review Checkpoints to review/correct the content,” and “Certification Agent performs a business quality check on every completed policy, validating clinical accuracy, source traceability, and PA readiness before the policy is released.”
  - Selection: Applied before release; this pool is the final quality gate for completed policies.

- **Primary pool: Release / repository management**
  - Used for: storing generated policies in a centralized, searchable repository and making them accessible to users and downstream systems.
  - Source basis: “Release to Production Agent stores all generated policies in a centralized, searchable repository.”
  - Selection: Used after certification to publish the final PolicyStore package.

- **Primary pool: Setup / payer-code onboarding**
  - Used for: one-time onboarding, persistent payer table creation, payer–CPT/PLA mapping, normalization, deduplication, and record refresh.
  - Source basis: “Setup Agent is a one-time initialisation component,” “pre-populates a persistent payer table,” and “normalisation and deduplication.”
  - Selection: Used during client onboarding and refreshed when “new payers or CPT codes are introduced.”

- **Cross-cutting pool: External source access / retrieval**
  - Used for: web search, chrome direct page access, Google AI Overview, uploaded PDFs, manual retrieval lists, and user-provided uploads.
  - Source basis: source access methods include “chrome_direct_page / google_ai_overview / uploaded_pdf / not_accessible,” plus override options for “Document upload (PDF, Word, scanned files),” “Policy / article URL entry,” “Copy-paste,” and “Upload of screenshots or images.”
  - Selection: Used whenever a source is “not_accessible” or when the user overrides the plan with alternate source material.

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
| Super Agent species | production | Policy Studio is described as an "agent-based system" with six core components: Setup Agent, Payer Intelligence Agent, Research Agent, Assembler + Validator, Certification Agent, and Release to Production Agent. The document does not define a separate archetype name beyond the product being a "Super Agent species," so the binding is to that archetype. Tool assemblies inherited are those needed to support the documented workflow: payer table onboarding and normalization, web search / source identification, document upload and content ingestion, policy assembly and validation, human review checkpoints, and centralized repository release. The source is silent on any explicit platform tool-pool names, so exact tool assembly names are NOT_IN_SOURCE. |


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

durable

### 18. Workflow State

_(conditional · owner: product-manager · responsible: architect)_

**Definition.** The user's expectation of progress visibility and resumability in multi-step workflows. Defines what 'pick up where I left off' means.

- **Workflow model:** Policy Studio is a multi-stage, checkpointed workflow with explicit human gates. The source says the Payer Intelligence Agent is “a deterministic planning layer — five sequential steps consist one confirmation gate, no downstream policy work until the user approves,” and the Research Agent runs an “8-step protocol” that produces the schema sections in order.

- **Resumable steps:**  
  - **Payer Intelligence Agent**
    - Step 1 — Payer Name Input
    - Step 2 — CPT / PLA Code Fetch
    - Step 3 — Payer Attributes
    - Step 4 — Research Strategy: Source Identification
    - Step 5 — Confirmation Gate — User Review
  - **Research Agent**
    - Step 1 — Plan Identification
    - Step 2 — Governance Research
    - Step 3 — Medical Necessity Criteria
    - Step 4 — PA & Process
    - Step 5 — CPT Code Coverage
    - Step 6 — Coverage Pathways
    - Step 7 — Billing Extras
    - Step 8 — Data Quality Assessment
  - **Human review checkpoints** are explicitly in scope: “Human Review Checkpoints to review/correct the content.”

- **What progress the user sees:**  
  - A **complete research plan** before downstream work begins: “The user confirmation screen displays with the following: payer attributes summary, resolved CPT/PLA code list with source tags, and the full research plan with access method and confidence.”
  - The plan includes **source tags** and **confidence**: each source has “access_method” and “data_confidence,” and the confirmation screen shows “resolved CPT/PLA code list with source tags.”
  - The Research Agent also records **which sources were actually read vs. AI overviews**: “Log which sources were actual page reads vs. AI overviews.”
  - The final output is a **complete, validated PolicyStore package**: “a machine-readable JSON, a human-readable markdown policy document, source summaries.”

- **Resumability / restart behavior:**  
  - **No downstream work until approval** at the Payer Intelligence confirmation gate: “No downstream policy work until the user approves.”
  - If the user chooses **Re-run**, it “restarts the process from Step 2 with updated inputs” and “Rebuilds the plan from scratch.”
  - For the Research Agent, the source does not describe partial checkpoint resume; it defines ordered steps and outputs per step. The only explicit interruption handling is the user gate and re-run behavior.

- **Interruption handling:**  
  - On interruption before confirmation, the workflow should preserve the **payer attributes summary**, **resolved CPT/PLA code list with source tags**, and **full research plan with access method and confidence** so the user can resume review.
  - On user-triggered restart, the workflow restarts from **Step 2** of the Payer Intelligence Agent, not from the beginning.
  - The source does **not** specify automatic recovery, dedup keys, or idempotency guarantees for individual steps.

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
| payer_intelligence.started | User submits payer name and the agent begins Step 1 — Payer Name Input | { payerName, timestamp, step: 'Payer Name Input', status: 'started' } | Policy Analyst, responsive UI |
| payer_intelligence.confirmation_required | No match is found in the Payer table and the agent performs a web search to identify payer details, then asks the user to review and confirm before continuing | { payerName, matchedPayerDetails, confidenceLevel, timestamp, step: 'Payer Name Input', status: 'needs_confirmation' } | Policy Analyst, responsive UI |
| payer_intelligence.plan_ready | The agent presents the complete research plan at the Step 5 confirmation gate | { payerAttributesSummary, resolvedCptPlaCodes, sourceTags, researchPlan, timestamp, step: 'Confirmation Gate', status: 'ready_for_review' } | Policy Analyst, responsive UI |
| payer_intelligence.override_applied | User chooses Override (Modify Plan) and changes payer classification, CPT/PLA code list, or policy sources | { updatedPayerClassification, updatedCptPlaCodes, updatedPolicySources, timestamp, step: 'Confirmation Gate', status: 'updated' } | Policy Analyst, responsive UI |
| research_agent.started | The approved research plan is passed to the Research Agent for execution | { payerName, researchPlan, timestamp, status: 'started' } | Policy Analyst, responsive UI |
| research_agent.step_completed | Completion of any of the 8 Research Agent protocol steps | { stepNumber, stepName, producedSection, timestamp, status: 'completed' } | Policy Analyst, responsive UI, metrics |
| research_agent.source_read_logged | During Governance Research, the agent logs which sources were actual page reads vs. AI overviews | { sourceName, accessMethod, dataConfidence, readType, timestamp, section: 'governance' } | Policy Analyst, responsive UI |
| research_agent.gap_identified | The agent documents research gaps sorted by PA impact during Data Quality Assessment | { sectionName, gapDescription, paImpact, timestamp, status: 'gap_found' } | Policy Analyst, Policy Manager, responsive UI |
| assembler_validator.started | The Research Agent output is passed to the Assembler + Validator | { sourceSections, timestamp, status: 'started' } | Policy Analyst, responsive UI |
| assembler_validator.validation_failed | Quality checks fail during structuring or validation | { validationErrors, missingSections, timestamp, status: 'failed' } | Policy Analyst, Policy Manager, responsive UI |
| certification_review.started | Certification Agent begins the business quality check on a completed policy | { policyId, timestamp, status: 'started' } | Policy Manager, responsive UI |
| certification_review.decision | Certification Agent completes validation of clinical accuracy, source traceability, and PA readiness | { policyId, decision, findings, timestamp, status: 'completed' } | Policy Manager, responsive UI |
| release_to_production.started | The completed policy is sent to the Release to Production Agent | { policyId, timestamp, status: 'started' } | Policy Manager, responsive UI |
| policy_store.updated | The Release to Production Agent stores the generated policy in the centralized, searchable repository | { policyId, repositoryLocation, timestamp, status: 'stored' } | Policy Manager, downstream systems, responsive UI |

### 21. System Event Logging

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Structured logs for every significant agent action: tool calls, decisions, state transitions, and errors. Foundation for observability and audit.

Structured logs are required for every significant agent action in Policy Studio, including tool calls, decisions, state transitions, and errors, as the foundation for observability and audit.

- **Log format:** structured JSON
- **Event coverage:** log each significant action across the agent workflow, including:
  - tool calls
  - decisions
  - state transitions
  - errors
- **Required fields:** include at minimum:
  - `agentId`
  - `agentName` = `Policy Studio`
  - `component` / `agent` stage (e.g., Setup Agent, Payer Intelligence Agent, Research Agent, Assembler + Validator, Certification Agent, Release to Production Agent)
  - `eventType`
  - `eventTime`
  - `status`
  - `errorCode` when applicable
  - `correlationId` / `traceId` for linking multi-step workflows
  - source/provenance fields where relevant, because the system emphasizes traceability and “source traceability”
- **Tool-call detail:** capture per-call metadata such as:
  - `toolName`
  - `startTime`
  - `duration_ms`
  - `tokenCount`
  - `status`
  - `errorCode`
- **Decision logging:** record confirmation-gate outcomes and human review actions, since the Payer Intelligence Agent has a “Confirmation Gate — User Review” and “No downstream work begins until the user explicitly confirms.”
- **State transitions:** log workflow progression through the named stages and step boundaries, especially:
  - onboarding/setup
  - research plan generation
  - user confirmation gate
  - research execution
  - validation
  - certification
  - release to production
- **Error logging:** log failures, degraded retrievals, and missing-source conditions, including when sources are marked `not_accessible`, `not_found`, or require manual retrieval.
- **Source attribution linkage:** logs should preserve which sources were “actually read vs. AI overviews” and which items were inferred, because the Research Agent explicitly requires source attribution and the Data Quality Assessment step documents “which sources were actually read vs. inferred from secondary sources.”
- **PII handling:** NOT_IN_SOURCE
- **Retention:** NOT_IN_SOURCE
- **Observability integrations (SIEM/APM):** NOT_IN_SOURCE

### 22. Event Routing

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** How events are dispatched to consumers: downstream agents, dashboards, alerting systems, and audit stores.

Transport: Azure Service Bus (topics)
Delivery: Exactly-once for certification events, at-least-once for others
Ordering: Per-output ordering guaranteed (session-based)
Dead-letter: Failed deliveries route to DLQ after 3 retries
Latency SLA: Certification events within 100ms, others within 500ms
