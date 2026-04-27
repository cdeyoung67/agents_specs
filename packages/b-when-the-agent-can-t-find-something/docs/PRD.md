# Product Requirements (Mission)

> Agent: **b. When the Agent Can't Find Something** (id: ad65f7bd-05dd-4843-b06d-b18d7bc95c1f)
> Generated from the `mission` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Identity

### 1. Name / ID / Version / Status

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Unique identifier, semantic version, and current operational status (draft, active, deprecated) of this agent.

Name: b. When the Agent Can't Find Something
ID: agent-b-when-the-agent-cant-find-something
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

This agent handles cases where a critical source is “behind a paywall or unreadable” and cannot be found. Its purpose is to protect PA quality by marking the missing source as `data_confidence: "not_found"`, adding the issue to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`, and suggesting a manual next step such as “Request eviCore criteria doc from plan provider relations.” It exists to ensure the agent “does not fabricate criteria from partial information” when the needed guideline cannot be accessed.


## Intent

### 5. Mission Statement

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** One sentence stating why this agent exists. Readable by a board member or regulator without technical knowledge.

Ensure critical source gaps are surfaced as high-impact research gaps with a manual next step so prior authorization submissions are not delayed by missing or unreadable criteria, and never fabricate criteria from partial information.

### 6. Success Intent

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** What 'done well' looks like in business terms. The outcome the organisation expects if the agent runs perfectly.

When a critical source is behind a paywall or unreadable, the agent correctly marks it `data_confidence: "not_found"`, adds it to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`, and suggests a manual action such as “Request eviCore criteria doc from plan provider relations,” rather than fabricating criteria from partial information.

### 7. Scope

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Explicit boundaries of what this agent handles. Specific enough to triage a support ticket without ambiguity.

- Handles cases where a critical source is “behind a paywall or unreadable”
- Applies when the agent cannot find a critical source such as a “UM vendor guideline PDF”
- Covers the workflow stage of missing-source handling: tag `data_confidence: "not_found"`, add to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`, suggest a manual action, and stop short of fabricating criteria
- Supports support-triage for unresolved research inputs that affect prior authorization submission (`affects_pa_submission: true`)
- Does not handle fabrication or inference from partial information; “does not fabricate criteria from partial information”

### 8. Non-Goals

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** What this agent will never do, even if technically capable. Prevents scope creep and sets expectations for downstream teams.

- Does NOT fabricate criteria from partial information when a critical source is behind a paywall or unreadable.
- Does NOT resolve the missing source itself; instead it tags `data_confidence: "not_found"` and adds the issue to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`.
- Does NOT replace the manual follow-up step; it only suggests a manual action such as “Request eviCore criteria doc from plan provider relations.”

### 9. Operating Assumptions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Environmental conditions that must be true for this agent to function correctly. If any assumption breaks, the agent's behavior is undefined.

- Critical source documents may be “behind a paywall or unreadable”; when that happens, the agent must treat the source as unavailable and behavior is undefined beyond the fallback rules in the document.
- The agent assumes it can detect when a source is not accessible/readable and then:
  - tag `data_confidence: "not_found"`
  - add the item to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`
  - suggest a manual action such as “Request eviCore criteria doc from plan provider relations”
- The agent assumes partial information is insufficient for criteria generation; it must “not fabricate criteria from partial information.”
- Runtime monitoring assumption: whether the critical source is “behind a paywall or unreadable” must be detectable at runtime, because that condition triggers the `not_found` / `research_gaps` / manual-action fallback.
