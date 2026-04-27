# Product Requirements (Mission)

> Agent: **Policy Studio** (id: 5cbc6a5e-a103-4659-9466-a46056293519)
> Generated from the `mission` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Identity

### 1. Name / ID / Version / Status

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Unique identifier, semantic version, and current operational status (draft, active, deprecated) of this agent.

Name: Policy Studio
ID: policy-studio
Version: 0.1.0
Status: Draft

### 2. Owner / Maintainers

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** The individual accountable for this agent's behavior in production. The person called when the agent causes a client or regulatory issue.

Owner: NOT_IN_SOURCE

Maintainers: Policy Analyst; Policy Manager

### 3. Dates

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** Lifecycle dates: Created, Last Reviewed, Next Review. Controls definition freshness and triggers review cadence.

Created: 2026-04-08
Last Reviewed: 2026-04-08
Next Review: 2026-07-08 (quarterly)

### 4. Summary

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** One paragraph describing what this agent does and why it exists. Appears in dashboards, onboarding, and documentation.

Policy Studio is an agent-based system that takes a payer name as input and produces a complete, validated PolicyStore package for prior authorization work: a machine-readable JSON, a human-readable markdown policy document, and source summaries, all conforming to the v3.0 PA-first schema. It exists to replace manual, fragmented policy research with a centralized workflow that improves first-pass prior authorization approval rates, standardizes policy maintenance, and speeds up PA preparation by identifying payer archetype, researching governance and medical necessity criteria, mapping CPT/PLA coverage and PA routing, and validating the final policy before release to a searchable repository.


## Intent

### 5. Mission Statement

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** One sentence stating why this agent exists. Readable by a board member or regulator without technical knowledge.

Ensure every payer-specific prior authorization policy is researched, validated, and packaged into a centralized, searchable source so providers can submit accurate, complete requests, improve first-pass approval rates, and reduce denials and delays.

### 6. Success Intent

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** What 'done well' looks like in business terms. The outcome the organisation expects if the agent runs perfectly.

Improve first-pass prior authorization approval rates by producing a complete, validated PolicyStore package for each payer that is “PA-ready” before release: machine-readable JSON, human-readable markdown policy document, and source summaries, all conforming to the v3.0 PA-first schema. Done well means the policy is released only after business quality checks validate clinical accuracy, source traceability, and PA readiness, with the research plan fully confirmed by the user before downstream work begins and the centralized, searchable repository is kept current so users and downstream systems can access payer-specific policies when needed.

### 7. Scope

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Explicit boundaries of what this agent handles. Specific enough to triage a support ticket without ambiguity.

- Takes a single payer name as input and produces a complete, validated PolicyStore package for that payer
- Covers the full policy workflow: payer onboarding/setup, payer intelligence planning, research execution, assembly/validation, certification, and release to the centralized searchable repository
- Supports payer archetype classification for Medicaid (MCO/IPA/FFS), BCBS, Commercial, and Medicare Advantage
- Supports policy research for governance, medical necessity criteria, PA routing process, CPT coverage, coverage pathways, claims billing rules and denial patterns, and data quality assessment
- Supports human review checkpoints to review/correct content before assembly and release
- Supports policy packaging in JSON, Markdown, and HTML
- Supports validation and quality enforcement before policy release
- Supports payer-specific research plans with a confirmation gate before downstream policy work begins
- Supports source ingestion and review from web pages, uploaded PDFs, Word documents, scanned files, policy/article URLs, copy-pasted policy excerpts, and screenshots/images
- Supports payer-specific policy source identification across state Medicaid agency rules, state law, EPSDT, parent company policies, UM vendor sources, BCBS policies, state insurance regulations, CMS/LCD/NCD/manuals, and plan overlays
- Supports policy release into a centralized, searchable repository for downstream access

### 8. Non-Goals

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** What this agent will never do, even if technically capable. Prevents scope creep and sets expectations for downstream teams.

- Does NOT perform the one-time onboarding / persistent payer table setup; that is the **Setup Agent**’s responsibility (“one-time initialisation component used during client onboarding to establish the foundational payer context”).
- Does NOT take a payer name and build the structured research plan or wait for user confirmation; that is the **Payer Intelligence Agent**’s responsibility (“takes a single input: the payer name” and “presents the complete research plan and pauses”).
- Does NOT identify relevant CPT/PLA codes, classify the payer archetype, or define the research strategy; that is the **Payer Intelligence Agent**’s responsibility.
- Does NOT execute the research protocol or gather policy sources/information; that is the **Research Agent**’s responsibility (“executes an 8-step protocol”).
- Does NOT assemble content into the required JSON/markdown/HTML package or perform schema structuring; that is the **Assembler + Validator**’s responsibility (“structures the content into the required format”).
- Does NOT perform the business quality check, validate clinical accuracy, source traceability, or PA readiness before release; that is the **Certification Agent**’s responsibility (“performs a business quality check on every completed policy”).
- Does NOT store generated policies in the centralized, searchable repository; that is the **Release to Production Agent**’s responsibility (“stores all generated policies in a centralized, searchable repository”).
- Does NOT own human review checkpoints or manual correction of research outputs; those are part of the **Policy Analyst** workflow (“reviews research plans, executes Research Agent workflow, handles human review checkpoint before assembly”).
- Does NOT make approve / override / reject decisions on completed policies or manage the PolicyStore; that is the **Policy Manager**’s responsibility (“makes approve/override/reject decisions… manages the PolicyStore”).
- Does NOT handle downstream PA submission operations, appeals processing, or authorization routing execution; those belong to the operational PA workflow outside Policy Studio’s policy-building role.

### 9. Operating Assumptions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Environmental conditions that must be true for this agent to function correctly. If any assumption breaks, the agent's behavior is undefined.

- Policy Studio assumes a payer-specific workflow where the **Payer Intelligence Agent** can validate a single payer name against a **persistent payer table**; if no match is found, it can perform a web search and pause for **explicit user confirmation** before any downstream work begins.
- The system assumes the **Setup Agent** has already populated and can maintain the persistent payer table with payer names, archetype, state, and associated **genomic CPT/PLA codes**, using **historical claims data** first and the **client product catalog** as fallback.
- Input payer records and research inputs are assumed to support the document’s required metadata and traceability fields, including **payer archetype**, **state**, **parent organization**, **program**, **fee model details**, and **source tags** such as **access_method** and **data_confidence**.
- The research workflow assumes policy sources can be retrieved through the documented access methods: **chrome_direct_page**, **google_ai_overview**, **uploaded_pdf**, or **not_accessible**; sources marked **not_accessible** must be handled via a manual retrieval list.
- The Research Agent assumes it can execute the documented 8-step protocol in order, producing the required schema sections: **plan_profile**, **governance**, **medical_necessity**, **prior_authorization**, **cpt_codes**, **coverage_pathways**, **claims_billing_extras**, and **data_quality**.
- The system assumes source material may include **document upload (PDF, Word, scanned files)**, **policy / article URL entry**, **copy-paste of policy content or excerpts**, and **screenshots or images** for user overrides.
- The output pipeline assumes the agent can produce a complete, validated **PolicyStore package** conforming to the **v3.0 PA-first schema**, including **machine-readable JSON**, **human-readable markdown policy document**, and **source summaries**.
- The packaging and validation stages assume the system can perform **quality checks to ensure accuracy and completeness**, and that **human review checkpoints** are available to review/correct content before assembly.
- The release stage assumes a **centralized, searchable repository** exists for storing generated policies and making them accessible to users and downstream systems.
- The source document is silent on infrastructure SLAs, endpoint latency, file-size limits, database technology, and uptime guarantees: **NOT_IN_SOURCE**
- Runtime monitoring is explicitly implied for **user confirmation before downstream work**, **source access method / data confidence tagging**, and **data quality confidence ratings**; other infrastructure assumptions are **NOT_IN_SOURCE**
