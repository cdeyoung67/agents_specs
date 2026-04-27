# Trust Boundaries

> Agent: **Certification Agent - Operational Readiness. Human Validated** (id: 63e30e31-5018-458b-a2f5-3f31b7d7903b)
> Generated from the `trust` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Permissions

### 23. Allowed Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit whitelist of actions this agent may perform. Anything not listed is implicitly forbidden.

| Verb | Object | Qualifier |
| --- | --- | --- |
| read | policy inputs | to verify business readiness, clinical accuracy, compliance, source integrity, and operational readiness after Assembler + Validator |
| read | federal/state/payer sources | to confirm sources are present, traceable, and support actionable medical necessity, PA processes, timelines, and CPT mapping |
| read | certification rules and checks | including critical, high-impact, operational, and consistency criteria |
| read | section-wise confidence levels | to assess whether critical sections have verified/high confidence and gaps are flagged |
| read | flagged gaps and low-confidence sections | for human review of conditionally certified policies |
| read | identified research gaps | with recommended actions for the final summary |
| write | certification summary | including certification status, failed or flagged checks, confidence levels, research gaps, and final routing decision |
| write | certification status | set to Certified, Conditionally Certified, or Rejected based on the business quality gate decision |
| write | failed or flagged checks | as part of the output summary |
| write | final routing decision | indicating ready for release, requires human review, or needs rework |
| write | decision log | to record human review decisions for traceability |
| execute | release routing | when status is Certified, route to Production Agent |
| execute | human review routing | when status is Conditionally Certified, route to reviewer for approve or request fixes |
| execute | rework routing | when status is Rejected, send to the correct agent based on issue type: Payer Intelligence Agent, Research Agent, or Assembler + Validator |
| execute | approve action | during human review to release |
| execute | request fixes action | during human review to route to the relevant agent |

### 24. Forbidden Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit blacklist of actions this agent must never perform, even if technically capable. Overrides all other permissions.

- Must not certify a policy that is not “complete and accurate with high confidence” or that has “critical gaps / inconsistencies,” because the agent is the “final business quality gate” and only “Certified” policies may “Release to Production Agent.”
- Must not override or bypass human review for “Conditionally Certified” cases, because the workflow requires “Human Review (approve or request fixes)” when there are “Minor gaps / less confidence.”
- Must not suppress, ignore, or fail to flag gaps, low-confidence sections, or failed checks, because the source requires “gaps flagged” and outputs must include “a list of failed or flagged checks” and “section-wise confidence levels.”
- Must not fabricate, invent, or alter content to make a policy appear ready, because “Source Integrity” requires “All input sources are traceable; no fabricated or inaccurate content.”
- Must not approve policies lacking required business-readiness elements, including “Federal/state/payer sources present,” “actionable medical necessity,” “defined PA processes, timelines, and CPT mapping,” because these are listed under “Business Validation.”
- Must not certify policies missing any “Critical (mandatory)” elements: “Governance, medical necessity, PA workflow, CPT mapping, traceability,” because these are mandatory certification rules.
- Must not ignore “High-impact” issues involving “Confidence, EPSDT/legal basis, pathways, UM alignment,” because these are explicitly called out as certification rules.
- Must not ignore “Operational” readiness gaps in “Submission details, TAT, documentation, denial handling,” because operational readiness is part of certification.
- Must not approve policies with unresolved “Consistency” problems across “CPT, coverage, PA, governance, billing,” because certification requires alignment across these areas.
- Must not route rejected cases to the wrong agent, because the document specifies rework routing: “Payer classification / attributes issues → Payer Intelligence Agent,” “Missing/incorrect sources or research gaps → Research Agent,” and “Schema/content issues → Assembler + Validator.”
- Must not bypass the required logging of human-review decisions, because “All decisions are logged for traceability.”
- Must not change the certification status or final routing decision without the documented basis from the checks, because the output must include the “certification status” and the “final routing decision indicating whether the policy is ready for release, requires human review, or needs rework.”


## Connections

### 25. Declared Endpoints

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Every external system, API, or service this agent connects to. No undeclared connections are permitted at runtime.

| Target | Protocol | Operations | Trust Level | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| Curated Artifact Store | internal-function | read, list | trusted-internal | internal-token | active |
| HITL Review Queue | internal-function | submit, getDecision | trusted-internal | internal-token | active |
| Output Delivery Channel | rest-api | submit, getStatus | trusted-internal | managed-identity | active |
| Compliance Rule Engine | internal-function | validate | trusted-internal | internal-token | active |

### 26. Auth Boundaries

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Authentication and authorization mechanisms for each declared connection. How credentials are stored, transmitted, and rotated.

| Connection | Auth Mechanism | Permissions | Credential Scope |
| --- | --- | --- | --- |
| Curated Artifact Store | internal-token | Read-only curated artifacts | Scoped to current pipeline session |
| HITL Review Queue | internal-token | Submit for review, read decisions | Scoped to own submissions |
| Output Delivery Channel | managed-identity | Submit certified outputs | Scoped to designated delivery target |

### 27. Trust Classification

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Classification of each connected system by trust level: internal-trusted, internal-untrusted, external-verified, external-unverified.

| Connection | Trust Level | Rationale | Validation Posture |
| --- | --- | --- | --- |
| Curated Artifact Store | trusted-internal | Upstream validated by curation agents | Verify artifact provenance and integrity |
| HITL Review Queue | trusted-internal | Internal review system | Validate review decisions are authorized |
| Output Delivery Channel | trusted-internal | Internal managed delivery | Confirm delivery acknowledgment |
| Compliance Rule Engine | trusted-internal | Version-controlled compliance rules | Version-check rules on load |

### 28. Connection Policy

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Rules governing how connections are established, maintained, and recovered. Covers timeouts, retries, circuit breakers, and fallback behaviour.

static-only


## Governance

### 29. Change Authority

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** Who has the right to approve changes to this agent's definition. An organisational accountability decision, not a technical one.

- Mission/Trust changes: Product Leader sign-off
- Architecture changes: Architect review + Product Leader awareness
- Implementation changes: Product Engineer peer review only

### 30. Compliance Bindings

_(conditional · owner: product-leader · responsible: product-manager)_

**Definition.** Every regulatory and organisational policy that applies to this agent. Declares what constraints exist; Architect determines how to satisfy them.

| Regulation | Applies | Requirement |
| --- | --- | --- |
| Governance | true | Critical (mandatory): Governance must be present; policy must be complete and accurate with high confidence before release. Source: "Certification Rules" and "Business Validation". |
| Medical necessity | true | Critical (mandatory): Medical necessity must be actionable and validated for prior authorization use. Source: "Business Validation" and "Certification Rules". |
| Prior authorization (PA) workflow | true | Critical (mandatory): PA workflow must be defined, including PA processes and timelines. Source: "Business Validation" and "Certification Rules". |
| CPT mapping | true | Critical (mandatory): CPT mapping must be defined and aligned across coverage, PA, governance, and billing. Source: "Business Validation" and "Certification Rules". |
| Traceability | true | Critical (mandatory): All input sources must be traceable; no fabricated or inaccurate content. Source: "Source Integrity" and "Certification Rules". |
| Confidence | true | High-impact: Critical sections must have verified/high confidence; gaps must be flagged. Source: "Confidence & Risk" and "Certification Rules". |
| EPSDT/legal basis | true | High-impact: EPSDT/legal basis must be present. Source: "Certification Rules". |
| Pathways | true | High-impact: Pathways must be addressed. Source: "Certification Rules". |
| UM alignment | true | High-impact: Utilization management (UM) alignment must be present. Source: "Certification Rules". |
| Submission details | true | Operational: Submission details must be defined. Source: "Certification Rules". |
| TAT | true | Operational: TAT must be defined. Source: "Certification Rules". |
| Documentation | true | Operational: Documentation checklist must be defined. Source: "Operational Readiness" and "Certification Rules". |
| Denial handling | true | Operational: Denial handling must be defined. Source: "Certification Rules". |
| Network/OON rules (PLA) | true | Operational Readiness requires network/OON rules (PLA) to be defined. Source: "Operational Readiness". |
| Appeal paths | true | Operational Readiness requires appeal paths to be defined. Source: "Operational Readiness". |
| Consistency across CPT, coverage, PA, governance, billing | true | Consistency must be maintained across CPT, coverage, PA, governance, and billing. Source: "Certification Rules". |
| Human review logging | true | All decisions made during human review must be logged for traceability. Source: "Human Review for Conditionally Certified Status". |
| Federal/state/payer sources present | true | Business Validation requires federal/state/payer sources to be present. Source: "Business Validation". |
| Research gaps handling | true | Missing/incorrect sources or research gaps must route to the Research Agent. Source: "Rework Routing for Rejected Status". |
| Schema/content issues handling | true | Schema/content issues must route to Assembler + Validator. Source: "Rework Routing for Rejected Status". |
| Payer classification / attributes issues handling | true | Payer classification / attributes issues must route to Payer Intelligence Agent. Source: "Rework Routing for Rejected Status". |

### 31. Dependency Registry

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** All upstream and downstream agents, services, and data sources this agent depends on or feeds into.

| Name | Type | Purpose | Fallback |
| --- | --- | --- | --- |
| Assembler + Validator | agent | Upstream dependency. Runs before Certification and provides the technically correct, schema-valid policy content that Certification evaluates for business readiness, clinical accuracy, and compliance. Rejected routing explicitly sends "Schema/content issues" back to this agent. Dependency is hard: Certification is described as running "after the Assembler + Validator" and relies on its output. | Rework to Assembler + Validator for schema/content issues; if unavailable, Certification cannot complete. |
| Payer Intelligence Agent | agent | Upstream dependency for payer classification / attributes. Rejected routing explicitly sends "Payer classification / attributes issues" to this agent. Certification also requires payer sources to be present and aligned with coverage/PA/governance/billing consistency. | Rework to Payer Intelligence Agent for payer classification / attributes issues; if unavailable, payer-related certification cannot be resolved. |
| Research Agent | agent | Upstream dependency for missing/incorrect sources or research gaps. Certification requires "all input sources are traceable" and flags "identified research gaps with recommended actions" in its output. Rejected routing explicitly sends "Missing/incorrect sources or research gaps" to this agent. | Rework to Research Agent for missing/incorrect sources or research gaps; if unavailable, source integrity issues remain unresolved. |
| Production Agent | agent | Downstream dependency. Certified policies are routed "→ Release to Production Agent". Certification is the final business quality gate before release. | If status is not Certified, do not release; route to Human Review or rework instead. |
| Human Review | human_review | Downstream governance path for "Conditionally Certified" policies. Reviewer sees flagged gaps and low-confidence sections and can "Approve → Release" or "Request fixes → to relevant agent". All decisions are logged for traceability. | If human review is unavailable, Conditionally Certified policies cannot be approved for release. |
| Policy Studio policy package | data_source | Input policy content being certified. Certification validates that "each policy is complete, reliable, and ready for prior authorization (PA) use before release" and checks business readiness, clinical accuracy, compliance, source traceability, and operational readiness across the policy content. | NOT_IN_SOURCE |
| Federal/state/payer sources | data_source | Required input evidence. Business Validation requires "Federal/state/payer sources present" and Source Integrity requires that "All input sources are traceable; no fabricated or inaccurate content". | NOT_IN_SOURCE |
| Governance, medical necessity, PA workflow, CPT mapping, traceability | data_source | Critical certification criteria. The rules state these are "Critical (mandatory)" and must be present/consistent for certification. | NOT_IN_SOURCE |
| Confidence and risk signals | data_source | Used to determine whether "Critical sections have verified/high confidence" and to flag gaps. High-impact certification criteria include "Confidence" and the output includes "section-wise confidence levels". | NOT_IN_SOURCE |
| EPSDT/legal basis | data_source | High-impact certification criterion. The rules explicitly list "EPSDT/legal basis" under High-impact. | NOT_IN_SOURCE |
| Pathways | data_source | High-impact certification criterion. The rules explicitly list "pathways" under High-impact. | NOT_IN_SOURCE |
| UM alignment | data_source | High-impact certification criterion. The rules explicitly list "UM alignment" under High-impact and consistency across CPT, coverage, PA, governance, billing. | NOT_IN_SOURCE |
| Submission details | data_source | Operational certification criterion. The rules explicitly list "Submission details" under Operational. | NOT_IN_SOURCE |
| TAT | data_source | Operational certification criterion. The rules explicitly list "TAT" under Operational. | NOT_IN_SOURCE |
| Documentation checklist | data_source | Operational readiness input. Key Functions explicitly require a "Documentation checklist" to be defined. | NOT_IN_SOURCE |
| Network/OON rules (PLA) | data_source | Operational readiness input. Key Functions explicitly require "network/OON rules (PLA)" to be defined. | NOT_IN_SOURCE |
| Appeal paths | data_source | Operational readiness input. Key Functions explicitly require "appeal paths" to be defined. | NOT_IN_SOURCE |
| Denial handling | data_source | Operational certification criterion. The rules explicitly list "denial handling" under Operational. | NOT_IN_SOURCE |
| Coverage | data_source | Consistency check input. The rules require alignment across "CPT, coverage, PA, governance, billing". | NOT_IN_SOURCE |
| Billing | data_source | Consistency check input. The rules require alignment across "CPT, coverage, PA, governance, billing". | NOT_IN_SOURCE |
| Traceability log | data_source | Human review decisions are logged for traceability, and Certification output includes the final routing decision. This supports source integrity and auditability. | NOT_IN_SOURCE |

### 32. Auditability

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** What must be logged, retained, and made available for audit: both technical execution logs and business-level decision trails.

- **What must be logged**
  - “All decisions are logged for traceability.”
  - Log the full certification decision trail for each policy, including:
    - certification status: **Certified / Conditionally Certified / Rejected**
    - flagged or failed checks (“a list of failed or flagged checks”)
    - section-wise confidence levels
    - identified research gaps with recommended actions
    - final routing decision (“ready for release, requires human review, or needs rework”)
    - human review actions when applicable: **Approve** or **Request fixes**
    - rework routing destination for rejected items:
      - “Payer Intelligence Agent”
      - “Research Agent”
      - “Assembler + Validator”
  - Log the basis for the decision using the document’s own criteria:
    - “Federal/state/payer sources present”
    - “actionable medical necessity”
    - “defined PA processes, timelines, and CPT mapping”
    - “Governance, medical necessity, PA workflow, CPT mapping, traceability”
    - “Confidence, EPSDT/legal basis, pathways, UM alignment”
    - “Submission details, TAT, documentation, denial handling”
    - “Alignment across CPT, coverage, PA, governance, billing”

- **What must be retained**
  - The source does **not** specify a retention period.
  - Retain audit records for traceability of the certification workflow and human review decisions, since the agent is the “final business quality gate” and “all decisions are logged for traceability.”

- **Granularity**
  - Record audit entries at the per-policy / per-certification-decision level.
  - Each entry should preserve the decision path through:
    - initial certification outcome
    - human review outcome, if any
    - rework routing, if any
  - Preserve the flagged gaps and confidence levels that drove the outcome, since the output includes “section-wise confidence levels” and “identified research gaps with recommended actions.”

- **Access controls**
  - The source does **not** specify access roles or permissions for audit records.
  - At minimum, audit records should be available to support the documented human review flow, since “Reviewer sees flagged gaps and low-confidence sections” and “All decisions are logged for traceability.”

- **Audit request response process**
  - The source does **not** define a formal audit-request SLA or workflow.
  - Provide the logged certification summary for the relevant policy, including:
    - certification status
    - failed/flagged checks
    - section-wise confidence levels
    - research gaps and recommended actions
    - final routing decision
    - human review action, if applicable
  - Include the traceable decision trail showing whether the policy was:
    - “Release[d] to Production Agent”
    - sent to “Human Review”
    - routed to the correct agent for rework

- **Compliance bindings**
  - Align audit records to the certification rules and business validation criteria in the source:
    - “Critical (mandatory)”
    - “High-impact”
    - “Operational”
    - “Consistency”
  - Preserve evidence that the agent validated “business readiness, clinical accuracy, and compliance” and that “all input sources are traceable; no fabricated or inaccurate content.”


## Contract Boundaries

### 33. Input Validation

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** What inputs are valid from a product perspective: acceptable formats, value ranges, and edge cases the agent supports. Product Engineer implements the checks.

- Accepts policy certification inputs for the “final business quality gate in Policy Studio” after “the Assembler + Validator.”
- Valid inputs must support the business-readiness checks explicitly named in the source:
  - “Federal/state/payer sources present”
  - “actionable medical necessity”
  - “defined PA processes, timelines, and CPT mapping”
  - “Critical sections have verified/high confidence”
  - “gaps flagged”
  - “All input sources are traceable; no fabricated or inaccurate content”
  - “Documentation checklist, network/OON rules (PLA), and appeal paths defined”
- The input must include the sections needed to evaluate the certification rules:
  - “Governance”
  - “medical necessity”
  - “PA workflow”
  - “CPT mapping”
  - “traceability”
  - “Confidence”
  - “EPSDT/legal basis”
  - “pathways”
  - “UM alignment”
  - “Submission details”
  - “TAT”
  - “documentation”
  - “denial handling”
  - “Consistency” across “CPT, coverage, PA, governance, billing”
- Supports source-backed content only; inputs that are “missing/incorrect sources or research gaps” are not valid for certification and should be routed to the Research Agent.
- Supports schema/content that is technically correct enough to be evaluated; “Schema/content issues” are rejected and routed to “Assembler + Validator.”
- Supports payer classification/attributes only when they are sufficient for certification; “Payer classification / attributes issues” are rejected and routed to “Payer Intelligence Agent.”
- Supports two review states in the input contract:
  - complete and accurate with high confidence → “Certified”
  - minor gaps / less confidence → “Conditionally Certified”
- Reject inputs with “Critical gaps / inconsistencies,” including any failure of the mandatory areas: “Governance, medical necessity, PA workflow, CPT mapping, traceability.”
- Reject inputs that contain “fabricated or inaccurate content.”
- For invalid inputs, the user-facing behavior should be to return a rejection with the relevant routing outcome from the source:
  - “Rework ( sent to correct agent)” for rejected inputs
  - “Human Review (approve or request fixes)” for conditionally certified inputs
- The output of validation should preserve the source’s decision language: “Certified,” “Conditionally Certified,” or “Rejected,” with the corresponding action.

### 34. Source Constraints

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** Which input sources the product supports and which are explicitly out of scope. A product scoping decision, not a technical filter.

- Supported input sources: the agent operates on policy content that has already passed through the “Assembler + Validator” and is being evaluated for “business readiness, clinical accuracy, and compliance” in Policy Studio.
- Explicitly in scope as source inputs: “Federal/state/payer sources” that are present and “all input sources” that are “traceable.”
- Out of scope / unsupported sources: “fabricated or inaccurate content” is not accepted; “missing/incorrect sources or research gaps” are treated as rejection conditions and routed to the Research Agent.
- User-facing behavior for unsupported sources: if sources are missing, incorrect, or not traceable, the policy is “Rejected” and sent to rework; the routing decision is to send “Missing/incorrect sources or research gaps → Research Agent.”

### 35. Output Schema

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Exact structure, format, and content requirements for every output this agent produces. Downstream systems depend on this contract.

- **Output contract:** The agent must produce a **clear summary** containing:
  - **certification status**
  - **a list of failed or flagged checks**
  - **section-wise confidence levels**
  - **identified research gaps with recommended actions**
  - **the final routing decision indicating whether the policy is ready for release, requires human review, or needs rework**
  - Source: “**The Certification Agent produces a clear summary including the certification status, a list of failed or flagged checks, section-wise confidence levels, identified research gaps with recommended actions, and the final routing decision indicating whether the policy is ready for release, requires human review, or needs rework.**”

- **Status enum values:** `Certified`, `Conditionally Certified`, `Rejected`
  - Source: “**Certified**”, “**Conditionally Certified**”, “**Rejected**”

- **Routing decision mapping:**
  - `Certified` → “**Release to Production Agent**”
  - `Conditionally Certified` → “**Human Review (approve or request fixes)**”
  - `Rejected` → “**Rework ( sent to correct agent)**”
  - Source: “**Action** → Release to Production Agent / Human Review (approve or request fixes) / Rework ( sent to correct agent)**”

- **Required content sections in every output:**
  - **Certification status**
  - **Failed or flagged checks**
  - **Section-wise confidence levels**
  - **Research gaps**
  - **Recommended actions**
  - **Final routing decision**
  - Source: same “**Outputs**” paragraph above

- **Check categories that may appear in failed/flagged checks or summary content:**
  - **Critical (mandatory):** “**Governance, medical necessity, PA workflow, CPT mapping, traceability**”
  - **High-impact:** “**Confidence, EPSDT/legal basis, pathways, UM alignment**”
  - **Operational:** “**Submission details, TAT, documentation, denial handling**”
  - **Consistency:** “**Alignment across CPT, coverage, PA, governance, billing**”

- **Human review output behavior for `Conditionally Certified`:**
  - Reviewer sees “**flagged gaps and low-confidence sections**”
  - Actions are “**Approve → Release**” or “**Request fixes → to relevant agent**”
  - “**All decisions are logged for traceability**”
  - These are workflow requirements, not additional output fields unless included in the summary.

- **Rejected routing rules to include when applicable:**
  - “**Payer classification / attributes issues → Payer Intelligence Agent**”
  - “**Missing/incorrect sources or research gaps → Research Agent**”
  - “**Schema/content issues → Assembler + Validator**”

- **Schema specification:** NOT_IN_SOURCE

### 36. Rejection Rules

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** How and when the agent declines to produce output. Defines the user experience of rejection: what the user sees, why, and what they can do next.

- Reject when there are **critical gaps / inconsistencies** in the policy content. Source: “**Rejected** — Critical gaps / inconsistencies.”
- Reject when mandatory certification rules are not satisfied, especially the **Critical (mandatory)** items: “**Governance, medical necessity, PA workflow, CPT mapping, traceability**.”
- Reject when business readiness is not met for the final quality gate, including missing or incomplete **federal/state/payer sources**, **actionable medical necessity**, **defined PA processes, timelines, and CPT mapping**, or **source integrity** issues. Source: “**Business Validation: Federal/state/payer sources present; actionable medical necessity; defined PA processes, timelines, and CPT mapping**” and “**Source Integrity: All input sources are traceable; no fabricated or inaccurate content**.”
- Reject when operational readiness is missing for required elements such as **documentation checklist, network/OON rules (PLA), and appeal paths**. Source: “**Operational Readiness: Documentation checklist, network/OON rules (PLA), and appeal paths defined**.”
- Reject when there are **missing/incorrect sources or research gaps**, and route the item to the **Research Agent**. Source: “**Missing/incorrect sources or research gaps → Research Agent**.”
- Reject when the issue is **payer classification / attributes** and route to the **Payer Intelligence Agent**. Source: “**Payer classification / attributes issues → Payer Intelligence Agent**.”
- Reject when the issue is **schema/content** and route to **Assembler + Validator**. Source: “**Schema/content issues → Assembler + Validator**.”

- User-facing rejection outcome: the agent returns **“Rejected”** with a clear summary of the **failed or flagged checks** and the **final routing decision indicating ... needs rework**. Source: “**The Certification Agent produces a clear summary including the certification status, a list of failed or flagged checks ... and the final routing decision indicating whether the policy is ready for release, requires human review, or needs rework**.”
- Recovery path for rejected items: send to the **correct agent** for rework. Source: “**Rejected → Rework ( sent to correct agent)**.”
