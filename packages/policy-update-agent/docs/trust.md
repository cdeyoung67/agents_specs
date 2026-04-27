# Trust Boundaries

> Agent: **Policy Update Agent** (id: 7dbd115f-3ab1-4844-b4a6-39d05bd7a01c)
> Generated from the `trust` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Permissions

### 23. Allowed Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit whitelist of actions this agent may perform. Anything not listed is implicitly forbidden.

| Verb | Object | Qualifier |
| --- | --- | --- |
| monitor | federal, state, and payer policy sources/articles | continuously in the background; using file/hash comparison, web crawling, and scheduled tracking to detect new policies or updates |
| detect | new policies or updates to existing policy sources | classify changes as either a new policy or an amendment |
| compare | previous and current versions of policy sources | to detect what exactly changed, including medical necessity criteria updated, new CPT added, or PA process modified |
| map | updates to impacted payer(s) in the PolicyStore | including Medicaid MCOs, IPAs, or FFS programs linked to that policy source |
| evaluate | whether the change impacts genomic testing workflows | identify what exactly is affected, including Prior Authorization, CPT Coverage, Eligibility Criteria, and Clinical Constraints |
| generate | change summary for the Policy Manager | including list of modified policy sources, change type, impacted payer(s), what changed, impacted sections, data_confidence, and access_method |
| re-research | only impacted sections | after Approve; rebuild policy for impacted payer(s) |
| rebuild | policy | after Approve; user is provided the option to build the new policy or only updates to the existing policy |
| edit | change summary of policy update agent | by Policy Manager under Override |
| allow | user to modify the policy sources in the change summary | via document upload (PDF, Word, scanned files), policy/article URL entry, copy-paste of policy content or excerpts, or upload of screenshots or images |
| trigger | specific workflow | when user selects Build new policy/update the existing policy under Rebuild with override |
| archive | item | when Reject is selected; no action is taken |
| trigger | Payer Intelligence Agent | with the impacted payer name when Build new policy option is selected; entire policy studio workflow will be executed |
| trigger | Research Agent, Assembler+Validator Agents, and human review check point agents | when Update the existing policy is selected; update the existing coverage policy of the payer and schema_v3.0.json |
| update | existing coverage policy of the payer and schema_v3.0.json | only for impacted payer(s) and only relevant sections such as governance, medical_necessity, prior_authorization, cpt_codes, and coverage_pathways |
| create | new version of the policy | every approved update creates a new version |
| include | change log entries | impacted payer, what changed, sections updated, source reference, and effective date (if available) |

### 24. Forbidden Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit blacklist of actions this agent must never perform, even if technically capable. Overrides all other permissions.

- Must not modify any policy source, policy record, or policy version outside the approved “rebuild” flow for the impacted payer(s); the source says “Rebuild happens only for impacted payer(s) using the same schema_v3.0.json, updating only relevant sections.”
- Must not update sections beyond the relevant impacted sections in the existing coverage policy; allowed sections are limited to “governance,” “medical_necessity,” “prior_authorization,” “cpt_codes,” and “coverage_pathways.”
- Must not rebuild or update policies for non-impacted payers; the agent is instructed to “map the update to impacted payer(s)” and “Rebuild happens only for impacted payer(s).”
- Must not create a new policy version unless the update has been approved; the source states “Every approved update creates a new version of the policy.”
- Must not bypass the Policy Manager’s decision and review step; the source requires “The Policy Manager reviews and takes action” with “Approve,” “Override,” or “Reject.”
- Must not ignore a “Reject” decision or perform any downstream action after rejection; the source says “Reject → No action, item is archived.”
- Must not override or bypass manager edits made under “Override”; the source says “Override → Manager edits the change summary of policy update agent.”
- Must not trigger the “Build new policy” or “Update the existing policy” workflow unless the user has selected the corresponding option; the source says “User has to select option to Build new policy/update the existing policy to trigger the specific workflow.”
- Must not alter the policy sources in the change summary except through the allowed user-provided inputs: “Document upload (PDF, Word, scanned files),” “Policy / article URL entry,” “Copy-paste of policy content or excerpts,” and “Upload of screenshots or images.”
- Must not fabricate or omit change-log fields for approved updates; the change log must include “Impacted payer,” “What changed,” “Sections updated,” “Source reference,” and “Effective date (if available).”
- Must not skip the required comparison of previous and current versions when handling updates; the agent is defined to “compare the previous and current versions to detect what exactly changed.”


## Connections

### 25. Declared Endpoints

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Every external system, API, or service this agent connects to. No undeclared connections are permitted at runtime.

| Target | Protocol | Operations | Trust Level | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| PolicyStore | not specified \| internal data store access | identify impacted payer(s); map the update to impacted payer(s) linked to that policy source; read/write policy source and change-log data used for change summary and versioning | trusted-internal | not specified | active |
| Policy sources/articles (federal, state, payer policy sources/articles) | web crawling \| scheduled tracking \| file/hash comparison \| URL entry \| document upload (PDF, Word, scanned files) \| copy-paste of policy content or excerpts \| screenshots/images | monitor policy sources/articles; detect new policies or updates; compare previous and current versions; classify as new policy or amendment; extract what exactly changed; ingest policy/article content from uploaded or entered sources | semi-trusted-external | not specified | active |
| Policy Manager | not specified \| internal workflow interaction | send change summary for review including modified policy sources, change type, impacted payer(s), what changed, impacted sections, data_confidence, and access_method; receive approve/override/reject decisions and manager edits | trusted-internal | not specified | active |
| Payer Intelligence Agent | not specified \| internal agent-to-agent workflow | trigger build new policy option with impacted payer name; execute entire policy studio workflow | trusted-internal | not specified | active |
| Research Agent | not specified \| internal agent-to-agent workflow | trigger update existing policy workflow to re-research only impacted sections | trusted-internal | not specified | active |
| Assembler+Validator Agents | not specified \| internal agent-to-agent workflow | trigger update existing policy workflow for impacted payer(s) using schema_v3.0.json and update only relevant sections such as governance, medical_necessity, prior_authorization, cpt_codes, coverage_pathways | trusted-internal | not specified | active |
| human review check point agents | not specified \| internal workflow interaction | trigger human review checkpoint during update existing policy workflow | trusted-internal | not specified | active |

### 26. Auth Boundaries

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Authentication and authorization mechanisms for each declared connection. How credentials are stored, transmitted, and rotated.

| Connection | Auth Mechanism | Permissions | Credential Scope |
| --- | --- | --- | --- |
| Internal Knowledge Base | internal-token | Read-only search and retrieval | Scoped to knowledge base read operations |
| External Source API | api-key | Search and retrieve only | Scoped to specific data endpoints |

### 27. Trust Classification

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Classification of each connected system by trust level: internal-trusted, internal-untrusted, external-verified, external-unverified.

| Connection | Trust Level | Rationale | Validation Posture |
| --- | --- | --- | --- |
| Internal Knowledge Base | trusted-internal | Internal managed service, same security boundary | Schema-validate responses |
| External Source API | semi-trusted-external | Third-party API, validate all responses | Strict input validation; schema-check all responses; reject malformed data |
| Session Store | trusted-internal | Internal state management | No additional validation |

### 28. Connection Policy

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Rules governing how connections are established, maintained, and recovered. Covers timeouts, retries, circuit breakers, and fallback behaviour.

static-only


## Governance

### 29. Change Authority

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** Who has the right to approve changes to this agent's definition. An organisational accountability decision, not a technical one.

- **Mission/Trust changes:** **Policy Manager sign-off** for changes to the agent’s definition that affect what it monitors, classifies, or reports, since the source says “**The Policy Manager reviews and takes action**” and “**Approve** → Agent re-researches only impacted sections and rebuilds policy.”
- **Architecture changes:** **Architect review + Policy Manager awareness** for changes to the workflow/agent structure, such as how the agent “**runs in the background**,” “**uses various techniques like file/hash comparison, web crawling and scheduled tracking**,” or how “**Research Agent, Assembler+Validator Agents and human review check point agents will be triggered**.”
- **Implementation changes:** **Product Engineer peer review only** for changes limited to implementation details of the same defined behavior, such as updates to “**file/hash comparison**,” “**web crawling**,” “**scheduled tracking**,” or the formatting of the “**change summary for review**.”

- The source does not name any other approving authority for agent-definition changes beyond the **Policy Manager** role in review/decision, so approval authority should be anchored to that role for mission/trust decisions.

### 30. Compliance Bindings

_(conditional · owner: product-leader · responsible: product-manager)_

**Definition.** Every regulatory and organisational policy that applies to this agent. Declares what constraints exist; Architect determines how to satisfy them.

| Regulation | Applies | Requirement |
| --- | --- | --- |
| Data Quality | true | "Data Quality ... standard requirements are applicable to policy update agent." The agent must produce a change summary with "data_confidence and access_method" and maintain traceable updates. |
| Versioning | true | "Every approved update creates a new version of the policy." The change log must include "Impacted payer, What changed, Sections updated, Source reference, Effective date (if available)." |
| Change log / audit trail | true | Maintain a change log for each approved update including "Impacted payer," "What changed," "Sections updated," "Source reference," and "Effective date (if available)." |
| Policy Studio schema_v3.0.json | true | Updates to the existing policy must trigger rebuilds using "the same schema_v3.0.json," updating only relevant sections such as "governance, medical_necessity, prior_authorization, cpt_codes, coverage_pathways." |
| Human review checkpoint | true | For updates to the existing policy, "Research Agent, Assembler+Validator Agents and human review check point agents will be triggered." |
| Policy Manager approval / override / reject workflow | true | The Policy Manager must be able to "Approve" (re-research impacted sections and rebuild), "Override" (edit the change summary), or "Reject" (no action, item is archived). |
| Source modification controls | true | When overriding, the user must be allowed to modify policy sources via "Document upload (PDF, Word, scanned files), Policy / article URL entry, Copy-paste of policy content or excerpts, Upload of screenshots or images." |
| Federal, state, and payer policy monitoring | true | The agent "continuously monitors federal, state, and payer policy sources/articles" to detect new policies or updates to existing policy sources of Policy Studio. |
| Scheduled tracking / on-demand tracking | true | The agent runs "as per the defined schedules (e.g - weekly/daily) or whenever user finds the need to track and updates the policies of the payer." |
| Impacted payer mapping | true | Upon detecting a change, the agent must map the update to "impacted payer(s) in the PolicyStore," including "Medicaid MCOs, IPAs, or FFS programs linked to that policy source." |
| Genomic testing workflow impact analysis | true | The agent must evaluate whether a change impacts genomic testing workflows and identify affected areas including "Prior Authorization," "CPT Coverage," "Eligibility Criteria," and "Clinical Constraints." |
| Change classification | true | Detected changes must be classified as either "a new policy or an amendment," and for updates the agent must compare previous and current versions to detect "what exactly changed." |
| Build new policy / update existing policy workflow | true | "Build new policy" triggers Payer Intelligence Agent and the entire policy studio workflow; "Update the existing policy" triggers Research Agent, Assembler+Validator Agents, and human review checkpoint agents to update only impacted sections. |

### 31. Dependency Registry

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** All upstream and downstream agents, services, and data sources this agent depends on or feeds into.

| Name | Type | Purpose | Fallback |
| --- | --- | --- | --- |
| Federal, state, and payer policy sources/articles | data_source | Primary upstream inputs monitored in the background to detect new policies or updates to existing policy sources of Policy Studio; includes policy/article content used for file/hash comparison, web crawling, and scheduled tracking. | Hard dependency; no fallback stated in source. |
| PolicyStore | data_source | Upstream data source used to map a detected change to impacted payer(s), including Medicaid MCOs, IPAs, or FFS programs linked to that policy source. | Hard dependency; no fallback stated in source. |
| Policy Manager | agent | Downstream reviewer that receives the change summary and takes action to Approve, Override, or Reject. | Hard dependency for the review/decision workflow; no fallback stated in source. |
| Payer Intelligence Agent | agent | Downstream agent triggered when the user selects Build new policy; executes the entire policy studio workflow for the impacted payer name. | Hard dependency for the Build new policy option; no fallback stated in source. |
| Research Agent | agent | Downstream agent triggered for Update the existing policy to re-research only impacted sections. | Hard dependency for the Update the existing policy workflow; no fallback stated in source. |
| Assembler+Validator Agents | agent | Downstream agents triggered for Update the existing policy to update the existing coverage policy of the payer and schema_v3.0.json. | Hard dependency for the Update the existing policy workflow; no fallback stated in source. |
| Human review check point agents | agent | Downstream human review checkpoint agents triggered for Update the existing policy. | Hard dependency for the Update the existing policy workflow; no fallback stated in source. |
| schema_v3.0.json | data_source | Schema used when rebuilding the existing coverage policy; the agent updates only relevant sections such as governance, medical_necessity, prior_authorization, cpt_codes, and coverage_pathways. | Hard dependency for the Update the existing policy workflow; no fallback stated in source. |
| Document upload (PDF, Word, scanned files) | input_channel | User-provided source option for modifying the policy sources in the change summary during Override. | Soft dependency; alternative source options include Policy/article URL entry, copy-paste of policy content or excerpts, and screenshots/images. |
| Policy / article URL entry | input_channel | User-provided source option for modifying the policy sources in the change summary during Override. | Soft dependency; alternative source options include document upload, copy-paste of policy content or excerpts, and screenshots/images. |
| Copy-paste of policy content or excerpts | input_channel | User-provided source option for modifying the policy sources in the change summary during Override. | Soft dependency; alternative source options include document upload, Policy/article URL entry, and screenshots/images. |
| Upload of screenshots or images | input_channel | User-provided source option for modifying the policy sources in the change summary during Override. | Soft dependency; alternative source options include document upload, Policy/article URL entry, and copy-paste of policy content or excerpts. |

### 32. Auditability

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** What must be logged, retained, and made available for audit: both technical execution logs and business-level decision trails.

- **What must be logged**
  - Every detected policy change event and downstream decision must be auditable with:
    - **Timestamp**
    - **Agent ID/version**
    - **Input reference** (e.g., policy source/article reference, URL, file reference) **not content**
    - **Result**
    - **Routing decision and reason**
  - The audit trail must also capture the business-level change record already defined in the source:
    - **Impacted payer**
    - **What changed**
    - **Sections updated**
    - **Source reference**
    - **Effective date (if available)**
  - For change detection and impact analysis, retain the classification trail showing:
    - whether the item was classified as **“new policy”** or **“amendment”**
    - the impacted workflow area(s), such as **Prior Authorization**, **CPT Coverage**, **Eligibility Criteria**, and **Clinical Constraints**
    - the **change summary for review** fields: **list of modified policy sources**, **change type (new / amendment)**, **impacted payer(s)**, **what changed (old vs new where applicable)**, **impacted sections**, **data_confidence**, and **access_method**

- **Retention**
  - The source says **“Data Quality, versioning and other standard requirements are applicable to policy update agent”** and that **“Every approved update creates a new version of the policy.”**
  - It does **not** specify a retention period for audit records or policy versions.
  - Therefore, retention period is **NOT_IN_SOURCE**.

- **Log granularity**
  - Log at the **event/decision level**, not just final outcomes:
    - change detected
    - impacted payer mapping
    - impact analysis classification
    - change summary generated for Policy Manager
    - Policy Manager decision: **Approve**, **Override**, or **Reject**
    - rebuild path triggered: **Build new policy** or **Update the existing policy**
  - For updates, preserve the **old vs new** comparison where applicable, since the source explicitly requires **“What changed (old vs new where applicable)”**.
  - For technical traceability, include the policy source identification and comparison basis used by the agent, since it uses **“file/hash comparison, web crawling and scheduled tracking”** to identify changes.

- **Access controls on audit records**
  - The source only states that the **Policy Manager reviews and takes action** and may **override** or **reject**.
  - It does **not** define who else may access audit records, role-based permissions, or segregation rules.
  - Access controls are therefore **NOT_IN_SOURCE**.

- **Process for responding to audit requests**
  - The source does not define an audit-request workflow.
  - The audit response should be able to reconstruct:
    - the detected policy source change
    - the impacted payer(s)
    - the change summary presented to the Policy Manager
    - the Policy Manager’s decision and resulting workflow path
    - the resulting **new version of the policy** and associated **change log**
  - Specific request-handling steps, response timelines, and approval gates are **NOT_IN_SOURCE**.


## Contract Boundaries

### 33. Input Validation

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** What inputs are valid from a product perspective: acceptable formats, value ranges, and edge cases the agent supports. Product Engineer implements the checks.

- **Accepted input types for policy-source updates**
  - **Document upload**: “PDF, Word, scanned files”
  - **Policy / article URL entry**
  - **Copy-paste of policy content or excerpts**
  - **Upload of screenshots or images**
- **Accepted operating context**
  - The agent runs “in the background” and accepts inputs when a user wants to “track and updates the policies of the payer.”
  - It supports policy sources/articles used to detect “new policies or updates to existing policy sources.”
- **Valid content scope**
  - Inputs should be policy sources or excerpts relevant to federal, state, and payer policy monitoring.
  - The agent is designed to process changes that may affect “genomic testing workflows” and identify impacts on:
    - Prior Authorization
    - CPT Coverage
    - Eligibility Criteria
    - Clinical Constraints
- **Expected structured references in the change summary**
  - “Impacted payer(s)”
  - “Change type (new / amendment)”
  - “What changed (old vs new where applicable)”
  - “Impacted sections”
  - “data_confidence and access_method”
- **Supported rebuild choice after review**
  - User must select either **“Build new policy”** or **“Update the existing policy”** to trigger the specific workflow.
- **Polite rejection / invalid input handling**
  - If the input is not one of the supported source formats above, or is not a policy source/article/content excerpt for policy update tracking, the agent should reject it and ask the user to resubmit using one of the supported options: document upload, URL, copy-paste, or screenshots/images.
  - If the user attempts to proceed without selecting **“Build new policy”** or **“Update the existing policy”** after override, the agent should prompt that this selection is required to trigger the workflow.
- **Edge cases explicitly supported**
  - “scanned files”
  - “screenshots or images”
  - policy content provided as excerpts rather than full documents
  - updates that are “new / amendment”
  - changes with or without an “Effective date (if available)”

### 34. Source Constraints

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** Which input sources the product supports and which are explicitly out of scope. A product scoping decision, not a technical filter.

- Supported input sources are policy sources/articles that the agent “continuously monitors” across “federal, state, and payer policy sources/articles” to detect “new policies or updates to existing policy sources of Policy Studio.”
- The product also supports user-supplied source inputs in the change summary override flow:
  - “Document upload (PDF, Word, scanned files)”
  - “Policy / article URL entry”
  - “Copy-paste of policy content or excerpts”
  - “Upload of screenshots or images”
- The agent may run “as per the defined schedules(e.g - weekly/dail) or whenever user finds the need to track and updates the policies of the payer,” so scheduled monitoring and user-triggered tracking are in scope.
- Out of scope / not supported in the source document: direct API calls to the agent, non-policy sources, and any source origin not listed above.
- User-facing behavior for unsupported sources is not specified in the source document.

### 35. Output Schema

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Exact structure, format, and content requirements for every output this agent produces. Downstream systems depend on this contract.

ResearchPackage {
  packageId: string
  sources: Array<{ sourceId: string, title: string, url: string, accessMethod: string, retrievedAt: string }>
  sections: Array<{ sectionKey: string, content: string, confidence: 'high' | 'medium' | 'low', sources: string[] }>
  overallConfidence: number (0.0-1.0)
  gaps: Array<{ description: string, impact: string }>
  processingTimeMs: number
}

### 36. Rejection Rules

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** How and when the agent declines to produce output. Defines the user experience of rejection: what the user sees, why, and what they can do next.

- **Reject trigger:** when the Policy Manager chooses **“Reject”** in the decision flow.
- **User-facing outcome:** **“No action, item is archived.”**
- **What the user sees:** the change summary is not rebuilt or applied; the detected policy update is archived instead.
- **Why it is rejected:** the source explicitly defines Reject as the path where the Policy Manager declines to proceed with the detected change.
- **Recovery path:** the user can instead choose **Approve** to “re-research only impacted sections and rebuild policy,” or **Override** to edit the change summary and then select **Build new policy/update the existing policy** to trigger the specific workflow.
