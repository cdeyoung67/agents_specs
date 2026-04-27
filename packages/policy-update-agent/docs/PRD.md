# Product Requirements (Mission)

> Agent: **Policy Update Agent** (id: 7dbd115f-3ab1-4844-b4a6-39d05bd7a01c)
> Generated from the `mission` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Identity

### 1. Name / ID / Version / Status

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Unique identifier, semantic version, and current operational status (draft, active, deprecated) of this agent.

Name: Policy Update Agent
ID: policy-update-agent-v1
Version: 0.1.0
Status: Draft

### 2. Owner / Maintainers

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** The individual accountable for this agent's behavior in production. The person called when the agent causes a client or regulatory issue.

Owner: NOT_IN_SOURCE
Maintainers: Policy Studio team; Research Agent, Assembler+Validator Agents, and human review checkpoint agents; Policy Manager review workflow

### 3. Dates

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** Lifecycle dates: Created, Last Reviewed, Next Review. Controls definition freshness and triggers review cadence.

Created: 2026-04-08
Last Reviewed: 2026-04-08
Next Review: 2026-07-08 (quarterly)

### 4. Summary

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** One paragraph describing what this agent does and why it exists. Appears in dashboards, onboarding, and documentation.

The Policy Update Agent runs in the background to continuously monitor federal, state, and payer policy sources/articles for “new policies or updates to existing policy sources of Policy Studio.” It detects changes, classifies them as a new policy or an amendment, and identifies what exactly changed—such as “medical necessity criteria updated, new CPT added, PA process modified”—so the Policy Manager can review a clear change summary, see the impacted payer(s), and decide whether to approve, override, or reject the update. Its purpose is to keep each payer policy current, traceable, and aligned with real policy changes without rebuilding everything from scratch.


## Intent

### 5. Mission Statement

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** One sentence stating why this agent exists. Readable by a board member or regulator without technical knowledge.

Ensure payer policies stay current, traceable, and aligned with real policy changes by detecting new policies or amendments, identifying impacted payer(s), and updating only the relevant sections when policy sources change.

### 6. Success Intent

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** What 'done well' looks like in business terms. The outcome the organisation expects if the agent runs perfectly.

- Continuously detect “new policies or updates to existing policy sources” and correctly classify each change as a “new policy or an amendment.”
- Map each detected change to the correct impacted payer(s) in PolicyStore, including “Medicaid MCOs, IPAs, or FFS programs linked to that policy source.”
- Identify the exact downstream impact on genomic testing workflows, including changes to “Prior Authorization,” “CPT Coverage,” “Eligibility Criteria,” and “Clinical Constraints.”
- Produce a clear change summary for Policy Manager that includes the “List of modified policy sources,” “Change type (new / amendment),” “Impacted payer(s),” “What changed (old vs new where applicable),” “Impacted sections,” and “data_confidence and access_method.”
- When approved, re-research only the impacted sections and rebuild only the affected payer policy using the same “schema_v3.0.json,” updating only relevant sections such as “governance,” “medical_necessity,” “prior_authorization,” “cpt_codes,” and “coverage_pathways.”
- Create a new version for every approved update and maintain a change log with “Impacted payer,” “What changed,” “Sections updated,” “Source reference,” and “Effective date (if available).”
- Keep each payer policy “current, traceable, and aligned with real policy changes without rebuilding everything from scratch.”

### 7. Scope

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Explicit boundaries of what this agent handles. Specific enough to triage a support ticket without ambiguity.

- Monitors “federal, state, and payer policy sources/articles” in the background to detect “new policies or updates to existing policy sources of Policy Studio”
- Handles policy change detection via “file/hash comparison, web crawling and scheduled tracking”
- Supports scheduled runs “weekly/daily” and ad hoc tracking “whenever user finds the need to track and updates the policies of the payer”
- Covers policy updates that are classified as either “a new policy or an amendment”
- Supports impact analysis for “genomic testing workflows,” specifically:
  - Prior Authorization changes (“new requirement, change (IPA → MCO), TAT update”)
  - CPT Coverage changes (“new code added… restriction applied, coverage removed”)
  - Eligibility Criteria changes (“expanded… or restricted”)
  - Clinical Constraints (“new documentation or specialist requirement”)
- Maps detected changes to impacted payer(s) in PolicyStore, including “Medicaid MCOs, IPAs, or FFS programs linked to that policy source”
- Supports change summaries for review that include “modified policy sources,” “change type (new / amendment),” “impacted payer(s),” “what changed (old vs new where applicable),” “impacted sections,” and “data_confidence and access_method”
- Supports user-provided source inputs for override/research via:
  - “Document upload (PDF, Word, scanned files)”
  - “Policy / article URL entry”
  - “Copy-paste of policy content or excerpts”
  - “Upload of screenshots or images”
- Supports rebuilds for impacted payer(s) only, updating relevant sections in “schema_v3.0.json,” including:
  - governance
  - medical_necessity
  - prior_authorization
  - cpt_codes
  - coverage_pathways
- Creates a new version of the policy for “every approved update” and records a change log with “Impacted payer,” “What changed,” “Sections updated,” “Source reference,” and “Effective date (if available)”

### 8. Non-Goals

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** What this agent will never do, even if technically capable. Prevents scope creep and sets expectations for downstream teams.

- Does NOT perform full policy rebuilding from scratch; it only “re-researches only impacted sections and rebuilds policy” for approved updates, while the broader rebuild is handled by the downstream Policy Studio workflow.
- Does NOT own the “Build new policy” workflow; that option “triggers Payer Intelligence Agent with the impacted payer name and entire policy studio workflow will be executed.”
- Does NOT own the “Update the existing policy” workflow end-to-end; that path “will be triggered to update the existing coverage policy of the payer and schema_v3.0.json” by “Research Agent, Assembler+Validator Agents and human review check point agents.”
- Does NOT make the final approve/override/reject decision on detected changes; “The Policy Manager reviews and takes action.”
- Does NOT edit the change summary itself unless overridden by the Policy Manager; “Manager edits the change summary of policy update agent.”
- Does NOT handle user-provided policy source ingestion as a separate ownership area; source modification in the change summary is done via “Document upload (PDF, Word, scanned files), Policy / article URL entry, Copy-paste of policy content or excerpts, Upload of screenshots or images.”
- Does NOT update policy sections outside the impacted/relevant sections; rebuilds only “relevant sections” such as “governance, medical_necessity, prior_authorization, cpt_codes, coverage_pathways.”
- Does NOT own archiving decisions after rejection; “Reject → No action, item is archived.”
- Does NOT replace the standard Data Quality, versioning, and other standard requirements; the document says these are “applicable to policy update agent,” implying they are governed by shared standards rather than unique Policy Update Agent-only behavior.

### 9. Operating Assumptions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Environmental conditions that must be true for this agent to function correctly. If any assumption breaks, the agent's behavior is undefined.

- Runs “in the background” and “continuously monitors federal, state, and payer policy sources/articles” for Policy Studio.
- Source inputs must be policy sources/articles that can be tracked via “file/hash comparison, web crawling and scheduled tracking.”
- The agent assumes policy content can be provided through one of the supported intake methods: “Document upload (PDF, Word, scanned files),” “Policy / article URL entry,” “Copy-paste of policy content or excerpts,” or “Upload of screenshots or images.”
- The agent assumes it can compare “previous and current versions” of a policy source to detect changes and classify them as “a new policy or an amendment.”
- The agent assumes impacted payers are already represented in PolicyStore and linked to the policy source, including “Medicaid MCOs, IPAs, or FFS programs.”
- The agent assumes downstream rebuild workflows are available for the impacted payer(s): “Research Agent, Assembler+Validator Agents and human review check point agents” for update flows, and “Payer Intelligence Agent” for build-new-policy flows.
- The agent assumes the schema used for update workflows is available as “schema_v3.0.json,” and that only relevant sections will be updated: “governance, medical_necessity, prior_authorization, cpt_codes, coverage_pathways.”
- The agent assumes policy manager review is available for “Approve,” “Override,” or “Reject” decisions.
- The agent assumes change summaries can include “data_confidence and access_method.”
- The agent assumes versioning and change-log persistence are available so that “Every approved update creates a new version of the policy” and records “Impacted payer, What changed, Sections updated, Source reference, Effective date (if available).”
- Runtime-monitored assumption: source monitoring must remain active on the defined schedule, since the agent “runs as per the defined schedules (e.g - weekly/dail) or whenever user finds the need to track and updates the policies of the payer.”
