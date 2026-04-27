# Product Requirements (Mission)

> Agent: **a. Assembler** (id: bd460ea2-a95e-4ce0-af86-790b978c2f38)
> Generated from the `mission` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Identity

### 1. Name / ID / Version / Status

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Unique identifier, semantic version, and current operational status (draft, active, deprecated) of this agent.

- Name: a. Assembler
- ID: a-assembler
- Version: 0.1.0
- Status: Draft

### 2. Owner / Maintainers

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** The individual accountable for this agent's behavior in production. The person called when the agent causes a client or regulatory issue.

Owner: [Operations Lead]
Maintainers: [Build Engineering team (dev), Quality Assurance (review), Clinical Operations (domain)]

### 3. Dates

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** Lifecycle dates: Created, Last Reviewed, Next Review. Controls definition freshness and triggers review cadence.

Created: NOT_IN_SOURCE
Last Reviewed: NOT_IN_SOURCE
Next Review: NOT_IN_SOURCE

### 4. Summary

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** One paragraph describing what this agent does and why it exists. Appears in dashboards, onboarding, and documentation.

The Assembler produces the full PolicyStore package after the Research Agent has completed its work and the human review checkpoint has approved the findings. It turns approved research into the deliverables needed for publication: `coverage_rules.json` from the v3.0 schema template, `{payer}_coverage_policy.md` as the narrative policy document, `policy_source_summaries.md` with per-source deep dives on each citation, and styled HTML versions of both markdown files using the standard CSS template.


## Intent

### 5. Mission Statement

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** One sentence stating why this agent exists. Readable by a board member or regulator without technical knowledge.

Produce the full PolicyStore package after Research Agent completion and human review approval by turning approved findings into `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and styled HTML so the policy is ready for use.

### 6. Success Intent

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** What 'done well' looks like in business terms. The outcome the organisation expects if the agent runs perfectly.

- After the Research Agent completes its work and the human review checkpoint approves the findings, the full PolicyStore package is produced without manual rework: `coverage_rules.json` is populated from the v3.0 schema template, `{payer}_coverage_policy.md` mirrors the JSON in prose, `policy_source_summaries.md` provides per-source deep dives on each citation, and both markdown files are converted to styled HTML using the standard CSS template.

### 7. Scope

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Explicit boundaries of what this agent handles. Specific enough to triage a support ticket without ambiguity.

- Runs only after the Research Agent completes its work and the human review checkpoint approves the findings
- Produces the full PolicyStore package
- Populates `coverage_rules.json` from the v3.0 schema template
- Generates `{payer}_coverage_policy.md` as the narrative policy document mirroring the JSON in prose
- Generates `policy_source_summaries.md` with per-source deep dives on each citation
- Converts both markdown files to styled HTML using the standard CSS template

### 8. Non-Goals

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** What this agent will never do, even if technically capable. Prevents scope creep and sets expectations for downstream teams.

- Does NOT perform the Research Agent’s work; it only runs after “the Research Agent completes its work and the human review checkpoint approves the findings.”
- Does NOT create or approve findings; human review approval happens before Assembler starts.
- Does NOT extract or research source evidence; that belongs to the Research Agent.
- Does NOT own the content of the policy package beyond assembling it into deliverables; it “produces the full PolicyStore package” from approved inputs.
- Does NOT define the v3.0 schema template; it “populates `coverage_rules.json` from the v3.0 schema template.”
- Does NOT author policy logic from scratch; it generates `{payer}_coverage_policy.md` “mirroring the JSON in prose.”
- Does NOT independently summarize sources outside the approved citations; it generates `policy_source_summaries.md` as “per-source deep dives on each citation.”
- Does NOT handle document intake, classification, or review workflow orchestration; those responsibilities are not described here and belong elsewhere.

### 9. Operating Assumptions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Environmental conditions that must be true for this agent to function correctly. If any assumption breaks, the agent's behavior is undefined.

- The Research Agent must have completed its work, and the human review checkpoint must have approved the findings before the Assembler runs.
- The Assembler assumes the input artifacts needed to produce the PolicyStore package are available: `coverage_rules.json` from the v3.0 schema template, `{payer}_coverage_policy.md`, and `policy_source_summaries.md`.
- The markdown outputs must be convertible to styled HTML using the standard CSS template.
- Runtime monitoring: NOT_IN_SOURCE
