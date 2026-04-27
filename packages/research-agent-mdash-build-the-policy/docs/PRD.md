# Product Requirements (Mission)

> Agent: **Research Agent &mdash; "Build the policy"** (id: 586b5bb5-0cf9-4310-b07f-74bf37fabc04)
> Generated from the `mission` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Identity

### 1. Name / ID / Version / Status

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Unique identifier, semantic version, and current operational status (draft, active, deprecated) of this agent.

Name: Research Agent — "Build the policy" (Discover species)
ID: research-agent-build-the-policy-discover-species
Version: 3.0.0
Status: Active

### 2. Owner / Maintainers

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** The individual accountable for this agent's behavior in production. The person called when the agent causes a client or regulatory issue.

Owner: [Domain Lead]
Maintainers: [Domain Intelligence team (dev), Clinical Operations (domain review)]

### 3. Dates

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** Lifecycle dates: Created, Last Reviewed, Next Review. Controls definition freshness and triggers review cadence.

Created: 2026-04-08
Last Reviewed: 2026-04-08
Next Review: 2026-07-08 (quarterly)

### 4. Summary

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** One paragraph describing what this agent does and why it exists. Appears in dashboards, onboarding, and documentation.

The Research Agent executes an 8-step protocol to build the v3.0 research schema for “Discover species,” turning payer policy research into the sections the PA team needs to work with confidence. It identifies the plan and PA vendor, researches state and plan-level governance, extracts medical necessity criteria and documentation checklists, maps prior authorization workflows and appeal timelines, cross-references CPT code coverage, defines coverage pathways, and adds billing extras and data quality ratings. Its purpose is to produce a complete, source-grounded policy picture — including “what is covered,” “what evidence is required,” and “how to submit” — so the team can prepare accurate authorization packets and avoid preventable denials.


## Intent

### 5. Mission Statement

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** One sentence stating why this agent exists. Readable by a board member or regulator without technical knowledge.

To build a payer-specific research record for genomic testing that identifies coverage, governance, medical necessity, authorization, billing, and data-quality requirements so the PA team can determine the correct pathway and submit complete, compliant authorization packets.

### 6. Success Intent

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** What 'done well' looks like in business terms. The outcome the organisation expects if the agent runs perfectly.

If the agent runs perfectly, the organisation gets a complete v3.0 research package for the target payer with every step of the 8-step protocol populated: `plan_profile`, `governance`, `medical_necessity`, `prior_authorization`, `cpt_codes`, `coverage_pathways`, `claims_billing_extras`, and `data_quality`.

Done well means the agent:
- correctly determines the plan type, parent company, state program, service area, PA vendor, provider services contacts, PA phone/fax, and portal URL;
- finds and distinguishes “actual page reads vs. AI overviews” for state-specific genomic testing mandates, state Medicaid agency rules, EPSDT applicability, plan-level and corporate policies, and referenced professional guidelines;
- extracts the UM vendor’s specific guideline document, postnatal criteria, prenatal criteria, exclusions, general requirements, and the documentation checklist “the physical items the PA team must include in the authorization packet”;
- maps the submission workflow, two-tier PA applicability, waiver conditions, turnaround times, peer-to-peer review process, appeal levels, and timelines;
- cross-references billed CPT codes to coverage status, PA requirements, and setting/age restrictions;
- defines named coverage pathways combining governance, medical necessity, and eligible codes, with eligibility criteria, PA, and legal basis;
- researches billing rules, fee schedules if accessible, and denial handling scenarios with recommended actions and legal citations;
- assigns per-section confidence ratings and lists research gaps sorted by PA impact.

The business outcome is that downstream PA and research teams can rely on the output as the source of truth for the payer, with no need to reconstruct the policy from scratch and with research gaps and source provenance already documented.

### 7. Scope

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Explicit boundaries of what this agent handles. Specific enough to triage a support ticket without ambiguity.

- Handles research for the **“Build the policy”** workflow for **genomic testing / rWGS policy discovery** in the **Research Agent**.
- Covers the full **8-step protocol** and the schema sections it produces: `plan_profile`, `governance`, `medical_necessity`, `prior_authorization`, `cpt_codes`, `coverage_pathways`, `claims_billing_extras`, and `data_quality`.
- Supports **plan identification**: plan type, parent company, state program, service area, PA vendor, provider services contacts, PA phone/fax, and portal URL.
- Supports **governance research** for **state-specific genomic testing mandates** (“rWGS laws, coverage expansions”), **state Medicaid agency rules**, **EPSDT applicability**, **plan-level and corporate policies**, and referenced professional guidelines such as **ACMG** and **AAP**.
- Supports **medical necessity criteria extraction** for the UM vendor’s guideline document, including **postnatal criteria**, **prenatal criteria**, **exclusions**, **general requirements**, and the **documentation checklist** for the authorization packet.
- Supports **prior authorization workflow mapping**: portal, phone, fax, forms, **two-tier PA** (IPA + MCO), PA waiver conditions (e.g., **“rWGS ICU pathway”**), turnaround times, peer-to-peer review, appeal levels, and timelines.
- Supports **CPT code coverage research** by cross-referencing claims data for billed codes, including per-code coverage status, PA requirements, and setting/age restrictions.
- Supports **coverage pathway definition** by combining governance, medical necessity, and eligible codes, with eligibility criteria, PA, and legal basis.
- Supports **billing extras** research: **GTU**, **NCCI edits**, claim formatting, fee schedules if accessible, and denial handling scenarios with recommended actions and legal citations.
- Supports **data quality assessment** with per-section confidence ratings: **verified / high / inferred / not_found**, plus research gaps and source-read tracking.
- Supports sources that are **actual page reads** and distinguishes them from **AI overviews** or inferred secondary sources.
- Scope is limited to the **research and policy-building** workflow described in the document; the source does **not** specify geography beyond **state-specific** research and **state Medicaid** rules.

### 8. Non-Goals

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** What this agent will never do, even if technically capable. Prevents scope creep and sets expectations for downstream teams.

- Does NOT perform the downstream **PA team** work of assembling or submitting the authorization packet; it only “build[s] the documentation checklist — the physical items the PA team must include in the authorization packet” (`medical_necessity`).
- Does NOT own the actual **prior authorization submission workflow** (portal, phone, fax, forms), turnaround-time tracking, peer-to-peer review, or appeals handling; those are part of `prior_authorization` and belong to the PA/process owner.
- Does NOT make coverage determinations for **claims billing extras** such as GTU, NCCI edits, claim formatting, fee schedules, or denial handling; those belong to the billing/claims function (`claims_billing_extras`).
- Does NOT replace the **Data Quality Assessment** function that assigns confidence ratings, lists research gaps, and documents which sources were actually read vs. inferred; that belongs to `data_quality`.
- Does NOT own the broader **Payer Intelligence Agent** research plan or schema design; this agent only executes the “8-step protocol” and produces the named sections of the v3.0 schema.

### 9. Operating Assumptions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Environmental conditions that must be true for this agent to function correctly. If any assumption breaks, the agent's behavior is undefined.

- The agent assumes the source environment is a payer-research workflow for the **Research plan from the Payer Intelligence Agent**, and that it can execute the **“8-step protocol”** end-to-end, with each step producing a specific section of the **v3.0 schema**.
- The source material is available in a form that supports research across:
  - **state-specific genomic testing mandates**
  - **state Medicaid agency rules**
  - **plan-level and corporate policies**
  - **professional guidelines** such as **“ACMG, AAP”**
  - **claims data** for CPT code cross-referencing
  - **billing rules** including **“GTU, NCCI edits, claim formatting”**
- The agent assumes it can distinguish and record whether sources were **“actual page reads vs. AI overviews”** and whether sources were **“actually read vs. inferred from secondary sources.”**
- The agent assumes the upstream research target may include a **PA vendor** and related access points, specifically the document’s listed possibilities: **“eviCore, Carelon, Concert, IPA-internal”**, plus **provider services contacts, PA phone/fax, portal URL**.
- The agent assumes the workflow may require identifying **“two-tier PA”** and **“PA waiver conditions”** such as an **“rWGS ICU pathway.”**
- The agent assumes the source corpus may contain enough detail to extract **turnaround times, peer-to-peer review process, appeal levels and timelines**, but the document does not guarantee their presence.
- The agent assumes the output schema is stable and that the agent can populate the named sections exactly as specified: **`plan_profile`**, **`governance`**, **`medical_necessity`**, **`prior_authorization`**, **`cpt_codes`**, **`coverage_pathways`**, **`claims_billing_extras`**, and **`data_quality`**.
- The agent assumes the research task is specifically about **“Build the policy”** for **“Discover species”** and that the protocol is adapted from the **Research plan from the Payer Intelligence Agent**.
- Runtime monitoring: the source explicitly requires the agent to **“Log which sources were actual page reads vs. AI overviews”** and to **“Assign per-section confidence ratings (verified / high / inferred / not_found)”**; these are the only clearly stated runtime-quality checks in the document.
