# Architecture

> Agent: **Payer Intelligence Agent aka Input Agent** (id: c6e9d908-72bd-4670-abee-59959c211301)
> Tier 2 reference — load when implementing the agent runtime.

## Runtime composition

### Session persistence

session

### Workflow state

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

### Transcript compaction

Default: Not applicable for single-shot agents.
For multi-turn agents:
- Max context: 80% of model window
- Compaction trigger: Context exceeds 60% of window
- Strategy: Summarize oldest 50% of tool call results, preserve system prompts and latest 3 results verbatim

### Tool pool groupings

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

### Configuration profiles

Production:
  maxConcurrentAgents: 10, agentTimeout: 120s, stateCheckpointInterval: 30s
Staging:
  maxConcurrentAgents: 5, agentTimeout: 300s, stateCheckpointInterval: 10s
Development:
  maxConcurrentAgents: 2, agentTimeout: 600s, stateCheckpointInterval: 5s

### System event logging

Log format: Structured JSON
Fields per tool call: { agentId, toolName, startTime, duration_ms, tokenCount, status, errorCode }
Levels: INFO for success, WARN for degradation, ERROR for failures
Destination: Application Insights + Log Analytics
Retention: 90 days hot, 1 year cold

### Event routing

Transport: Azure Service Bus (topics)
Delivery: At-least-once with deduplication
Ordering: Per-workflow ordering guaranteed (session-based)
Dead-letter: Failed deliveries route to DLQ after 3 retries
Latency SLA: Events delivered within 500ms of emission

### Declared endpoints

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

### Auth boundaries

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

### Trust classification

| Connection | Trust Level | Rationale | Validation Posture |
| --- | --- | --- | --- |
| Payer table | internal-trusted | Step 1 says the agent "cleaned and validated against the Payer table" and, if a match is found, "reads key details such as Primary Payor Group Name, state directly from the data." This indicates an internal source used as the primary lookup for the deterministic planning layer. | Light validation: clean input and schema-check the returned payer details against expected fields. |
| Historical claims data | internal-trusted | Step 2 sources CPT/PLA codes using a priority hierarchy that starts with "historical claims data," which is an internal source in the agent's code-fetch workflow and is used before catalog or manual review. | Light validation: verify code format and source tag for traceability. |
| Client product catalog | internal-trusted | Step 2 places "client product catalog" after historical claims data in the CPT/PLA code priority hierarchy, indicating an internal connected system used for code sourcing. | Light validation: check code presence and source tag consistency. |
| Manual review | internal-untrusted | Step 2 explicitly allows "manual review if needed," and Step 4/5 include user-driven override and re-run actions. Because this input is human-provided and can be modified across all components, it should be treated as lower-trust input requiring stricter checking. | Strict input checking: validate codes, payer attributes, and policy-source edits before acceptance. |
| Web search | external-unverified | Step 1 states that if no payer-table match is found, "the agent performs a web search to identify the payer details" and then "assigns a confidence level and asks the user to review and confirm before continuing." The source does not claim the web result is verified, so it is external and unverified. | Strict input checking: require confidence labeling, user confirmation, and cross-check against payer-table data when available. |
| Policy sources (chrome_direct_page / google_ai_overview / uploaded_pdf / not_accessible) | external-unverified | Step 4 defines source retrieval methods including "chrome_direct_page," "google_ai_overview," and "uploaded_pdf," and says each source carries a "data_confidence" of "verified / high / inferred / not_found." Because the document does not state that these endpoints are inherently trusted and explicitly includes inferred/not_found states, they should be treated as external and not uniformly verified. | Strict input checking: validate access_method and data_confidence tags, and require manual retrieval for not_accessible sources. |

### Dependency registry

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

### Auditability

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

### Compliance bindings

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

## Diagrams

- [`diagrams/agent-architecture.mmd`](../diagrams/agent-architecture.mmd) — Mermaid source
- [`diagrams/agent-architecture.png`](../diagrams/agent-architecture.png) — rendered (regenerated by exporter)
