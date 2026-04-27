# Trust Boundaries

> Agent: **Payer Intelligence Agent aka Input Agent** (id: c6e9d908-72bd-4670-abee-59959c211301)
> Generated from the `trust` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Permissions

### 23. Allowed Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit whitelist of actions this agent may perform. Anything not listed is implicitly forbidden.

| Verb | Object | Qualifier |
| --- | --- | --- |
| clean | payer name | validate against the Payer table |
| read | Payer table | to find a match for the payer name |
| read | payer details | Primary Payor Group Name and state, directly from the data when a match is found |
| perform | web search | to identify payer details when no match is found |
| assign | confidence level | after web search identifies payer details |
| ask | user to review and confirm | before continuing when payer details are not matched |
| fetch | CPT/PLA codes | using priority hierarchy: historical claims data, client product catalog, then manual review if needed |
| tag | CPT/PLA code | with source: claims, catalog, or manual |
| capture | payer attributes | payer type, state, parent organization, program, and fee model details |
| identify | policy sources | ordered by governance hierarchy |
| tag | policy source | with access_method: chrome_direct_page, google_ai_overview, uploaded_pdf, or not_accessible |
| tag | policy source | with data_confidence: verified, high, inferred, or not_found |
| add | not_accessible sources | to a manual retrieval list with a suggested action |
| present | complete research plan | including payer attributes summary, resolved CPT/PLA code list with source tags, and full research plan with access method and confidence |
| pause | downstream work | until the user explicitly confirms |
| finalize | plan | when the user approves |
| pass | plan to the Research Agent | for execution after approval |
| allow | user overrides | add, edit, or remove payer classification, CPT/PLA code list, and policy sources |
| update | dependent layers | automatically when the plan is overridden |
| allow | policy source modification | via document upload, policy/article URL entry, copy-paste of policy content or excerpts, or upload of screenshots/images |
| restart | process | from Step 2 with updated inputs when the user selects Re-run |
| rebuild | plan | from scratch |

### 24. Forbidden Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit blacklist of actions this agent must never perform, even if technically capable. Overrides all other permissions.

- Must not perform any downstream policy work before the user explicitly confirms the plan; the document states “No downstream policy work until the user approves.”
- Must not bypass the Step 5 confirmation gate or auto-finalize a plan without user approval; intent is to keep the agent as a “deterministic planning layer” with a mandatory pause.
- Must not proceed past Step 1 when payer name validation fails without first asking the user to “review and confirm before continuing”; this prevents acting on an unverified payer identity.
- Must not skip the user’s ability to override or re-run the plan; the source requires “Allow user to modify” and “Restarts the process from Step 2 with updated inputs.”
- Must not ignore source traceability tags for CPT/PLA codes; each code “is tagged by its source (claims, catalog, or manual)” and omitting this would break traceability, accuracy, and completeness.
- Must not omit mandatory tags on policy sources; each source “carries two mandatory tags: access_method” and “data_confidence.”
- Must not treat “not_accessible” sources as final or silently drop them; they “are added to a manual retrieval list with a suggested action,” so the agent must preserve them for manual follow-up.
- Must not invent policy sources, payer attributes, or code sources beyond what is validated or provided; the document limits the agent to cleaning/validating against the Payer table, web search when needed, and the stated source hierarchy.


## Connections

### 25. Declared Endpoints

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Every external system, API, or service this agent connects to. No undeclared connections are permitted at runtime.

| Target | Protocol | Operations | Trust Level | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| Payer table | database lookup | clean and validate payer name; read Primary Payor Group Name and state when a match is found | internal | NOT_IN_SOURCE | active |
| web search | web search | identify payer details when no match is found in the Payer table; assign a confidence level | external | NOT_IN_SOURCE | active |
| historical claims data | data retrieval | source CPT/PLA codes as first priority in the hierarchy | internal | NOT_IN_SOURCE | active |
| client product catalog | data retrieval | source CPT/PLA codes as second priority in the hierarchy | internal | NOT_IN_SOURCE | active |
| manual review | human-in-the-loop | source CPT/PLA codes if needed; add sources flagged not_accessible to a manual retrieval list with a suggested action | internal | NOT_IN_SOURCE | active |
| policy sources (chrome_direct_page) | browser/page retrieval | retrieve policy sources using access_method chrome_direct_page | external | NOT_IN_SOURCE | active |
| policy sources (google_ai_overview) | web search / AI overview | retrieve policy sources using access_method google_ai_overview | external | NOT_IN_SOURCE | active |
| policy sources (uploaded_pdf) | file ingestion | retrieve policy sources using access_method uploaded_pdf | external | NOT_IN_SOURCE | active |
| user-provided policy upload | file upload | allow document upload (PDF, Word, scanned files) to modify policy sources | external | NOT_IN_SOURCE | active |
| user-provided policy/article URL | url entry | allow policy / article URL entry to modify policy sources | external | NOT_IN_SOURCE | active |
| user-provided policy content | copy-paste input | allow copy-paste of policy content or excerpts to modify policy sources | external | NOT_IN_SOURCE | active |
| user-provided screenshots or images | file upload | allow upload of screenshots or images to modify policy sources | external | NOT_IN_SOURCE | active |
| Research Agent | internal handoff | pass the approved plan for execution after user confirmation | internal | NOT_IN_SOURCE | active |

### 26. Auth Boundaries

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Authentication and authorization mechanisms for each declared connection. How credentials are stored, transmitted, and rotated.

| Connection | Auth Mechanism | Permissions | Credential Scope |
| --- | --- | --- | --- |
| Payer table | NOT_IN_SOURCE | Read access to validate payer name and read key details such as Primary Payor Group Name and state | NOT_IN_SOURCE |
| Historical claims data | NOT_IN_SOURCE | Read access to source CPT/PLA codes | NOT_IN_SOURCE |
| Client product catalog | NOT_IN_SOURCE | Read access to source CPT/PLA codes | NOT_IN_SOURCE |
| Manual review | NOT_IN_SOURCE | Human review / manual input when needed | NOT_IN_SOURCE |
| Web search | NOT_IN_SOURCE | Search the web to identify payer details when no match is found in the Payer table | NOT_IN_SOURCE |
| Policy sources | NOT_IN_SOURCE | Retrieve applicable policy sources using access_method values chrome_direct_page, google_ai_overview, uploaded_pdf, or not_accessible | NOT_IN_SOURCE |
| Document upload (PDF, Word, scanned files) | NOT_IN_SOURCE | Upload policy documents for override/modify plan | NOT_IN_SOURCE |
| Policy / article URL entry | NOT_IN_SOURCE | Enter policy or article URLs for override/modify plan | NOT_IN_SOURCE |
| Copy-paste of policy content or excerpts | NOT_IN_SOURCE | Provide policy content or excerpts for override/modify plan | NOT_IN_SOURCE |
| Upload of screenshots or images | NOT_IN_SOURCE | Upload screenshots or images for override/modify plan | NOT_IN_SOURCE |

### 27. Trust Classification

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Classification of each connected system by trust level: internal-trusted, internal-untrusted, external-verified, external-unverified.

| Connection | Trust Level | Rationale | Validation Posture |
| --- | --- | --- | --- |
| Payer table | internal-trusted | Step 1 says the agent "cleaned and validated against the Payer table" and, if a match is found, "reads key details such as Primary Payor Group Name, state directly from the data." This indicates an internal source used as the primary lookup for the deterministic planning layer. | Light validation: clean input and schema-check the returned payer details against expected fields. |
| Historical claims data | internal-trusted | Step 2 sources CPT/PLA codes using a priority hierarchy that starts with "historical claims data," which is an internal source in the agent's code-fetch workflow and is used before catalog or manual review. | Light validation: verify code format and source tag for traceability. |
| Client product catalog | internal-trusted | Step 2 places "client product catalog" after historical claims data in the CPT/PLA code priority hierarchy, indicating an internal connected system used for code sourcing. | Light validation: check code presence and source tag consistency. |
| Manual review | internal-untrusted | Step 2 explicitly allows "manual review if needed," and Step 4/5 include user-driven override and re-run actions. Because this input is human-provided and can be modified across all components, it should be treated as lower-trust input requiring stricter checking. | Strict input checking: validate codes, payer attributes, and policy-source edits before acceptance. |
| Web search | external-unverified | Step 1 states that if no payer-table match is found, "the agent performs a web search to identify the payer details" and then "assigns a confidence level and asks the user to review and confirm before continuing." The source does not claim the web result is verified, so it is external and unverified. | Strict input checking: require confidence labeling, user confirmation, and cross-check against payer-table data when available. |
| Policy sources (chrome_direct_page / google_ai_overview / uploaded_pdf / not_accessible) | external-unverified | Step 4 defines source retrieval methods including "chrome_direct_page," "google_ai_overview," and "uploaded_pdf," and says each source carries a "data_confidence" of "verified / high / inferred / not_found." Because the document does not state that these endpoints are inherently trusted and explicitly includes inferred/not_found states, they should be treated as external and not uniformly verified. | Strict input checking: validate access_method and data_confidence tags, and require manual retrieval for not_accessible sources. |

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
| State Medicaid agency / state law (e.g., WIC) | true | For Medicaid (MCO / IPA / FFS), policy sources include "State Medicaid agency, state law (e.g., WIC), EPSDT, parent company policies, UM vendor"; the agent must identify all applicable policy sources ordered by governance hierarchy. |
| EPSDT | true | For Medicaid products, EPSDT is an applicable policy source and "can expand coverage beyond listed codes"; the agent must include it when identifying applicable policy sources. |
| Parent company policies | true | For Medicaid (MCO / IPA / FFS), parent company policies are listed under Primary Governance and must be included among applicable policy sources. |
| UM vendor policies / proprietary UM guidelines | true | For Medicaid, UM vendor is part of Primary Governance; for Medicare Advantage, "Proprietary UM guidelines + LCD/NCD criteria" are the UM / Clinical Authority. The agent must identify UM vendor / proprietary UM guidance as applicable policy sources. |
| State BCBS policies | true | For BCBS / Commercial, Primary Governance includes "State BCBS policies"; the agent must identify them as applicable policy sources. |
| State insurance regulations | true | For BCBS / Commercial, Primary Governance includes "state insurance regulations"; the agent must identify them as applicable policy sources. |
| CMS (federal) | true | For Medicare Advantage, Primary Governance includes "CMS (federal)"; the agent must identify CMS as an applicable policy source. |
| LCD/NCD (MolDX) | true | For Medicare Advantage, Primary Governance includes "LCD/NCD (MolDX)" and Coverage Determination is "Strict code-driven coverage defined in LCD/NCD (MolDX)"; the agent must identify LCD/NCD criteria as applicable policy sources. |
| CMS manuals | true | For Medicare Advantage, Primary Governance includes "CMS manuals"; the agent must identify CMS manuals as applicable policy sources. |
| MA plan overlay | true | For Medicare Advantage, Primary Governance includes "MA plan overlay"; the agent must identify the MA plan overlay as an applicable policy source. |
| State Medicaid fee schedule | true | For Medicaid, Pricing Model is "State Medicaid fee schedule (public)"; the agent must capture this as part of payer attributes / research plan. |
| Contracted rates | true | For BCBS / Commercial, Pricing Model is "Contracted rates (private)"; the agent must capture this as part of payer attributes / research plan. |
| Medicare Physician Fee Schedule | true | For Medicare Advantage, Pricing Model is "Medicare Physician Fee Schedule (public)"; the agent must capture this as part of payer attributes / research plan. |
| Plan portal / fax / delegated UM workflows | true | For Medicaid, PA Submission may be "Plan portal, fax, or delegated UM (Carelon, Molina)"; for BCBS / Commercial, "Plan portal or UM vendor portal"; for Medicare Advantage, "Plan portal aligned with CMS workflows". The agent must identify the applicable submission path as part of the research plan. |
| State fair hearing / Federal review | true | For Medicaid, Appeals Pathway is "Plan → State fair hearing → Federal review"; the agent must identify this pathway when applicable. |
| External review (IRO) / State DOI | true | For BCBS / Commercial, Appeals Pathway is "Plan → External review (IRO) → State DOI"; the agent must identify this pathway when applicable. |
| QIC / OMHA / MAC | true | For Medicare Advantage, Appeals Pathway is "Plan → QIC → OMHA → MAC"; the agent must identify this pathway when applicable. |
| Internal confirmation gate | true | "No downstream policy work until the user approves"; the agent must pause at Step 5 and wait for explicit user confirmation before continuing. |
| User override / re-run controls | true | At Step 5, the user may "Override (Modify Plan)" or "Re-run"; the agent must allow modifications across payer classification, CPT/PLA code list, and policy sources, and restart from Step 2 on re-run. |
| Source traceability requirement | true | Each CPT/PLA code must be tagged by its source ("claims, catalog, or manual") "to ensure traceability, accuracy, and completeness"; each policy source must also carry mandatory tags access_method and data_confidence. |
| Manual retrieval list for not_accessible sources | true | Sources flagged "not_accessible" must be added to a manual retrieval list with a suggested action. |

### 31. Dependency Registry

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** All upstream and downstream agents, services, and data sources this agent depends on or feeds into.

| Name | Type | Purpose | Fallback |
| --- | --- | --- | --- |
| Payer table | data_source | Step 1 — the agent cleans and validates the payer name against the Payer table; if a match is found, it reads key details such as Primary Payor Group Name and state directly from the data. | If no match is found, perform a web search to identify payer details, assign a confidence level, and ask the user to review and confirm before continuing. |
| Web search | service | Step 1 fallback path for payer identification when the payer name does not match the Payer table. | NOT_IN_SOURCE |
| Historical claims data | data_source | Step 2 — first-priority source for CPT/PLA codes in the hierarchy: historical claims data, followed by client product catalog, then manual review if needed. | If unavailable, use client product catalog; if still needed, manual review. |
| Client product catalog | data_source | Step 2 — second-priority source for CPT/PLA codes in the hierarchy. | If unavailable, use manual review if needed. |
| Manual review | human_process | Step 2 — third-priority fallback for CPT/PLA code fetch if historical claims data and client product catalog do not provide the needed codes. | NOT_IN_SOURCE |
| Payer attributes | data_object | Step 3 — the agent captures payer type (e.g. Medicaid MCO / IPA), state, parent organization, program (Medicaid / Medicare / Commercial), and fee model details (reimbursement type and pricing reference such as CAMMIS or CMS CLFS). | NOT_IN_SOURCE |
| Policy sources | data_object | Step 4 — the agent identifies all applicable policy sources, ordered by governance hierarchy, and tags each with access_method and data_confidence. | If a source is flagged not_accessible, add it to a manual retrieval list with a suggested action. |
| Manual retrieval list | data_object | Step 4 — receives sources flagged not_accessible, along with a suggested action. | NOT_IN_SOURCE |
| User confirmation | human_gate | Step 5 — the agent pauses and requires explicit user confirmation before any downstream policy work begins. | If the user chooses Re-run, restart from Step 2 with updated inputs and rebuild the plan from scratch. |
| Research Agent | downstream_agent | Step 5 — on Approve, the Payer Intelligence Agent passes the finalized plan to the Research Agent for execution. | NOT_IN_SOURCE |

### 32. Auditability

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** What must be logged, retained, and made available for audit: both technical execution logs and business-level decision trails.

- **What must be logged**
  - **Step-by-step execution trail** for the deterministic planning layer, including:
    - payer name input
    - payer name cleaning and validation against the **Payer table**
    - whether a match was found
    - whether the agent performed a **web search to identify the payer details**
    - assigned **confidence level**
    - CPT/PLA code fetch source selection using the priority hierarchy: **historical claims data → client product catalog → manual review**
    - each CPT/PLA code and its **source tag**: **claims, catalog, or manual**
    - payer attributes captured: **payer type, state, parent organization, program, fee model details**
    - each policy source identified in Step 4 with mandatory tags:
      - **access_method**: `chrome_direct_page / google_ai_overview / uploaded_pdf / not_accessible`
      - **data_confidence**: `verified / high / inferred / not_found`
    - any source flagged **not_accessible**
    - the **manual retrieval list** and its **suggested action**
    - the **complete research plan** shown at the confirmation gate
    - the user’s action at Step 5: **Approve / Override (Modify Plan) / Re-run**
    - if overridden, the specific changes to **payer classification (archetype), CPT/PLA code list, Policy sources**
    - if re-run, the restart from **Step 2 with updated inputs** and the rebuilt plan
  - Log the fact that **“No downstream policy work [occurs] until the user approves.”**

- **Log granularity**
  - Record at the **step level** and at the **item level** for:
    - each CPT/PLA code
    - each policy source
    - each source tag and confidence tag
    - each user confirmation action
  - Preserve the **ordered sequence** of the five steps and the **confirmation gate**.

- **Audit record content**
  - Include enough detail to reconstruct the plan without storing unnecessary content:
    - payer input and validation outcome
    - resolved payer details from the Payer table or web search outcome
    - code list with source tags
    - payer attributes summary
    - source list with access method and confidence
    - manual retrieval list and suggested action
    - final user decision and any overrides/re-run inputs

- **Retention**
  - **NOT_IN_SOURCE**

- **Access controls**
  - **NOT_IN_SOURCE**

- **Audit request process**
  - **NOT_IN_SOURCE**

- **Compliance bindings**
  - The source explicitly requires traceability via source tags:
    - “**Each code is tagged by its source (claims, catalog, or manual) to ensure traceability, accuracy, and completeness.**”
    - “**Each source carries two mandatory tags**” for access method and data confidence.
  - The confirmation gate is itself an auditable control point because “**No downstream policy work [occurs] until the user explicitly confirms.**”


## Contract Boundaries

### 33. Input Validation

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** What inputs are valid from a product perspective: acceptable formats, value ranges, and edge cases the agent supports. Product Engineer implements the checks.

- **Accepted input:** a single **payer name** only. The source states: “**The agent takes a single input: the payer name.**”
- **Validation behavior:** the name is **cleaned and validated against the Payer table**.
- **Valid match:** if the cleaned payer name **matches the Payer table**, the agent reads payer details such as **“Primary Payor Group Name”** and **state** directly from the data.
- **No match / edge case:** if **no match is found**, the agent **performs a web search to identify the payer details**, assigns a **confidence level**, and **asks the user to review and confirm before continuing**.
- **Polite rejection / user-facing handling:** the source does not define a hard invalid-input error message; the supported fallback for an unmatched payer name is to **“review and confirm”** after web search and confidence assignment.
- **Not supported as input contract:** no other input fields, formats, or value ranges are specified in the source.

### 34. Source Constraints

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** Which input sources the product supports and which are explicitly out of scope. A product scoping decision, not a technical filter.

- Supported input sources:
  - A single payer name as the agent’s initial input: “The agent takes a single input: the payer name.”
  - User-approved overrides during the confirmation gate, including policy-source updates via:
    - “Document upload (PDF, Word, scanned files)”
    - “Policy / article URL entry”
    - “Copy-paste of policy content or excerpts”
    - “Upload of screenshots or images”
  - Re-run inputs that restart the process from Step 2: “Restarts the process from Step 2 with updated inputs” and “Rebuilds the plan from scratch.”

- Out of scope / unsupported as initial production inputs:
  - Any downstream policy work before user approval: “No downstream policy work until the user approves.”
  - Direct progression without confirmation: “The agent presents the complete research plan and pauses.”
  - Inputs other than the payer name at Step 1 are not described as supported initial inputs.

- User-facing behavior for unsupported sources:
  - The agent should not proceed with downstream work and must wait for explicit user confirmation: “No downstream policy work until the user explicitly confirms.”
  - If the payer name is not matched, the agent performs a web search, assigns a confidence level, and asks the user to review and confirm before continuing: “If no match is found, the agent performs a web search… It then assigns a confidence level and asks the user to review and confirm before continuing.”

### 35. Output Schema

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Exact structure, format, and content requirements for every output this agent produces. Downstream systems depend on this contract.

OrchestrationResult {
  workflowId: string
  status: 'completed' | 'failed' | 'escalated'
  childResults: Array<{ agentId: string, status: string, confidence: number }>
  aggregateConfidence: number (0.0-1.0)
  processingTimeMs: number
  escalations: Array<{ reason: string, agentId: string }>
}

### 36. Rejection Rules

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** How and when the agent declines to produce output. Defines the user experience of rejection: what the user sees, why, and what they can do next.

- The agent declines to produce downstream output until the user explicitly confirms the plan: “**No downstream policy work until the user approves**” and “**No downstream work begins until the user explicitly confirms**.”
- Rejection trigger: when the process is at the **Step 5: Confirmation Gate — User Review** and the user has **not** selected **Approve**.
- User-facing rejection message: present the **complete research plan** and pause, showing “**payer attributes summary, resolved CPT/PLA code list with source tags, and the full research plan with access method and confidence**.”
- Recovery path:
  - **Approve** → “**Finalizes the plan and Passes it to the Research Agent for execution**.”
  - **Override (Modify Plan)** → user can “**add / edit / remove across all components**” including “**Payer classification (archetype), CPT/PLA code list, Policy sources**,” with dependent layers automatically updated.
  - **Re-run** → “**Restarts the process from Step 2 with updated inputs**” and “**Rebuilds the plan from scratch**.”
- Additional rejection behavior from Step 1: if the payer name is not found in the Payer table, the agent “**performs a web search to identify the payer details**,” assigns a confidence level, and “**asks the user to review and confirm before continuing**.”
