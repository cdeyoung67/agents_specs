# Architecture

> Agent: **Research Agent &mdash; "Build the policy"** (id: 586b5bb5-0cf9-4310-b07f-74bf37fabc04)
> Tier 2 reference — load when implementing the agent runtime.

## Runtime composition

### Session persistence

session

### Workflow state

- **Workflow structure:** The agent follows an **“8-step protocol”** and “**Every step produces a specific section of the v3.0 schema**.” The steps are:
  1. **Plan Identification** → `plan_profile`
  2. **Governance Research** → `governance`
  3. **Medical Necessity Criteria** → `medical_necessity`
  4. **PA & Process** → `prior_authorization`
  5. **CPT Code Coverage** → `cpt_codes`
  6. **Coverage Pathways** → `coverage_pathways`
  7. **Billing Extras** → `claims_billing_extras`
  8. **Data Quality Assessment** → `data_quality`

- **Resumable steps / checkpoints:** The document does **not** explicitly define checkpointing, idempotency, or restart behavior. It only states that each step “**produces a specific section**” of the schema. No step is marked resumable or non-resumable in the source.

- **Progress indicators visible to the user:** The source implies progress can be shown as **step completion by section name** (for example, `plan_profile`, `governance`, `medical_necessity`, etc.), but it does **not** specify a UI progress bar, percentage, or status labels. The clearest source-backed indicator is the current step/section being produced.

- **Unexpected interruption / resume behavior:** **NOT_IN_SOURCE**

- **Source-grounded summary:** The only explicit workflow visibility in the document is the ordered 8-step protocol and the fact that each step maps to a named output section. No resumability policy is described.

### Transcript compaction

- **NOT_IN_SOURCE**

### Tool pool groupings

- **Tool Pool Groupings**
  - **Research / web-retrieval pool**
    - Used for the agent’s core research workflow across all 8 steps: “Search for state-specific genomic testing mandates,” “Search state Medicaid agency rules,” “Find plan-level and corporate policies,” “Identify professional guidelines,” “Cross-reference claims data,” and “Research billing rules.”
    - This pool supports the agent’s repeated need to gather and verify source material for `plan_profile`, `governance`, `medical_necessity`, `prior_authorization`, `cpt_codes`, `coverage_pathways`, `claims_billing_extras`, and `data_quality`.
    - Source basis: “The Research Agent executes an 8-step protocol” and each step explicitly requires searching, finding, cross-referencing, or researching external information.
  - **Document-reading / source-verification pool**
    - Used where the protocol requires distinguishing “actual page reads vs. AI overviews” and documenting “which sources were actually read vs. inferred from secondary sources.”
    - Especially relevant to Step 2 (`governance`) and Step 8 (`data_quality`), where the agent must “Log which sources were actual page reads vs. AI overviews” and “Document which sources were actually read vs. inferred from secondary sources.”
    - Source basis: “Log which sources were actual page reads vs. AI overviews” and “Document which sources were actually read vs. inferred from secondary sources.”
  - **Structured extraction / schema-population pool**
    - Used to convert research findings into the v3.0 schema sections named in the protocol: `plan_profile`, `governance`, `medical_necessity`, `prior_authorization`, `cpt_codes`, `coverage_pathways`, `claims_billing_extras`, and `data_quality`.
    - This pool is the reusable assembly for turning gathered evidence into the required output sections.
    - Source basis: “Every step produces a specific section of the v3.0 schema.”
  - **Claims / code-crosswalk pool**
    - Used specifically for Step 5: “Cross-reference claims data for which codes are billed to this payer,” and for mapping “each code to a coverage pathway and PA.”
    - Also supports Step 6, where pathways combine “governance + medical necessity + eligible codes.”
    - Source basis: “Cross-reference claims data for which codes are billed to this payer” and “Map each code to a coverage pathway and PA.”
  - **Policy / medical-necessity analysis pool**
    - Used for Step 2 and Step 3, where the agent must identify mandates, rules, guidelines, criteria, exclusions, and documentation checklists.
    - Source basis: “Search for state-specific genomic testing mandates,” “Confirm EPSDT applicability,” “Identify professional guidelines the plan references,” and “Extract postnatal criteria… prenatal criteria, exclusions, and general requirements.”
  - **PA workflow / process-analysis pool**
    - Used for Step 4 to map “portal, phone, fax, forms,” identify “two-tier PA,” “PA waiver conditions,” “turnaround times,” “peer-to-peer review process,” and “appeal levels and timelines.”
    - Source basis: “Map the submission workflow” and the listed process elements.
  - **Billing / denial-analysis pool**
    - Used for Step 7 to research “billing rules (GTU, NCCI edits, claim formatting),” “fee schedules if accessible,” and “denial handling scenarios with recommended actions and legal citations.”
    - Source basis: “Billing Extras (secondary)” and the listed research tasks.
  - **Quality-assessment pool**
    - Used for Step 8 to assign “confidence ratings (verified / high / inferred / not_found)” and list “research gaps sorted by PA impact.”
    - Source basis: “Data Quality Assessment” and its required outputs.

### Configuration profiles

Production:
  temperature: 0.1, max_tokens: 2000, search_top_k: 20, timeout: 30s
Staging:
  temperature: 0.1, max_tokens: 2000, search_top_k: 20, timeout: 60s
Development:
  temperature: 0.3, max_tokens: 4000, search_top_k: 50, timeout: 120s

### System event logging

- **Log format:** Structured logs for every significant agent action, aligned to the agent’s 8-step protocol and the v3.0 schema sections it produces (`plan_profile`, `governance`, `medical_necessity`, `prior_authorization`, `cpt_codes`, `coverage_pathways`, `claims_billing_extras`, `data_quality`).
- **What to log:** Each step transition and each major research action, including:
  - tool calls used to “Search for state-specific genomic testing mandates,” “Search state Medicaid agency rules,” “Identify the UM vendor and specific guideline document,” “Map the submission workflow,” “Cross-reference claims data,” and “Assign per-section confidence ratings”
  - decisions such as “most critical” step handling and pathway mapping
  - state transitions between the 8 steps
  - errors, missing-source conditions, and research gaps
  - source provenance, especially the distinction the document requires: “actual page reads vs. AI overviews” and “sources that were actually read vs. inferred from secondary sources”
- **Schema:** Structured JSON.
  - Suggested per-event fields:
    - `agentId`
    - `stepName` or `schemaSection` (one of: `plan_profile`, `governance`, `medical_necessity`, `prior_authorization`, `cpt_codes`, `coverage_pathways`, `claims_billing_extras`, `data_quality`)
    - `eventType` (`tool_call`, `decision`, `state_transition`, `error`, `source_read`, `source_inference`)
    - `sourceType` (`actual_page_read`, `ai_overview`, `secondary_source`)
    - `sourceCitation`
    - `action`
    - `status`
    - `errorCode`
    - `timestamp`
    - `duration_ms`
    - `confidence` for `data_quality` outputs
    - `notes` for research gaps or rationale
- **Auditability alignment:** Preserve enough detail to reconstruct how each output section was derived, especially for the required logging of “which sources were actual page reads vs. AI overviews” and “which sources were actually read vs. inferred from secondary sources.”
- **PII handling:** NOT_IN_SOURCE
- **Retention period:** NOT_IN_SOURCE
- **Integration with observability platforms (SIEM, APM):** NOT_IN_SOURCE

### Event routing

Transport: Azure Service Bus (topics)
Delivery: At-least-once with deduplication
Ordering: Per-request ordering guaranteed
Dead-letter: Failed deliveries route to DLQ after 3 retries
Latency SLA: Events delivered within 500ms of emission

### Declared endpoints

| Target | Protocol | Operations | Trust Level | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |

### Auth boundaries

| Connection | Auth Mechanism | Permissions | Credential Scope |
| --- | --- | --- | --- |
| Source document / product requirement document | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |

### Trust classification

| Connection | Trust Level | Rationale | Validation Posture |
| --- | --- | --- | --- |
| Source document: Research Agent — "Build the policy" | internal-trusted | This is the only source of truth provided for the agent specification, and the field must be grounded in the source document. The document is an internal product requirement describing the agent’s 8-step protocol, outputs, and rules; it is not an external system or unverified endpoint. | Use strict source-grounded validation; accept only claims explicitly stated in the document and return NOT_IN_SOURCE when the document is silent. |

### Dependency registry

| Name | Type | Purpose | Fallback |
| --- | --- | --- | --- |
| Research Agent — "Build the policy" | agent | Primary upstream dependency: executes the 8-step protocol and produces the v3.0 schema sections (`plan_profile`, `governance`, `medical_necessity`, `prior_authorization`, `cpt_codes`, `coverage_pathways`, `claims_billing_extras`, `data_quality`). Hard dependency; without this agent, the field cannot be populated. | NOT_IN_SOURCE |
| Payer Intelligence Agent | agent | Upstream source of adaptation: the protocol is explicitly described as being "adapted to the Research plan from the Payer Intelligence Agent." Hard dependency for the protocol basis. | NOT_IN_SOURCE |
| State Medicaid agency rules | data_source | Upstream governance source used in Step 2 — "Search state Medicaid agency rules." Hard dependency for governance research. | NOT_IN_SOURCE |
| State-specific genomic testing mandates | data_source | Upstream governance source used in Step 2 — "Search for state-specific genomic testing mandates (rWGS laws, coverage expansions)." Hard dependency for governance research. | NOT_IN_SOURCE |
| EPSDT applicability | data_source | Upstream governance factor explicitly checked in Step 2 — "Confirm EPSDT applicability." Hard dependency when applicable to the plan/state program. | NOT_IN_SOURCE |
| Plan-level policies | data_source | Upstream governance source used in Step 2 — "Find plan-level and corporate policies." Hard dependency for governance research. | NOT_IN_SOURCE |
| Corporate policies | data_source | Upstream governance source used in Step 2 — "Find plan-level and corporate policies." Hard dependency for governance research. | NOT_IN_SOURCE |
| Professional guidelines referenced by the plan | data_source | Upstream governance source used in Step 2 — "Identify professional guidelines the plan references (ACMG, AAP)." Hard dependency for governance research. | NOT_IN_SOURCE |
| UM vendor guideline document | data_source | Upstream medical-necessity source used in Step 3 — "Identify the UM vendor and specific guideline document." Hard dependency for extracting criteria. | NOT_IN_SOURCE |
| Claims data | data_source | Upstream source used in Step 5 — "Cross-reference claims data for which codes are billed to this payer." Hard dependency for CPT code coverage research. | NOT_IN_SOURCE |
| Portal | service | Upstream/downstream process dependency in Step 1 and Step 4 — identify and use the submission workflow portal URL. Hard dependency if portal is the required submission channel; otherwise soft when phone/fax/forms are available. | Phone/fax/forms |
| Phone | service | Upstream/downstream process dependency in Step 1 and Step 4 — identify PA phone and submission workflow. Soft dependency when alternative channels exist. | Fax/forms/portal |
| Fax | service | Upstream/downstream process dependency in Step 1 and Step 4 — identify PA fax and submission workflow. Soft dependency when alternative channels exist. | Portal/phone/forms |
| Forms | service | Upstream/downstream process dependency in Step 4 — map the submission workflow forms. Soft dependency when other submission methods exist. | Portal/phone/fax |
| IPA + MCO two-tier PA workflow | process | Downstream process dependency in Step 4 — "Identify if two-tier PA applies (IPA + MCO)." Hard dependency when applicable to the plan. | Single-tier PA workflow |
| PA waiver conditions | data_source | Upstream process rule in Step 4 — "Find PA waiver conditions (e.g., rWGS ICU pathway)." Soft dependency; if absent, standard PA applies. | Standard PA required |
| Turnaround times | data_source | Upstream process detail in Step 4 — "Find turnaround times." Soft dependency for process completeness. | NOT_IN_SOURCE |
| Peer-to-peer review process | data_source | Upstream process detail in Step 4 — "peer-to-peer review process." Soft dependency for process completeness. | NOT_IN_SOURCE |
| Appeal levels and timelines | data_source | Upstream process detail in Step 4 — "appeal levels and timelines." Soft dependency for process completeness. | NOT_IN_SOURCE |
| CPT codes | data_source | Upstream coding input in Step 5 — "Cross-reference claims data for which codes are billed to this payer." Hard dependency for code coverage mapping. | NOT_IN_SOURCE |
| Coverage pathways | schema_section | Downstream output in Step 6 — "Define named pathways combining governance + medical necessity + eligible codes." Hard dependency as a produced section of the agent’s output. | NOT_IN_SOURCE |
| Claims billing extras | schema_section | Downstream output in Step 7 — "Research billing rules (GTU, NCCI edits, claim formatting)." Soft dependency because it is explicitly secondary. | NOT_IN_SOURCE |
| Fee schedules | data_source | Upstream billing source in Step 7 — "Research fee schedules if accessible." Soft dependency because accessibility is conditional. | NOT_IN_SOURCE |
| Data quality assessment | schema_section | Downstream output in Step 8 — "Assign per-section confidence ratings (verified / high / inferred / not_found)." Hard dependency as a produced section of the agent’s output. | NOT_IN_SOURCE |

### Auditability

- **Audit record scope:** Log the full execution trail for the Research Agent’s **8-step protocol** and the resulting v3.0 schema sections: `plan_profile`, `governance`, `medical_necessity`, `prior_authorization`, `cpt_codes`, `coverage_pathways`, `claims_billing_extras`, and `data_quality`.
- **What must be logged for each step / decision:**
  - `Timestamp`
  - `Agent ID/version`
  - `Step number` and step name, e.g., **“Step 2 — Governance Research”**
  - `Input reference` to the source used, not the source content
  - `Output section` produced
  - `Decision/result`
  - `Reasoning trail` for routing or classification decisions
  - `Source type` distinction for **“actual page reads vs. AI overviews”** and **“sources were actually read vs. inferred from secondary sources”**
  - `Confidence rating` where applicable, because Step 8 requires **“Assign per-section confidence ratings (verified / high / inferred / not_found)”**
  - `Research gaps` and any items marked `not_found`
- **Granularity:** Audit logs must preserve step-level traceability for the protocol and section-level traceability for each produced schema section. The source explicitly says **“Every step produces a specific section of the v3.0 schema.”**
- **Business-level decision trail:** Retain the rationale for:
  - plan identification choices
  - governance source selection
  - medical necessity criteria extraction
  - PA/process mapping
  - CPT code coverage determinations
  - coverage pathway definitions
  - billing rule and denial-handling recommendations
  - data quality confidence assignments
- **Retention:** NOT_IN_SOURCE
- **Access controls:** NOT_IN_SOURCE
- **Audit request process:** NOT_IN_SOURCE

### Compliance bindings

| Regulation | Applies | Requirement |
| --- | --- | --- |
| State-specific genomic testing mandates (rWGS laws, coverage expansions) | true | Search for and comply with any state-specific genomic testing mandates; source document says Step 2 — Governance Research must "Search for state-specific genomic testing mandates (rWGS laws, coverage expansions)." |
| State Medicaid agency rules | true | Search for and comply with state Medicaid agency rules; source document says Step 2 — Governance Research must "Search state Medicaid agency rules." |
| EPSDT | true | Confirm EPSDT applicability; source document says Step 2 — Governance Research must "Confirm EPSDT applicability." |
| Plan-level policies | true | Find and follow plan-level policies; source document says Step 2 — Governance Research must "Find plan-level and corporate policies." |
| Corporate policies | true | Find and follow corporate policies; source document says Step 2 — Governance Research must "Find plan-level and corporate policies." |
| Professional guidelines (ACMG) | true | Identify and use professional guidelines the plan references, including ACMG; source document says Step 2 — Governance Research must "Identify professional guidelines the plan references (ACMG, AAP)." |
| Professional guidelines (AAP) | true | Identify and use professional guidelines the plan references, including AAP; source document says Step 2 — Governance Research must "Identify professional guidelines the plan references (ACMG, AAP)." |

## Diagrams

- [`diagrams/agent-architecture.mmd`](../diagrams/agent-architecture.mmd) — Mermaid source
- [`diagrams/agent-architecture.png`](../diagrams/agent-architecture.png) — rendered (regenerated by exporter)
