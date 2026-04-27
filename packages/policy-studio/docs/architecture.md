# Architecture

> Agent: **Policy Studio** (id: 5cbc6a5e-a103-4659-9466-a46056293519)
> Tier 2 reference — load when implementing the agent runtime.

## Runtime composition

### Session persistence

durable

### Workflow state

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

### Transcript compaction

- **Compaction trigger:** NOT_IN_SOURCE
- **Strategy:** NOT_IN_SOURCE
- **Preserve:** NOT_IN_SOURCE
- **Drop:** NOT_IN_SOURCE

### Tool pool groupings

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

### Configuration profiles

Production:
  complianceRuleset: 'v3', hitlTimeout: 4h, qualitySummary: true, timeout: 30s
Staging:
  complianceRuleset: 'v3', hitlTimeout: 24h, qualitySummary: true, timeout: 60s
Development:
  complianceRuleset: 'v3-dev', hitlTimeout: none, qualitySummary: false, timeout: 120s

### System event logging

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

### Event routing

Transport: Azure Service Bus (topics)
Delivery: Exactly-once for certification events, at-least-once for others
Ordering: Per-output ordering guaranteed (session-based)
Dead-letter: Failed deliveries route to DLQ after 3 retries
Latency SLA: Certification events within 100ms, others within 500ms

### Declared endpoints

| Target | Protocol | Operations | Trust Level | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| Payer table / persistent payer records | internal data store | Setup Agent pre-populates, normalizes, deduplicates, updates payer names, archetype, state, associated CPT/PLA codes, confidence level; Payer Intelligence Agent reads key details such as Primary Payor Group Name and state | internal | NOT_IN_SOURCE | active |
| Historical claims data | data access / internal source | Setup Agent uses historical claims data to map relevant CPT/PLA codes; CPT/PLA codes are sourced by priority hierarchy starting with historical claims data | internal | NOT_IN_SOURCE | active |
| Client product catalog | data access / internal source | Setup Agent falls back to the client product catalog when historical claims data is unavailable; Payer Intelligence Agent sources CPT/PLA codes from client product catalog after historical claims data | internal | NOT_IN_SOURCE | active |
| Manual validation / correction / input from business team | human-in-the-loop | Setup Agent supports manual validation, correction, and input to ensure accuracy; user review can add/edit/remove payer classification, CPT/PLA code list, and policy sources | internal | NOT_IN_SOURCE | active |
| Web search | web search | If no payer table match is found, Payer Intelligence Agent performs a web search to identify payer details; Research Agent searches for state-specific genomic testing mandates, state Medicaid agency rules, plan-level and corporate policies, professional guidelines, and provider services contacts | semi-trusted-external | NOT_IN_SOURCE | active |
| Chrome direct page | browser / page retrieval | Policy sources may be retrieved via access_method chrome_direct_page; Research Agent logs which sources were actual page reads vs. AI overviews | semi-trusted-external | NOT_IN_SOURCE | active |
| Google AI Overview | browser / AI overview retrieval | Policy sources may be retrieved via access_method google_ai_overview; Research Agent logs which sources were actual page reads vs. AI overviews | semi-trusted-external | NOT_IN_SOURCE | active |
| Uploaded PDF | file upload / document retrieval | Policy sources may be retrieved via access_method uploaded_pdf; user can override plan by document upload (PDF, Word, scanned files) | semi-trusted-external | NOT_IN_SOURCE | active |
| Policy / article URL entry | url ingestion | User can override plan by entering a policy/article URL; source identification includes policy sources retrieved from URLs | semi-trusted-external | NOT_IN_SOURCE | active |
| Copy-paste of policy content or excerpts | text ingestion | User can override plan by copy-pasting policy content or excerpts for source identification and research | semi-trusted-external | NOT_IN_SOURCE | active |
| Screenshots or images | image upload | User can override plan by uploading screenshots or images for policy source review | semi-trusted-external | NOT_IN_SOURCE | active |
| State Medicaid agency | external web / policy retrieval | Research Agent searches state Medicaid agency rules and state-specific genomic testing mandates; source examples include state Medicaid agency as primary governance | trusted-external | NOT_IN_SOURCE | active |
| State law | external web / legal retrieval | Research Agent searches state-specific genomic testing mandates and state law (e.g., WIC) as primary governance | trusted-external | NOT_IN_SOURCE | active |
| Parent company policies | external policy retrieval | Source examples include parent company policies; Research Agent identifies plan-level and corporate policies | trusted-external | NOT_IN_SOURCE | active |
| UM vendor portals / vendor systems (Carelon, Molina, eviCore, Concert, IPA-internal) | portal / vendor system | Source examples include UM vendor; Research Agent identifies the UM vendor and specific guideline document, provider services contacts, PA phone/fax, portal URL, and submission workflow | semi-trusted-external | NOT_IN_SOURCE | active |
| CMS | external web / policy retrieval | For Medicare Advantage, source examples include CMS (federal); Research Agent searches CMS manuals and plan overlay | trusted-external | NOT_IN_SOURCE | active |
| LCD/NCD (MolDX) | external web / policy retrieval | For Medicare Advantage, source examples include LCD/NCD (MolDX); Research Agent researches strict code-driven coverage defined in LCD/NCD and identifies legal basis | trusted-external | NOT_IN_SOURCE | active |
| CMS manuals | external web / policy retrieval | For Medicare Advantage, source examples include CMS manuals; Research Agent searches CMS manuals and plan overlay | trusted-external | NOT_IN_SOURCE | active |
| Plan portal | portal | PA submission workflow may use plan portal; source examples include plan portal for Medicaid, BCBS/Commercial, and Medicare Advantage | semi-trusted-external | NOT_IN_SOURCE | active |
| Fax | fax | PA submission workflow may use fax; source examples include plan portal, fax, or delegated UM | semi-trusted-external | NOT_IN_SOURCE | active |
| Delegated UM portal | portal | PA submission workflow may use delegated UM portal; source examples include Carelon, Molina, and other UM vendor portals | semi-trusted-external | NOT_IN_SOURCE | active |
| Provider services contacts | phone/fax/portal lookup | Research Agent finds provider services contacts, PA phone/fax, and portal URL during plan identification | trusted-external | NOT_IN_SOURCE | active |
| PolicyStore centralized searchable repository | internal repository | Release to Production Agent stores all generated policies in a centralized, searchable repository; downstream systems access payer-specific policies when needed | internal | NOT_IN_SOURCE | active |

### Auth boundaries

| Connection | Auth Mechanism | Permissions | Credential Scope |
| --- | --- | --- | --- |
| Payer table / persistent payer records | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| Historical claims data | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| Client product catalog | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| Web search / browser-based source retrieval | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| Document upload (PDF, Word, scanned files) | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| Policy / article URL entry | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| Copy-paste of policy content or excerpts | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| Upload of screenshots or images | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| PolicyStore / centralized, searchable repository | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |

### Trust classification

| Connection | Trust Level | Rationale | Validation Posture |
| --- | --- | --- | --- |
| Payer table | internal-trusted | The Setup Agent "pre-populates a persistent payer table" during onboarding and "updates existing payer records instead of creating duplicates," making it an internal system of record within Policy Studio. | Light validation: schema-check payer name, archetype, state, CPT/PLA codes, and confidence level; normalize and deduplicate. |
| Historical claims data | internal-trusted | CPT/PLA codes are sourced first from "historical claims data" and used by the Setup Agent and Payer Intelligence Agent as an internal priority source. | Light validation: accept structured fields, verify code format and source tag, and reconcile against payer table. |
| Client product catalog | internal-trusted | The Setup Agent "falls back to the client product catalog when needed" for payer–code mapping, indicating an internal trusted source within the client environment. | Light validation: schema-check code list and source attribution; cross-check against payer record. |
| Manual validation/correction/input from the business team | internal-trusted | The Setup Agent "supports manual validation/correction/input from the business team" and the user review checkpoint allows business-team overrides, so this is an internal human-controlled input path. | Light validation: require structured review fields and preserve audit trail of edits and confirmations. |
| Web search | external-unverified | If no payer-table match is found, the agent "performs a web search to identify the payer details"; the document does not state that search results are verified before use. | Strict input checking: require confirmation gate, confidence level, and source traceability before downstream use. |
| Chrome direct page | external-verified | The source plan explicitly lists access_method values including "chrome_direct_page" and distinguishes actual page reads from AI overviews, implying direct page access to external sources that can be verified by reading the page. | Strict input checking: validate URL/source identity, capture page-read evidence, and require source attribution tags. |
| Google AI overview | external-unverified | The source plan explicitly lists "google_ai_overview" as an access_method, which is an external summary source rather than a directly read policy page. | Strict input checking: treat as provisional, require corroboration from page reads or uploaded documents before policy use. |
| Uploaded PDF | external-verified | The source plan explicitly lists "uploaded_pdf" as an access_method and allows document upload for policy overrides, making it a user-provided external artifact that can be directly inspected. | Strict input checking: extract text, verify document provenance where possible, and cross-check against other sources. |
| Policy / article URL entry | external-unverified | The override flow allows "Policy / article URL entry" as a source modification option, but the document does not state that URL content is inherently verified. | Strict input checking: fetch and inspect the linked content, require source attribution, and do not rely on URL metadata alone. |
| Copy-paste of policy content or excerpts | external-unverified | The override flow allows "Copy-paste of policy content or excerpts," which is externally sourced content without inherent provenance or verification in the document. | Strict input checking: validate against original source when available and flag as provisional until corroborated. |
| Upload of screenshots or images | external-unverified | The override flow allows "Upload of screenshots or images" as source material, but the document does not describe any verification guarantees for image-based inputs. | Strict input checking: OCR/inspect content, require human review, and corroborate against page reads or documents. |
| Plan portal | external-verified | The Research Agent identifies provider services contacts and "PA phone/fax, portal URL" and the source plan includes plan portal as a submission workflow, indicating an external system used as an operational interface. | Strict input checking: validate portal URL and submission fields; confirm payer-specific workflow before use. |
| Fax | external-verified | The Research Agent maps submission workflow including "portal, phone, fax, forms," making fax an external submission channel that is explicitly part of the policy workflow. | Strict input checking: verify fax number and required form fields; require manual confirmation of transmission details. |
| Phone | external-verified | The Research Agent maps submission workflow including "portal, phone, fax, forms," so phone is an external communication channel used for PA workflow. | Strict input checking: verify contact details and capture call outcome in structured form. |
| Forms | external-verified | The Research Agent maps submission workflow including "portal, phone, fax, forms," indicating external forms used in PA submission. | Strict input checking: validate required fields and form version before submission. |
| UM vendor portal | external-verified | The source document repeatedly references UM vendors such as "Carelon, Molina" and identifies PA vendor portals, making the vendor portal an external connected system used for prior authorization workflows. | Strict input checking: validate vendor-specific requirements, required attachments, and portal field constraints. |
| Research sources ordered by governance hierarchy | internal-trusted | The Payer Intelligence Agent builds a research plan from a governed source list and the Research Agent executes that plan; the hierarchy itself is an internal Policy Studio control structure. | Light validation: enforce schema for source list entries, access_method, and data_confidence. |
| PolicyStore | internal-trusted | The Release to Production Agent "stores all generated policies in a centralized, searchable repository" called the PolicyStore, which is an internal repository of generated policy artifacts. | Light validation: schema-check stored policy package, source summaries, and versioning metadata. |

### Dependency registry

| Name | Type | Purpose | Fallback |
| --- | --- | --- | --- |
| Payer table | internal_data_store | Persistent payer context used by the Setup Agent and read by the Payer Intelligence Agent to validate payer name, primary payor group name, state, archetype, and associated CPT/PLA codes | Manual review / web search when no match is found; if unavailable, NOT_IN_SOURCE |
| Historical claims data | internal_data_source | Primary source for mapping payer names to genomic CPT/PLA codes during onboarding and for CPT/PLA code fetch in the Payer Intelligence Agent | Client product catalog; manual review if needed |
| Client product catalog | internal_data_source | Fallback source for relevant CPT/PLA codes when historical claims data is unavailable | Manual review / business team validation |
| Manual validation/correction/input from the business team | human_review | Used to ensure accuracy of payer records and CPT/PLA code mapping during setup and override flows | NOT_IN_SOURCE |
| Web search | external_service | Used by the Payer Intelligence Agent when no payer-table match is found to identify payer details and assign confidence before user confirmation | User review and confirmation |
| Policy sources (dynamic, payer-specific) | external_data_sources | All applicable policy sources required for prior authorization policy development, ordered by governance hierarchy, with access_method and data_confidence tags | Manual retrieval list with suggested action for sources flagged not_accessible |
| Chrome direct page retrieval | retrieval_method | Access method for policy sources when the source is directly reachable in browser | Google AI Overview, uploaded PDF, or manual retrieval |
| Google AI Overview | retrieval_method | Access method for policy sources when used to identify or summarize source material | Uploaded PDF or manual retrieval |
| Uploaded PDF | retrieval_method | Access method for policy sources provided as uploaded documents | Manual retrieval |
| Not accessible source handling | workflow_dependency | Sources flagged not_accessible are added to a manual retrieval list with a suggested action | Manual retrieval list |
| Research plan confirmation gate | human_review_checkpoint | User approval required before downstream policy work begins; presents payer attributes summary, resolved CPT/PLA code list with source tags, and the full research plan | Re-run from Step 2 or override plan |
| Research Agent | internal_agent | Consumes the approved research plan and executes the 8-step protocol to produce the policy sections | NOT_IN_SOURCE |
| Assembler + Validator | internal_agent | Structures Research Agent output into the required format and performs quality checks to ensure accuracy and completeness | NOT_IN_SOURCE |
| Certification Agent | internal_agent | Performs business quality check on every completed policy, validating clinical accuracy, source traceability, and PA readiness before release | Policy not released until review is completed |
| Release to Production Agent | internal_agent | Stores generated policies in a centralized, searchable repository for downstream access | NOT_IN_SOURCE |
| Centralized, searchable repository | internal_data_store | Destination for completed policies released to production and source for users and downstream systems to access payer-specific policies | NOT_IN_SOURCE |
| PolicyStore package | output_artifact | Final validated package produced by Policy Studio, including machine-readable JSON, human-readable markdown policy document, and source summaries conforming to the v3.0 PA-first schema | NOT_IN_SOURCE |
| v3.0 PA-first schema | schema | Target schema that all generated policy outputs must conform to | NOT_IN_SOURCE |
| Claims data | internal_data_source | Referenced by the Setup Agent and Payer Intelligence Agent for CPT/PLA code sourcing and traceability | Client product catalog; manual review |

### Auditability

- **What must be logged**
  - For every agent step and human checkpoint in Policy Studio, log the full execution trail for the **six core components** and the **8-step Research Agent protocol**, including:
    - `timestamp`
    - `agent/component name` and version
    - `input reference` (not raw content)
    - `output artifact reference` (e.g., PolicyStore package, JSON, markdown, source summaries)
    - `step name` / workflow stage
    - `routing decision` and reason
    - `confirmation gate` action (`Approve`, `Override`, `Re-run`) and resulting branch
    - `source attribution` metadata for research steps, including whether sources were **actual page reads vs. AI overviews**
    - `confidence level` / `data_confidence` and `research gaps` from the Data Quality Assessment
    - `validation / quality check` results from the **Assembler + Validator** and **Certification Agent**
    - `release action` into the centralized, searchable repository
  - Log business-level decision trails for:
    - payer classification / archetype assignment
    - CPT/PLA code mapping and source tags
    - policy source selection and manual retrieval list
    - medical necessity criteria extraction
    - PA routing decisions, including **TAR vs SAR** and **MCO vs IPA**
    - human review corrections, overrides, approvals, and rejections
    - certification outcomes and any conditional certification decisions

- **Log granularity**
  - Record each major workflow step as a discrete audit event, especially the **“most critical”** steps:
    - **Governance Research**
    - **Medical Necessity Criteria**
  - Preserve step-level detail for the deterministic planning flow, including the **five sequential steps** of the Payer Intelligence Agent and the **confirmation gate** before downstream work begins.
  - For research evidence, log source-level traceability using the document’s mandatory tags:
    - `access_method` — `chrome_direct_page / google_ai_overview / uploaded_pdf / not_accessible`
    - `data_confidence` — `verified / high / inferred / not_found`
  - For source attribution, retain whether each item came from an actual page read or an AI overview.

- **Retention**
  - Retain audit records for the full lifecycle of the policy artifact, including onboarding mappings, research plans, generated policy packages, validation outputs, certification records, and release history.
  - The source document does **not** specify a retention period. **NOT_IN_SOURCE**

- **Access controls on audit records**
  - Audit records must be available to the roles that own the workflow:
    - **Policy Analyst** for research-plan execution and human review checkpoints
    - **Policy Manager** for change summaries, approve/override/reject decisions, and Certification Agent reviews
  - Access should be limited to authorized reviewers of the policy workflow and repository operations, since the system includes a **centralized, searchable repository** and human review checkpoints.
  - The source document does **not** define formal RBAC, segregation-of-duties, or read/write permissions for audit logs. **NOT_IN_SOURCE**

- **Process for responding to audit requests**
  - Provide the complete trail for the requested payer/policy package, including:
    - payer table onboarding and updates
    - research plan confirmation
    - source attribution and gap management
    - assembled JSON / markdown / HTML outputs
    - validation and certification decisions
    - release-to-production actions
  - Use the stored `input reference` and source attribution metadata to reconstruct the decision path without exposing raw source content where not needed.
  - Include the human review checkpoint history, especially any **Override (Modify Plan)** or **Re-run** actions and their downstream effects.
  - The source document does **not** specify an audit-request SLA, approval workflow, or external regulator response procedure. **NOT_IN_SOURCE**

- **Compliance bindings**
  - Align auditability to the document’s traceability requirements: every source is tagged, every research gap is documented, and every completed policy is validated for **clinical accuracy, source traceability, and PA readiness** before release.
  - The source document does not name external compliance frameworks for audit retention. **NOT_IN_SOURCE**

### Compliance bindings

| Regulation | Applies | Requirement |
| --- | --- | --- |
| State Medicaid agency / state law | true | Policy research must include "state-specific genomic testing mandates (rWGS laws, coverage expansions)" and "state Medicaid agency rules" as part of governance. |
| EPSDT | true | Confirm EPSDT applicability; EPSDT is listed under Primary Governance for Medicaid (MCO / IPA / FFS) and may expand coverage beyond listed codes. |
| Parent company policies | true | Primary Governance includes "parent company policies"; policy research must identify plan-level and corporate policies. |
| UM vendor policies / proprietary UM guidelines | true | Primary Governance includes "UM vendor"; UM / Clinical Authority includes "State-defined criteria + UM vendor" or "Proprietary UM guidelines + LCD/NCD criteria" depending on plan type. |
| State BCBS policies | true | For BCBS / Commercial, Primary Governance includes "State BCBS policies" and policy research must identify plan-level policies. |
| State insurance regulations | true | For BCBS / Commercial, Primary Governance includes "state insurance regulations". |
| CMS (federal) | true | For Medicare Advantage, Primary Governance includes "CMS (federal)" and research must follow CMS-aligned workflows. |
| LCD/NCD (MolDX) | true | For Medicare Advantage, Primary Governance includes "LCD/NCD (MolDX)"; coverage is described as "Strict code-driven coverage defined in LCD/NCD (MolDX)." |
| CMS manuals | true | For Medicare Advantage, Primary Governance includes "CMS manuals". |
| MA plan overlay | true | For Medicare Advantage, Primary Governance includes "MA plan overlay". |
| Professional guidelines referenced by the plan (ACMG, AAP) | true | Governance research must identify "professional guidelines the plan references (ACMG, AAP)." |
| Plan portal / delegated UM workflow requirements | true | PA submission must follow the applicable workflow: "Plan portal, fax, or delegated UM (Carelon, Molina)" for Medicaid; "Plan portal or UM vendor portal" for BCBS/Commercial; "Plan portal aligned with CMS workflows" for Medicare Advantage. |
| State fair hearing / Federal review | true | Appeals pathway for Medicaid is "Plan → State fair hearing → Federal review." |
| External review (IRO) / State DOI | true | Appeals pathway for BCBS / Commercial is "Plan → External review (IRO) → State DOI." |
| QIC / OMHA / MAC | true | Appeals pathway for Medicare Advantage is "Plan → QIC → OMHA → MAC." |
| Human review checkpoints | true | Scope includes "Human Review Checkpoints to review/correct the content"; user confirmation is required before downstream work begins. |
| Validation and quality enforcement | true | Scope includes "Validation and quality enforcement"; the Assembler + Validator performs quality checks to ensure accuracy and completeness, and the Certification Agent validates clinical accuracy, source traceability, and PA readiness before release. |
| Source attribution / traceability | true | Every piece of data must be tagged with mandatory source attribution fields; the Certification Agent validates "source traceability." |
| Access method and confidence tagging | true | Each source carries mandatory tags: "access_method" and "data_confidence"; sources flagged not_accessible are added to a manual retrieval list. |
| PolicyStore package schema v3.0 PA-first | true | Outputs must conform to "our v3.0 PA-first schema" and produce a complete, validated PolicyStore package. |

## Diagrams

- [`diagrams/agent-architecture.mmd`](../diagrams/agent-architecture.mmd) — Mermaid source
- [`diagrams/agent-architecture.png`](../diagrams/agent-architecture.png) — rendered (regenerated by exporter)
