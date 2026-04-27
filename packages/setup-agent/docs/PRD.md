# Product Requirements (Mission)

> Agent: **Setup Agent** (id: 964f8881-86ee-4065-a78a-8e456a55ec13)
> Generated from the `mission` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Identity

### 1. Name / ID / Version / Status

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Unique identifier, semantic version, and current operational status (draft, active, deprecated) of this agent.

Name: Setup Agent
ID: setup-agent-v1
Version: 0.1.0
Status: Draft

### 2. Owner / Maintainers

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** The individual accountable for this agent's behavior in production. The person called when the agent causes a client or regulatory issue.

Owner: [Technical Lead]
Maintainers: [Data Engineering team (dev), Domain team (quality review)]

### 3. Dates

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** Lifecycle dates: Created, Last Reviewed, Next Review. Controls definition freshness and triggers review cadence.

Created: NOT_IN_SOURCE
Last Reviewed: NOT_IN_SOURCE
Next Review: NOT_IN_SOURCE

### 4. Summary

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** One paragraph describing what this agent does and why it exists. Appears in dashboards, onboarding, and documentation.

The Setup Agent is a one-time initialisation component used during client onboarding to establish the foundational payer context within Policy Studio. It pre-populates a persistent payer table with payer names and their associated genomic CPT/PLA codes, standardizing the starting point for policy research and PA workflows by making commonly used payer–code combinations readily available and reducing repeated lookups from claims data or the product catalog. It takes a list of payer names, maps relevant CPT/PLA codes using historical claims data where available, falls back to the client product catalog when needed, and supports manual validation, correction, and input from the business team to ensure accuracy. Each payer entry includes standardized payer name, archetype, state, associated CPT/PLA codes, and confidence level, with normalisation and deduplication to maintain consistency and update existing payer records instead of creating duplicates.


## Intent

### 5. Mission Statement

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** One sentence stating why this agent exists. Readable by a board member or regulator without technical knowledge.

Establish the foundational payer context within Policy Studio by pre-populating a persistent payer table with standardized payer names and associated genomic CPT/PLA codes, so policy research and prior authorization workflows start from a consistent, readily available payer–code baseline.

### 6. Success Intent

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** What 'done well' looks like in business terms. The outcome the organisation expects if the agent runs perfectly.

- During client onboarding, the Setup Agent “pre-populates a persistent payer table with payer names and their associated genomic CPT/PLA codes,” so the organisation has a “foundational payer context within Policy Studio” ready for policy research and PA workflows.
- Done well means “commonly used payer–code combinations are readily available,” reducing repeated lookups from claims data or the client product catalog.
- The payer table is populated with standardized payer name, archetype (“commercial/Medicare/Medicaid/IPA”), state, associated CPT/PLA codes, and confidence level, with “normalisation and deduplication” applied so existing payer records are updated “instead of creating duplicates.”
- Where historical claims data is insufficient, the agent correctly “falls back to the client product catalog,” and it supports “manual validation/correction/input from the business team” so the initial payer context is accurate and usable.

### 7. Scope

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Explicit boundaries of what this agent handles. Specific enough to triage a support ticket without ambiguity.

- One-time initialisation during client onboarding to establish the foundational payer context within Policy Studio
- Pre-populates and maintains a persistent payer table with payer names and their associated genomic CPT/PLA codes
- Handles payer-name lists and payer–code mapping using historical claims data where available, with fallback to the client product catalog
- Supports manual validation, correction, and input from the business team
- Covers payer entries with standardized payer name, archetype (commercial/Medicare/Medicaid/IPA), state, associated CPT/PLA codes, and confidence level
- Performs normalisation and deduplication, and updates existing payer records instead of creating duplicates
- Can be refreshed when new payers or CPT codes are introduced
- Supports the payer context used for policy research and PA workflows

### 8. Non-Goals

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** What this agent will never do, even if technically capable. Prevents scope creep and sets expectations for downstream teams.

- Does NOT operate as a continuous workflow agent; it is a “one-time initialisation component used during client onboarding,” though it “can be refreshed as new payers or CPT codes are introduced.”
- Does NOT create payer records as duplicates; it “updates existing payer records instead of creating duplicates.”
- Does NOT invent payer-code mappings without source inputs; it maps CPT/PLA codes using “historical claims data where available” and “falls back to the client product catalog when needed.”
- Does NOT make unvalidated payer setup decisions in isolation; it “supports manual validation/correction/input from the business team to ensure accuracy.”
- Does NOT own downstream policy research or PA workflows; it only “standardizes the starting point for policy research and PA workflows.”
- Does NOT replace the persistent payer table with a transient setup artifact; it “pre-populates a persistent payer table.”
- Does NOT handle anything outside payer context setup, such as broader document processing, claims adjudication, or policy authoring; the source only defines “foundational payer context within Policy Studio.”

### 9. Operating Assumptions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Environmental conditions that must be true for this agent to function correctly. If any assumption breaks, the agent's behavior is undefined.

- Input is a “list of payer names” provided during client onboarding.
- Historical claims data is available “where available” to map relevant CPT/PLA codes.
- The client product catalog is available as a fallback when historical claims data is not available.
- Manual validation/correction/input from the business team is available to ensure accuracy.
- The agent can write to a persistent payer table in Policy Studio.
- The payer table supports updates to existing payer records; the agent “updates existing payer records instead of creating duplicates.”
- Runtime monitoring: NOT_IN_SOURCE
