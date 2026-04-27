# Architecture

> Agent: **Policy Update Agent** (id: 7dbd115f-3ab1-4844-b4a6-39d05bd7a01c)
> Tier 2 reference — load when implementing the agent runtime.

## Runtime composition

### Session persistence

durable

### Workflow state

- **Workflow is resumable at the policy-source / impacted-payer / impacted-section level, not as a single monolithic run.** The agent “runs in the background and continuously monitors federal, state, and payer policy sources/articles,” then on change detection it proceeds through: change detection → “identify impacted payer(s)” → “impact analysis” → “change summary for review” → “decision and rebuild” → versioning/change log.
- **Resumable steps / checkpoints**
  - **Monitoring / change detection**: continuous scheduled tracking (“weekly/daily”) or user-triggered tracking. If interrupted, the agent can resume by re-running the monitoring cycle because it is based on “file/hash comparison, web crawling and scheduled tracking to identify changes.”
  - **Impacted payer mapping**: once a change is detected, the agent maps the update to impacted payer(s) in the PolicyStore. This step is resumable because the source explicitly scopes rebuilds to “impacted payer(s).”
  - **Impact analysis**: the agent evaluates whether the change impacts genomic testing workflows and identifies what exactly is affected (“Prior Authorization,” “CPT Coverage,” “Eligibility Criteria,” “Clinical Constraints”).
  - **Change summary for review**: the agent generates a summary including “List of modified policy sources,” “Change type (new / amendment),” “Impacted payer(s),” “What changed,” “Impacted sections,” and “data_confidence and access_method.”
  - **Decision and rebuild**: this is the main user checkpoint. The Policy Manager can **Approve**, **Override**, or **Reject**. If approved, the agent “re-researches only impacted sections and rebuilds policy.” If overridden, the manager edits the change summary and can modify policy sources via “Document upload,” “Policy / article URL entry,” “Copy-paste,” or “Upload of screenshots or images.” If rejected, “No action, item is archived.”
  - **Rebuild path**:
    - **Build new policy**: triggers “Payer Intelligence Agent with the impacted payer name and entire policy studio workflow will be executed.”
    - **Update the existing policy**: triggers “Research Agent, Assembler+Validator Agents and human review check point agents” to update the existing coverage policy and `schema_v3.0.json`, “updating only relevant sections” such as “governance,” “medical_necessity,” “prior_authorization,” “cpt_codes,” and “coverage_pathways.”
- **What progress the user sees**
  - A **change summary for review** with the exact fields listed above.
  - The decision state: **Approve / Override / Reject**.
  - For rebuilds, the user is told whether the workflow is **“Build new policy”** or **“Update the existing policy.”**
  - The update path is explicitly limited to “only impacted payer(s)” and “only relevant sections.”
- **Unexpected interruption**
  - The source does not describe a formal checkpoint/retry mechanism, but it does define the recovery behavior by scope: on approval, the agent “re-researches only impacted sections” and rebuilds only for “impacted payer(s).”
  - If interrupted before decision, the work can be resumed from the **change summary for review** because that is the explicit handoff point to the Policy Manager.
  - If interrupted after rejection, the item is “archived.”
- **Idempotency / deduplication**
  - Not explicitly stated in the source. The closest source-grounded behavior is that updates create “a new version of the policy” and the change log records “Impacted payer,” “What changed,” “Sections updated,” “Source reference,” and “Effective date (if available),” which supports traceable resumption and avoiding full rebuilds “without rebuilding everything from scratch.”

### Transcript compaction

- **Transcript Compaction:** Not explicitly defined in the source; the document describes the agent’s workflow and outputs, but gives no transcript-pruning policy, token/turn thresholds, or retention rules for long conversation history.
- **NOT_IN_SOURCE**

### Tool pool groupings

- **Policy monitoring / change-detection pool**
  - **Primary capabilities:** continuous monitoring of “federal, state, and payer policy sources/articles,” using “file/hash comparison, web crawling and scheduled tracking” to “detect new policies or updates to existing policy sources.”
  - **Used for:** identifying “new policy” vs “amendment,” and comparing “previous and current versions” to detect “what exactly changed.”
  - **Selection:** used whenever the agent runs “as per the defined schedules (e.g - weekly/dail) or whenever user finds the need to track and updates the policies of the payer.”

- **Payer-impact mapping pool**
  - **Primary capabilities:** map detected changes to “impacted payer(s) in the PolicyStore,” including “Medicaid MCOs, IPAs, or FFS programs linked to that policy source.”
  - **Used for:** identifying which payer(s) are affected by a source update before rebuild or review.

- **Genomic policy impact-analysis pool**
  - **Primary capabilities:** evaluate whether a change impacts “genomic testing workflows” and classify impact across:
    - “Prior Authorization” → “new requirement, change (IPA → MCO), TAT update”
    - “CPT Coverage” → “new code added (e.g., 81415), restriction applied, coverage removed”
    - “Eligibility Criteria” → “expanded … or restricted”
    - “Clinical Constraints” → “new documentation or specialist requirement”
  - **Used for:** determining “what exactly is affected” in the policy update.

- **Change-summary generation pool**
  - **Primary capabilities:** generate a “clear summary for the Policy Manager” including:
    - “List of modified policy sources”
    - “Change type (new / amendment)”
    - “Impacted payer(s)”
    - “What changed (old vs new where applicable)”
    - “Impacted sections (e.g., medical necessity, PA, CPT)”
    - “data_confidence and access_method”
  - **Used for:** review, approval, override, or rejection.

- **Policy rebuild / update orchestration pool**
  - **Primary capabilities:** route the approved change into the correct downstream workflow:
    - **“Build new policy”** → triggers “Payer Intelligence Agent with the impacted payer name and entire policy studio workflow”
    - **“Update the existing policy”** → triggers “Research Agent, Assembler+Validator Agents and human review check point agents”
  - **Used for:** rebuilding only “impacted payer(s)” and only “relevant sections” of `schema_v3.0.json`, including “governance,” “medical_necessity,” “prior_authorization,” “cpt_codes,” and “coverage_pathways.”

- **Versioning / change-log pool**
  - **Primary capabilities:** create a “new version of the policy” for every approved update and record change log fields:
    - “Impacted payer”
    - “What changed”
    - “Sections updated”
    - “Source reference”
    - “Effective date (if available)”
  - **Used for:** keeping each payer policy “current, traceable, and aligned with real policy changes without rebuilding everything from scratch.”

- **Source-ingestion override pool**
  - **Primary capabilities:** allow the user to modify policy sources in the change summary via:
    - “Document upload (PDF, Word, scanned files)”
    - “Policy / article URL entry”
    - “Copy-paste of policy content or excerpts”
    - “Upload of screenshots or images”
  - **Used for:** override workflows before rebuild.

- **Decision handling pool**
  - **Primary capabilities:** support Policy Manager actions:
    - **Approve** → re-research impacted sections and rebuild
    - **Override** → manager edits the change summary
    - **Reject** → “No action, item is archived”
  - **Used for:** controlling whether the update proceeds to rebuild or is archived.

### Configuration profiles

Production:
  temperature: 0.1, max_tokens: 2000, search_top_k: 20, timeout: 30s
Staging:
  temperature: 0.1, max_tokens: 2000, search_top_k: 20, timeout: 60s
Development:
  temperature: 0.3, max_tokens: 4000, search_top_k: 50, timeout: 120s

### System event logging

Log format: Structured JSON
Fields per tool call: { agentId, toolName, startTime, duration_ms, tokenCount, status, errorCode }
Levels: INFO for success, WARN for degradation, ERROR for failures
Destination: Application Insights + Log Analytics
Retention: 90 days hot, 1 year cold

### Event routing

- **Event producers:** The agent emits events when it “detects new policies or updates to existing policy sources,” classifies them as “a new policy or an amendment,” completes “Impact analysis,” generates a “Change summary for review,” and records “Every approved update” in the versioning/change log.
- **Primary consumer / fan-out path:** The source only explicitly names the **Policy Manager** as the review consumer of the change summary: “The agent generates a clear summary for the Policy Manager.” The Policy Manager then drives the next step by **Approve / Override / Reject**.
- **Downstream agent routing on approval:**
  - **Approve + Build new policy option** → triggers **Payer Intelligence Agent** with “the impacted payer name” and “the entire policy studio workflow will be executed.”
  - **Approve + Update the existing policy** → triggers **Research Agent, Assembler+Validator Agents and human review check point agents** to update the existing coverage policy and `schema_v3.0.json`, “only for impacted payer(s)” and “only relevant sections.”
- **Audit / versioning sink:** “Every approved update creates a new version of the policy.” The change log captures “Impacted payer,” “What changed,” “Sections updated,” “Source reference,” and “Effective date (if available),” which implies an audit trail for approved updates.
- **Failure / undeliverable handling:** For **Reject**, “No action, item is archived.” The source does not specify retry, dead-letter, or other undeliverable-event handling.
- **Event routing behavior:** Routing is conditional on the Policy Manager decision; the same detected change can fan out to different workflows depending on whether the user chooses “Build new policy” or “Update the existing policy.”

### Declared endpoints

| Target | Protocol | Operations | Trust Level | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| PolicyStore | not specified \| internal data store access | identify impacted payer(s); map the update to impacted payer(s) linked to that policy source; read/write policy source and change-log data used for change summary and versioning | trusted-internal | not specified | active |
| Policy sources/articles (federal, state, payer policy sources/articles) | web crawling \| scheduled tracking \| file/hash comparison \| URL entry \| document upload (PDF, Word, scanned files) \| copy-paste of policy content or excerpts \| screenshots/images | monitor policy sources/articles; detect new policies or updates; compare previous and current versions; classify as new policy or amendment; extract what exactly changed; ingest policy/article content from uploaded or entered sources | semi-trusted-external | not specified | active |
| Policy Manager | not specified \| internal workflow interaction | send change summary for review including modified policy sources, change type, impacted payer(s), what changed, impacted sections, data_confidence, and access_method; receive approve/override/reject decisions and manager edits | trusted-internal | not specified | active |
| Payer Intelligence Agent | not specified \| internal agent-to-agent workflow | trigger build new policy option with impacted payer name; execute entire policy studio workflow | trusted-internal | not specified | active |
| Research Agent | not specified \| internal agent-to-agent workflow | trigger update existing policy workflow to re-research only impacted sections | trusted-internal | not specified | active |
| Assembler+Validator Agents | not specified \| internal agent-to-agent workflow | trigger update existing policy workflow for impacted payer(s) using schema_v3.0.json and update only relevant sections such as governance, medical_necessity, prior_authorization, cpt_codes, coverage_pathways | trusted-internal | not specified | active |
| human review check point agents | not specified \| internal workflow interaction | trigger human review checkpoint during update existing policy workflow | trusted-internal | not specified | active |

### Auth boundaries

| Connection | Auth Mechanism | Permissions | Credential Scope |
| --- | --- | --- | --- |
| Internal Knowledge Base | internal-token | Read-only search and retrieval | Scoped to knowledge base read operations |
| External Source API | api-key | Search and retrieve only | Scoped to specific data endpoints |

### Trust classification

| Connection | Trust Level | Rationale | Validation Posture |
| --- | --- | --- | --- |
| Internal Knowledge Base | trusted-internal | Internal managed service, same security boundary | Schema-validate responses |
| External Source API | semi-trusted-external | Third-party API, validate all responses | Strict input validation; schema-check all responses; reject malformed data |
| Session Store | trusted-internal | Internal state management | No additional validation |

### Dependency registry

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

### Auditability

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

### Compliance bindings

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

## Diagrams

- [`diagrams/agent-architecture.mmd`](../diagrams/agent-architecture.mmd) — Mermaid source
- [`diagrams/agent-architecture.png`](../diagrams/agent-architecture.png) — rendered (regenerated by exporter)
