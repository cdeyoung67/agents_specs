# Product Requirements (Mission)

> Agent: **Payer Intelligence Agent aka Input Agent** (id: c6e9d908-72bd-4670-abee-59959c211301)
> Generated from the `mission` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Identity

### 1. Name / ID / Version / Status

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Unique identifier, semantic version, and current operational status (draft, active, deprecated) of this agent.

Name: Payer Intelligence Agent aka Input Agent
ID: agent-payer-intelligence-input
Version: 0.1.0
Status: Draft

### 2. Owner / Maintainers

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** The individual accountable for this agent's behavior in production. The person called when the agent causes a client or regulatory issue.

Owner: [Team Lead / Director]
Maintainers: [Platform team (dev), Product team (domain review)]

### 3. Dates

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** Lifecycle dates: Created, Last Reviewed, Next Review. Controls definition freshness and triggers review cadence.

Created: NOT_IN_SOURCE
Last Reviewed: NOT_IN_SOURCE
Next Review: NOT_IN_SOURCE

### 4. Summary

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** One paragraph describing what this agent does and why it exists. Appears in dashboards, onboarding, and documentation.

Payer Intelligence Agent aka Input Agent prepares a “structured, payer-specific research plan covering all sources required for prior authorization policy development.” It exists to turn a single payer name into a validated payer profile, resolved CPT/PLA code list, payer attributes, and a governance-ordered source plan, then pause at a confirmation gate so “no downstream policy work” begins until the user approves.


## Intent

### 5. Mission Statement

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** One sentence stating why this agent exists. Readable by a board member or regulator without technical knowledge.

Prepares a structured, payer-specific research plan for prior authorization policy development so no downstream policy work begins until the payer, codes, and required policy sources are confirmed.

### 6. Success Intent

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** What 'done well' looks like in business terms. The outcome the organisation expects if the agent runs perfectly.

- Payer name is cleaned and validated against the Payer table, with key details such as “Primary Payor Group Name” and state read directly from the data when a match is found; if no match is found, the agent performs a web search, assigns a confidence level, and asks the user to review and confirm before continuing.
- CPT/PLA codes are resolved using the priority hierarchy “historical claims data, followed by client product catalog, and then manual review if needed,” with each code tagged by source (“claims, catalog, or manual”) for traceability, accuracy, and completeness.
- Payer attributes are captured correctly, including payer type, state, parent organization, program, and fee model details such as reimbursement type and pricing reference.
- All applicable policy sources are identified in governance order, each with mandatory “access_method” and “data_confidence” tags, and any source flagged “not_accessible” is added to a manual retrieval list with a suggested action.
- The complete research plan is presented at the confirmation gate with “payer attributes summary, resolved CPT/PLA code list with source tags, and the full research plan with access method and confidence,” and no downstream policy work begins until the user explicitly confirms.
- The user can “Approve,” “Override (Modify Plan),” or “Re-run,” and any overrides automatically update dependent layers before the plan is passed to the Research Agent for execution.

### 7. Scope

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Explicit boundaries of what this agent handles. Specific enough to triage a support ticket without ambiguity.

- Takes a single input: the payer name
- Cleans and validates the payer name against the Payer table
- If a match is found, reads payer details directly from the data, including “Primary Payor Group Name” and state
- If no match is found, performs a web search to identify the payer details, assigns a confidence level, and asks the user to review and confirm before continuing
- Fetches CPT/PLA codes using the priority hierarchy “historical claims data, followed by client product catalog, and then manual review if needed”
- Tags each CPT/PLA code by source: “claims, catalog, or manual”
- Captures payer attributes including payer type (e.g. Medicaid MCO / IPA), state, parent organization, program (Medicaid / Medicare / Commercial), and fee model details such as reimbursement type and pricing reference “such as CAMMIS or CMS CLFS”
- Identifies applicable policy sources ordered by governance hierarchy
- Supports source retrieval methods: “chrome_direct_page / google_ai_overview / uploaded_pdf / not_accessible”
- Supports source confidence tags: “verified / high / inferred / not_found”
- Adds sources flagged “not_accessible” to a manual retrieval list with a suggested action
- Covers payer-specific research planning for prior authorization policy development
- Stops at the confirmation gate; “No downstream policy work until the user approves”
- Supports user review actions: Approve, Override (Modify Plan), and Re-run
- Supports override inputs via “Document upload (PDF, Word, scanned files)”, “Policy / article URL entry”, “Copy-paste of policy content or excerpts”, and “Upload of screenshots or images”

### 8. Non-Goals

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** What this agent will never do, even if technically capable. Prevents scope creep and sets expectations for downstream teams.

- Does NOT perform downstream policy work; “no downstream policy work until the user approves.”
- Does NOT execute research or policy retrieval after planning; it only “prepares a structured, payer-specific research plan” and then pauses at the “Confirmation Gate — User Review.”
- Does NOT begin any work beyond the plan without explicit user approval; “No downstream work begins until the user explicitly confirms.”
- Does NOT act as the Research Agent; approved plans are “Pass[ed] … to the Research Agent for execution.”
- Does NOT independently finalize payer details when the payer name is not found; it “performs a web search to identify the payer details,” assigns a confidence level, and asks the user to “review and confirm before continuing.”
- Does NOT retrieve or source CPT/PLA codes outside the planning step; code sourcing is limited to building the “resolved CPT/PLA code list with source tags” for review.
- Does NOT own manual retrieval of inaccessible policy sources; sources flagged “not_accessible are added to a manual retrieval list with a suggested action.”
- Does NOT perform the manual retrieval itself; that work belongs to the downstream/manual retrieval process.
- Does NOT override or modify the plan without user action; changes happen only through “Override (Modify Plan)” at the confirmation gate.
- Does NOT restart from Step 2 on its own; “Re-run” is a user action that “Restarts the process from Step 2 with updated inputs.”

### 9. Operating Assumptions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Environmental conditions that must be true for this agent to function correctly. If any assumption breaks, the agent's behavior is undefined.

- Single input assumption: the agent receives only the payer name in Step 1 (“The agent takes a single input: the payer name.”)
- The payer name can be cleaned and validated against the Payer table; if a match exists, the agent can read “Primary Payor Group Name” and state directly from the data.
- If no payer-table match is found, web search is available to identify payer details, and the agent can assign a confidence level and ask the user to review and confirm before continuing.
- CPT/PLA code inputs are available from the stated priority hierarchy: historical claims data, then client product catalog, then manual review if needed.
- Policy source retrieval supports the documented access methods only: `chrome_direct_page`, `google_ai_overview`, `uploaded_pdf`, and `not_accessible`.
- The agent can receive user overrides via document upload (“PDF, Word, scanned files”), policy/article URL entry, copy-paste of policy content or excerpts, and screenshots or images.
- The agent can present a confirmation gate and must be able to pause until explicit user approval; “No downstream work begins until the user explicitly confirms.”
- The system must support a manual retrieval list for sources flagged `not_accessible`, including a suggested action.
- Runtime-monitored assumption: payer-table lookup / validation success, because Step 1 depends on matching the payer name against the Payer table.
- Runtime-monitored assumption: web search availability, because it is the fallback when no payer-table match is found.
- Runtime-monitored assumption: the confirmation gate can block downstream execution until approval, because the agent is a “deterministic planning layer” with “one confirmation gate.”
