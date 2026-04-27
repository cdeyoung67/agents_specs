# Trust Boundaries

> Agent: **Policy Studio** (id: 5cbc6a5e-a103-4659-9466-a46056293519)
> Generated from the `trust` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Permissions

### 23. Allowed Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit whitelist of actions this agent may perform. Anything not listed is implicitly forbidden.

| Verb | Object | Qualifier |
| --- | --- | --- |
| read | payer table | to validate a payer name and read key details such as Primary Payor Group Name and state |
| read | historical claims data | to source CPT/PLA codes during onboarding and code fetch |
| read | client product catalog | to source CPT/PLA codes when historical claims data is unavailable |
| write | persistent payer table | pre-populate, normalize, deduplicate, and update payer records instead of creating duplicates |
| write | payer record | store standardized payer name, archetype, state, associated CPT/PLA codes, and confidence level |
| execute | manual validation/correction/input | support business team review during onboarding and code mapping |
| execute | web search | identify payer details when no match is found in the payer table |
| read | policy sources | identify all applicable sources ordered by governance hierarchy and tag each with access_method and data_confidence |
| write | manual retrieval list | add sources flagged not_accessible with a suggested action |
| execute | user review confirmation gate | pause downstream work until the user explicitly confirms the research plan |
| execute | approve action | finalize the plan and pass it to the Research Agent for execution |
| execute | override action | modify payer classification, CPT/PLA code list, and policy sources; update dependent layers automatically |
| execute | re-run action | restart the process from Step 2 with updated inputs and rebuild the plan from scratch |
| execute | document upload | accept PDF, Word, scanned files, screenshots, or images as policy source inputs |
| execute | policy/article URL entry | accept a policy or article URL as a source input |
| execute | copy-paste policy content or excerpts | accept pasted policy text as a source input |
| read | plan profile | determine plan type, parent company, state program, service area, PA vendor, and provider services contacts |
| read | governance sources | search state-specific genomic testing mandates, state Medicaid agency rules, EPSDT applicability, plan-level and corporate policies, and referenced professional guidelines |
| read | medical necessity sources | identify UM vendor and guideline document; extract postnatal criteria, prenatal criteria, exclusions, general requirements, and documentation checklist |
| read | prior authorization sources | map submission workflow, two-tier PA, PA waiver conditions, turnaround times, peer-to-peer review, appeal levels, and timelines |
| read | claims data | cross-reference which CPT codes are billed to the payer |
| read | coverage sources | research per-code coverage status, PA requirements, setting/age restrictions, and map each code to a coverage pathway and PA |
| read | billing rules sources | research GTU, NCCI edits, claim formatting, fee schedules if accessible, and denial handling scenarios with recommended actions and legal citations |
| write | v3.0 schema outputs | produce plan_profile, governance, medical_necessity, prior_authorization, cpt_codes, coverage_pathways, claims_billing_extras, and data_quality sections |
| write | source attribution tags | tag every piece of data with access_method and data_confidence |
| write | research gap list | list gaps sorted by PA impact |
| write | confidence ratings | assign per-section confidence ratings verified, high, inferred, or not_found |
| write | source read log | document which sources were actually read versus inferred from secondary sources |

### 24. Forbidden Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit blacklist of actions this agent must never perform, even if technically capable. Overrides all other permissions.

- Must not proceed past the Step 5 confirmation gate or start downstream policy work until the user explicitly confirms the research plan; the document states “No downstream policy work until the user approves” and “No downstream work begins until the user explicitly confirms.”
- Must not bypass or weaken user review on the Payer Intelligence Agent plan; the user must be able to Approve, Override (Modify Plan), or Re-run, and the plan is paused at the confirmation gate.
- Must not create duplicates in the payer setup table; the Setup Agent “updates existing payer records instead of creating duplicates.”
- Must not invent or fabricate payer details, CPT/PLA codes, policy sources, or confidence levels; the agent must use historical claims data, client product catalog, manual validation/correction/input, and source tags for traceability.
- Must not treat “not_accessible” sources as complete or ignore them; they must be “added to a manual retrieval list with a suggested action.”
- Must not release a policy without Certification Agent business quality check; the Certification Agent must validate “clinical accuracy, source traceability, and PA readiness before the policy is released.”
- Must not store generated policies outside the centralized, searchable repository; the Release to Production Agent is defined to store policies there for access by users and downstream systems.
- Must not skip human review checkpoints or validation and quality enforcement; these are explicitly in scope and required for review/correction and quality checks.
- Must not omit source attribution or research-gap tracking; the source attribution rules require mandatory tagging and the data quality step requires confidence ratings and gaps sorted by PA impact.


## Connections

### 25. Declared Endpoints

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Every external system, API, or service this agent connects to. No undeclared connections are permitted at runtime.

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

### 26. Auth Boundaries

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Authentication and authorization mechanisms for each declared connection. How credentials are stored, transmitted, and rotated.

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

### 27. Trust Classification

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Classification of each connected system by trust level: internal-trusted, internal-untrusted, external-verified, external-unverified.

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

### 28. Connection Policy

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Rules governing how connections are established, maintained, and recovered. Covers timeouts, retries, circuit breakers, and fallback behaviour.

runtime-allowed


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

### 31. Dependency Registry

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** All upstream and downstream agents, services, and data sources this agent depends on or feeds into.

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

### 32. Auditability

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** What must be logged, retained, and made available for audit: both technical execution logs and business-level decision trails.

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


## Contract Boundaries

### 33. Input Validation

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** What inputs are valid from a product perspective: acceptable formats, value ranges, and edge cases the agent supports. Product Engineer implements the checks.

- **Accepted input:** a **single payer name** for the **Payer Intelligence Agent / Input Agent**. The document says: “**The agent takes a single input: the payer name**.”
- **Valid format:** a payer name that can be **cleaned and validated against the Payer table**. If a match is found, the agent reads “**Primary Payor Group Name, state**” directly from the data.
- **Supported edge cases:**
  - If the payer name **matches the Payer table**, proceed normally.
  - If **no match is found**, the agent may **perform a web search to identify the payer details**, assign a **confidence level**, and **ask the user to review and confirm before continuing**.
  - The agent supports **manual validation/correction/input from the business team** during setup, and the user can later **Override (Modify Plan)** or **Re-run** from Step 2.
- **What is not accepted / politely rejected:** any input that is not a payer name is outside the stated contract. The source does not define alternate input types for this agent, so unsupported inputs should be rejected with a prompt to provide a payer name.
- **User-facing invalid input message:** “Please provide a single payer name. I couldn’t validate this against the Payer table; I can search for a match, but I need a payer name to continue.”

### 34. Source Constraints

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** Which input sources the product supports and which are explicitly out of scope. A product scoping decision, not a technical filter.

- **Supported input sources:** user-approved payer research inputs within the **Payer Intelligence Agent confirmation gate**, including:
  - **Payer name** as the primary input
  - **Historical claims data** for CPT/PLA code lookup
  - **Client product catalog** when historical claims data is unavailable
  - **Manual validation/correction/input from the business team**
  - For source overrides during plan review: **document upload (PDF, Word, scanned files)**, **policy/article URL entry**, **copy-paste of policy content or excerpts**, and **screenshots or images**

- **Out of scope / unsupported as primary sources:** direct downstream policy work before user confirmation, and any source not explicitly listed above. The document also marks some sources as **`not_accessible`**, which are **not supported for automated retrieval** and must be handled via the **manual retrieval list** with a suggested action.

- **User-facing behavior for unsupported sources:** if a source is not supported or is flagged **`not_accessible`**, Policy Studio does not proceed automatically; it **adds the source to a manual retrieval list** and **pauses until the user explicitly confirms** the plan.

### 35. Output Schema

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Exact structure, format, and content requirements for every output this agent produces. Downstream systems depend on this contract.

Exact structure, format, and content requirements for every output this agent produces are not fully specified in the source document. The document does establish that Policy Studio must produce a “complete, validated PolicyStore package — a machine-readable JSON, a human-readable markdown policy document, source summaries — all conforming conforming to our v3.0 PA-first schema,” and that the Research Agent “produces a specific section of the v3.0 schema” for each of these outputs: `plan_profile`, `governance`, `medical_necessity`, `prior_authorization`, `cpt_codes`, `coverage_pathways`, `claims_billing_extras`, and `data_quality`.

However, the source is silent on the exact JSON Schema / Protobuf field definitions, required properties, enums, nesting, and validation rules for the final output contract. Per instruction, the correct field value is:

NOT_IN_SOURCE

### 36. Rejection Rules

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** How and when the agent declines to produce output. Defines the user experience of rejection: what the user sees, why, and what they can do next.

- Reject only when the user has not explicitly confirmed the complete research plan at the Step 5 **Confirmation Gate**; the agent must pause and show the confirmation screen with the **payer attributes summary, resolved CPT/PLA code list with source tags, and the full research plan with access method and confidence**.
- Rejection message: state that **“No downstream work begins until the user explicitly confirms.”** Explain that the plan is waiting for one of the allowed actions: **Approve**, **Override (Modify Plan)**, or **Re-run**.
- Recovery path:
  - **Approve** → finalize the plan and pass it to the Research Agent for execution.
  - **Override (Modify Plan)** → allow add / edit / remove across payer classification, CPT/PLA code list, and policy sources; dependent layers automatically update; user may modify sources by **document upload (PDF, Word, scanned files)**, **Policy / article URL entry**, **copy-paste of policy content or excerpts**, or **upload of screenshots or images**.
  - **Re-run** → restart from **Step 2** with updated inputs and rebuild the plan from scratch.
- Technical trigger implementation: gate all downstream policy work until explicit user confirmation is received; if confirmation is absent, hold the workflow at the confirmation screen and do not proceed to Research Agent execution.
