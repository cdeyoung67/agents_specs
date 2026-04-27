# Architecture

> Agent: **Certification Agent - Operational Readiness. Human Validated** (id: 63e30e31-5018-458b-a2f5-3f31b7d7903b)
> Tier 2 reference — load when implementing the agent runtime.

## Runtime composition

### Session persistence

session

### Workflow state

- **Workflow steps and resumability**
  - The source defines a single certification workflow with three outcome paths, not a detailed step-by-step runtime sequence. The resumable unit is the certification run itself, which can end in one of three states: **“Certified,” “Conditionally Certified,”** or **“Rejected.”**
  - **Certified** is terminal for the workflow: **“Complete and accurate with high confidence → Release to Production Agent.”**
  - **Conditionally Certified** is resumable through human intervention: **“Reviewer sees flagged gaps and low-confidence sections”** and can **“Approve → Release”** or **“Request fixes → to relevant agent.”**
  - **Rejected** is resumable via rework routing: **“Rework ( sent to correct agent)”** with explicit routing to:
    - **“Payer classification / attributes issues → Payer Intelligence Agent”**
    - **“Missing/incorrect sources or research gaps → Research Agent”**
    - **“Schema/content issues → Assembler + Validator”**

- **Progress indicators shown to the user**
  - The agent outputs a **“clear summary including the certification status”**
  - It also includes:
    - **“a list of failed or flagged checks”**
    - **“section-wise confidence levels”**
    - **“identified research gaps with recommended actions”**
    - **“the final routing decision indicating whether the policy is ready for release, requires human review, or needs rework.”**
  - For human review specifically, the reviewer sees **“flagged gaps and low-confidence sections.”**

- **Unexpected interruption / resume behavior**
  - The source does not specify checkpointing, autosave, or restart mechanics.
  - The only explicit resumability behavior is that **Conditionally Certified** and **Rejected** states can be sent back for **human review** or **rework to the relevant agent**, then proceed again toward **Release to Production Agent** once fixed or approved.
  - All decisions are **“logged for traceability,”** which supports resuming the workflow from the logged certification status and routing decision.

### Transcript compaction

Default: Not applicable for single-shot agents.
For multi-turn agents:
- Max context: 80% of model window
- Compaction trigger: Context exceeds 60% of window
- Strategy: Summarize oldest 50% of tool call results, preserve system prompts and latest 3 results verbatim

### Tool pool groupings

- **Certification / business-readiness pool**
  - **Primary:** Certification Agent logic for the “final business quality gate” that “validat[es] business readiness, clinical accuracy, and compliance”
  - **Selection:** Used for the certification decision workflow: **Certified → Release to Production Agent**, **Conditionally Certified → Human Review**, **Rejected → Rework**
  - **Capabilities covered:** “Business Validation,” “Confidence & Risk,” “Source Integrity,” and “Operational Readiness”

- **Rework-routing pool**
  - **Primary:** Routing logic for rejected outputs
  - **Selection:** Used when the certification result is **Rejected**
  - **Capabilities covered:** directs issues to the correct agent based on source-defined failure type:
    - “Payer classification / attributes issues” → **Payer Intelligence Agent**
    - “Missing/incorrect sources or research gaps” → **Research Agent**
    - “Schema/content issues” → **Assembler + Validator**

- **Human-review pool**
  - **Primary:** Human review handling for **Conditionally Certified** status
  - **Selection:** Used when there are “Minor gaps / less confidence”
  - **Capabilities covered:** reviewer sees “flagged gaps and low-confidence sections,” then can “Approve → Release” or “Request fixes → to relevant agent,” with “All decisions … logged for traceability”

- **Traceability / output-summary pool**
  - **Primary:** Certification summary generation
  - **Selection:** Used for the agent’s required output
  - **Capabilities covered:** produces “the certification status, a list of failed or flagged checks, section-wise confidence levels, identified research gaps with recommended actions, and the final routing decision”

### Configuration profiles

Production:
  complianceRuleset: 'v3', hitlTimeout: 4h, qualitySummary: true, timeout: 30s
Staging:
  complianceRuleset: 'v3', hitlTimeout: 24h, qualitySummary: true, timeout: 60s
Development:
  complianceRuleset: 'v3-dev', hitlTimeout: none, qualitySummary: false, timeout: 120s

### System event logging

Log format: Structured JSON
Fields per tool call: { agentId, toolName, startTime, duration_ms, tokenCount, status, errorCode }
Levels: INFO for success, WARN for degradation, ERROR for failures
Destination: Application Insights + Log Analytics
Retention: 90 days hot, 1 year cold

### Event routing

- **Event types and consumers**
  - **Certified** → **Release to Production Agent**. Source: “**Certified** … **→ Release to Production Agent**”
  - **Conditionally Certified** → **Human Review**. Source: “**Conditionally Certified** … **→ Human Review (approve or request fixes)**”
    - If reviewer **Approves** → **Release**
    - If reviewer **Request fixes** → **relevant agent**
  - **Rejected** → **Rework** routed to the correct agent. Source: “**Rejected** … **→ Rework ( sent to correct agent)**”
    - **Payer classification / attributes issues** → **Payer Intelligence Agent**
    - **Missing/incorrect sources or research gaps** → **Research Agent**
    - **Schema/content issues** → **Assembler + Validator**

- **Fan-out behavior**
  - The document defines **single routing based on status** and, for rejected/conditionally certified cases, **routing to the relevant agent**. It does **not** describe broadcast fan-out to multiple downstream consumers for the same event.
  - For **Conditionally Certified**, the reviewer sees “**flagged gaps and low-confidence sections**,” then can either **Approve** or **Request fixes**; “**All decisions are logged for traceability**.”

- **Failure handling / undeliverable events**
  - **NOT_IN_SOURCE**

### Declared endpoints

| Target | Protocol | Operations | Trust Level | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| Curated Artifact Store | internal-function | read, list | trusted-internal | internal-token | active |
| HITL Review Queue | internal-function | submit, getDecision | trusted-internal | internal-token | active |
| Output Delivery Channel | rest-api | submit, getStatus | trusted-internal | managed-identity | active |
| Compliance Rule Engine | internal-function | validate | trusted-internal | internal-token | active |

### Auth boundaries

| Connection | Auth Mechanism | Permissions | Credential Scope |
| --- | --- | --- | --- |
| Curated Artifact Store | internal-token | Read-only curated artifacts | Scoped to current pipeline session |
| HITL Review Queue | internal-token | Submit for review, read decisions | Scoped to own submissions |
| Output Delivery Channel | managed-identity | Submit certified outputs | Scoped to designated delivery target |

### Trust classification

| Connection | Trust Level | Rationale | Validation Posture |
| --- | --- | --- | --- |
| Curated Artifact Store | trusted-internal | Upstream validated by curation agents | Verify artifact provenance and integrity |
| HITL Review Queue | trusted-internal | Internal review system | Validate review decisions are authorized |
| Output Delivery Channel | trusted-internal | Internal managed delivery | Confirm delivery acknowledgment |
| Compliance Rule Engine | trusted-internal | Version-controlled compliance rules | Version-check rules on load |

### Dependency registry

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

### Auditability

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

### Compliance bindings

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

## Diagrams

- [`diagrams/agent-architecture.mmd`](../diagrams/agent-architecture.mmd) — Mermaid source
- [`diagrams/agent-architecture.png`](../diagrams/agent-architecture.png) — rendered (regenerated by exporter)
