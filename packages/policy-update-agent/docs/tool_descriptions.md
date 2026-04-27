# Tool Descriptions

> Agent: **Policy Update Agent** (id: 7dbd115f-3ab1-4844-b4a6-39d05bd7a01c)
> Generated from the `tools` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Tool Registry

### 10. Available Tools

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** The tools this agent needs to fulfil its mission, defined from a product requirements perspective. Architect reviews feasibility.

| Tool Name | Category | Version | Status | Purpose |
| --- | --- | --- | --- | --- |
| Policy source monitoring and change detection | monitoring | unspecified | active | Continuously monitors federal, state, and payer policy sources/articles to detect new policies or updates using file/hash comparison, web crawling, and scheduled tracking. |
| Policy version comparison and diff detection | analysis | unspecified | active | Compares previous and current policy versions to identify what changed, such as updated medical necessity criteria, new CPT codes, or PA process modifications. |
| PolicyStore payer mapping lookup | data lookup | unspecified | active | Maps detected policy changes to impacted payer(s) in the PolicyStore, including Medicaid MCOs, IPAs, or FFS programs linked to the policy source. |
| Genomic testing impact analysis | analysis | unspecified | active | Evaluates whether a policy change impacts genomic testing workflows and identifies affected areas such as prior authorization, CPT coverage, eligibility criteria, and clinical constraints. |
| Policy change summary generation | generation | unspecified | active | Produces the review summary for the Policy Manager, including modified policy sources, change type, impacted payer(s), what changed, impacted sections, data_confidence, and access_method. |
| Policy source intake | ingestion | unspecified | active | Accepts user-provided policy sources for override workflows via document upload (PDF, Word, scanned files), policy/article URL entry, copy-paste of policy content or excerpts, and screenshots or images. |
| Policy rebuild trigger | workflow orchestration | unspecified | active | Triggers the appropriate rebuild path after approval or override, including build new policy or update the existing policy workflows. |
| Policy versioning and change log writer | data management | unspecified | active | Creates a new policy version for every approved update and records the change log fields: impacted payer, what changed, sections updated, source reference, and effective date if available. |

### 11. Tool Descriptions

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Functional description of each registered tool: what it does, input/output contract, latency, and side effects.

- **Policy source monitoring / change detection**
  - **Used for:** continuously monitoring “federal, state, and payer policy sources/articles” to “detect new policies or updates to existing policy sources of Policy Studio.”
  - **How it works:** uses “file/hash comparison, web crawling and scheduled tracking” to identify changes.
  - **Input:** policy sources/articles, scheduled runs (“weekly/dail”) or user-triggered tracking.
  - **Output:** detected change event classified as “a new policy or an amendment.”
  - **Latency:** runs “in the background” on defined schedules or “whenever user finds the need to track.”
  - **Side effects:** creates a change candidate for downstream review; no direct policy rebuild yet.

- **Version comparison / change extraction**
  - **Used for:** when an update is detected, “compares the previous and current versions to detect what exactly changed.”
  - **Input:** previous version and current version of the policy source.
  - **Output:** change details such as “medical necessity criteria updated, new CPT added, PA process modified.”
  - **Latency:** invoked after change detection; no explicit SLA in source.
  - **Side effects:** produces structured change details for summary and impact analysis.

- **Impacted payer mapping**
  - **Used for:** mapping the update to “impacted payer(s) in the PolicyStore.”
  - **Input:** detected policy source change.
  - **Output:** impacted payer list, including “Medicaid MCOs, IPAs, or FFS programs linked to that policy source.”
  - **Latency:** part of the post-detection workflow.
  - **Side effects:** associates the change with payer records in PolicyStore.
  - **Examples from source:** “A DHCS (California) update → impacts Medi-Cal payers like RCMG CA, AltaMed CA”; “A Carelon guideline update → impacts all payers using Carelon as UM vendor.”

- **Impact analysis (Genomic testing focused)**
  - **Used for:** determining whether the change impacts “genomic testing workflows” and identifying “what exactly is affected.”
  - **Input:** detected change plus impacted payer context.
  - **Output:** impacted areas such as:
    - “Prior Authorization” → “new requirement, change (IPA → MCO), TAT update”
    - “CPT Coverage” → “new code added (e.g., 81415), restriction applied, coverage removed”
    - “Eligibility Criteria” → “expanded … or restricted”
    - “Clinical Constraints” → “new documentation or specialist requirement”
  - **Latency:** performed after payer mapping, before review summary.
  - **Side effects:** none stated beyond generating impact findings.

- **Change summary generation**
  - **Used for:** producing “a clear summary for the Policy Manager.”
  - **Input:** modified policy sources, change classification, impacted payer(s), old vs new details, impacted sections, “data_confidence and access_method.”
  - **Output:** review-ready summary including:
    - “List of modified policy sources”
    - “Change type (new / amendment)”
    - “Impacted payer(s)”
    - “What changed (old vs new where applicable)”
    - “Impacted sections (e.g., medical necessity, PA, CPT)”
    - “data_confidence and access_method”
  - **Latency:** generated before Policy Manager decision.
  - **Side effects:** creates the review artifact used for approve/override/reject.

- **Policy source modification intake for override**
  - **Used for:** allowing the user to “modify the policy sources in the change summary.”
  - **Input:** one or more of:
    - “Document upload (PDF, Word, scanned files)”
    - “Policy / article URL entry”
    - “Copy-paste of policy content or excerpts”
    - “Upload of screenshots or images”
  - **Output:** updated change summary / revised source set.
  - **Latency:** user-driven.
  - **Side effects:** changes the source set used for rebuild with override.

- **Rebuild trigger: Build new policy**
  - **Used for:** when user selects “Build new policy.”
  - **Input:** impacted payer name.
  - **Output:** triggers “Payer Intelligence Agent” and “the entire policy studio workflow will be executed.”
  - **Latency:** on approval/selection.
  - **Side effects:** starts full new-policy workflow.

- **Rebuild trigger: Update the existing policy**
  - **Used for:** when user selects “Update the existing policy.”
  - **Input:** impacted payer(s), same “schema_v3.0.json,” and only impacted sections.
  - **Output:** triggers “Research Agent, Assembler+Validator Agents and human review check point agents” to update the existing coverage policy.
  - **Scope:** updates only relevant sections such as “governance, medical_necessity, prior_authorization, cpt_codes, coverage_pathways.”
  - **Latency:** on approval/selection.
  - **Side effects:** updates the existing payer policy rather than rebuilding from scratch.

- **Decision handling**
  - **Approve:** agent “re-researches only impacted sections and rebuilds policy.”
  - **Override:** manager edits the change summary; rebuild proceeds only after user selects “Build new policy/update the existing policy.”
  - **Reject:** “No action, item is archived.”
  - **Side effects:** approve/override can trigger rebuild; reject archives the item.

- **Versioning and change log**
  - **Used for:** creating a new policy version for “Every approved update.”
  - **Input:** approved update details.
  - **Output:** new version plus change log containing:
    - “Impacted payer”
    - “What changed”
    - “Sections updated”
    - “Source reference”
    - “Effective date (if available)”
  - **Side effects:** persists version history and traceability for payer policy updates.

### 12. Tool Versions

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Pinned version identifiers for each tool. Ensures reproducibility and safe, intentional upgrades.

- **Pinned versions:** NOT_IN_SOURCE
- The source document does not name any specific tools or version identifiers to pin. It only states that the agent uses “various techniques like file/hash comparison, web crawling and scheduled tracking” and that “Research Agent, Assembler+Validator Agents and human review check point agents will be triggered,” but no tool version numbers, deployment tags, or release identifiers are provided.
- **Upgrade approval policy:** NOT_IN_SOURCE
- **Sign-off for version changes:** NOT_IN_SOURCE


## Tool Assemblies

### 13. Tool Pool Groupings

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Logical groupings of tools into reusable pools that can be assigned to agent types or workflow stages as a unit.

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
| Policy Studio tool assemblies for policy monitoring, change detection, impacted payer mapping, policy comparison, change summary, rebuild/update workflows, and versioning/change log | production | Agent archetype: Policy Update Agent. Permitted assemblies are those needed to continuously monitor federal, state, and payer policy sources/articles; perform file/hash comparison, web crawling, and scheduled tracking; identify new policy vs amendment; compare previous and current versions; map impacted payer(s) in PolicyStore; generate change summaries; and trigger rebuild/update workflows with Research Agent, Assembler+Validator Agents, and human review checkpoint agents. The source also states that 'Data Quality, versioning and other standard requirements are applicable to policy update agent.' |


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

durable

### 18. Workflow State

_(conditional · owner: product-manager · responsible: architect)_

**Definition.** The user's expectation of progress visibility and resumability in multi-step workflows. Defines what 'pick up where I left off' means.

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

### 19. Transcript Compaction

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** Strategy for pruning long conversation transcripts to stay within context limits without discarding critical information.

- **Transcript Compaction:** Not explicitly defined in the source; the document describes the agent’s workflow and outputs, but gives no transcript-pruning policy, token/turn thresholds, or retention rules for long conversation history.
- **NOT_IN_SOURCE**


## Streaming & Events

### 20. Streaming Events

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** Real-time event emissions during agent execution: partial results, progress indicators, status updates. Required for responsive user interfaces.

| Event Name | Trigger | Payload Schema | Consumers |
| --- | --- | --- | --- |
| policy_update.detected | A change is detected by file/hash comparison, web crawling, or scheduled tracking | { source_type, source_reference, change_type: 'new policy' \| 'amendment', detected_at, access_method, data_confidence } | Policy Manager, Dashboard |
| policy_update.impacted_payers_identified | The agent maps the update to impacted payer(s) in the PolicyStore | { source_reference, impacted_payers, detected_at } | Policy Manager, Dashboard |
| policy_update.impact_analysis_completed | The agent evaluates whether the change impacts genomic testing workflows | { impacted_payers, impacted_sections: ['prior_authorization','cpt_coverage','eligibility_criteria','clinical_constraints'], what_changed, detected_at } | Policy Manager, Dashboard |
| policy_update.change_summary_ready | The agent generates a clear summary for the Policy Manager | { modified_policy_sources, change_type, impacted_payers, what_changed, impacted_sections, data_confidence, access_method, source_reference, effective_date } | Policy Manager, Dashboard |
| policy_update.approved | Policy Manager selects Approve | { impacted_payers, approved_at, rebuild_option: 'build new policy' \| 'update the existing policy' } | Policy Manager, Research Agent, Assembler Agent, Validator Agent, Human review checkpoint agents, Dashboard |
| policy_update.overridden | Policy Manager selects Override and edits the change summary | { impacted_payers, overridden_at, edited_change_summary, modified_policy_sources } | Policy Manager, Dashboard |
| policy_update.rejected | Policy Manager selects Reject | { impacted_payers, rejected_at, status: 'archived' } | Policy Manager, Dashboard |
| policy_update.rebuild_started | User selects Build new policy or Update the existing policy after approval or override | { impacted_payers, rebuild_mode: 'build new policy' \| 'update the existing policy', schema_version: 'schema_v3.0.json' } | Policy Manager, Research Agent, Assembler Agent, Validator Agent, Human review checkpoint agents, Dashboard |
| policy_update.new_policy_build_triggered | Build new policy option is selected | { impacted_payer, workflow: 'Payer Intelligence Agent' } | Payer Intelligence Agent, Dashboard |
| policy_update.existing_policy_update_triggered | Update the existing policy option is selected | { impacted_payers, workflow: ['Research Agent','Assembler Agent','Validator Agent','human review checkpoint agents'], schema_version: 'schema_v3.0.json', updated_sections: ['governance','medical_necessity','prior_authorization','cpt_codes','coverage_pathways'] } | Research Agent, Assembler Agent, Validator Agent, human review checkpoint agents, Dashboard |
| policy_update.version_created | Every approved update creates a new version of the policy | { impacted_payer, what_changed, sections_updated, source_reference, effective_date, version_created_at } | Policy Manager, Dashboard |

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

- **Event producers:** The agent emits events when it “detects new policies or updates to existing policy sources,” classifies them as “a new policy or an amendment,” completes “Impact analysis,” generates a “Change summary for review,” and records “Every approved update” in the versioning/change log.
- **Primary consumer / fan-out path:** The source only explicitly names the **Policy Manager** as the review consumer of the change summary: “The agent generates a clear summary for the Policy Manager.” The Policy Manager then drives the next step by **Approve / Override / Reject**.
- **Downstream agent routing on approval:**
  - **Approve + Build new policy option** → triggers **Payer Intelligence Agent** with “the impacted payer name” and “the entire policy studio workflow will be executed.”
  - **Approve + Update the existing policy** → triggers **Research Agent, Assembler+Validator Agents and human review check point agents** to update the existing coverage policy and `schema_v3.0.json`, “only for impacted payer(s)” and “only relevant sections.”
- **Audit / versioning sink:** “Every approved update creates a new version of the policy.” The change log captures “Impacted payer,” “What changed,” “Sections updated,” “Source reference,” and “Effective date (if available),” which implies an audit trail for approved updates.
- **Failure / undeliverable handling:** For **Reject**, “No action, item is archived.” The source does not specify retry, dead-letter, or other undeliverable-event handling.
- **Event routing behavior:** Routing is conditional on the Policy Manager decision; the same detected change can fan out to different workflows depending on whether the user chooses “Build new policy” or “Update the existing policy.”
