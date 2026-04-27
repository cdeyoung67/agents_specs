# Judge — Quality and Acceptance

> Agent: **Research Agent &mdash; "Build the policy"** (id: 586b5bb5-0cf9-4310-b07f-74bf37fabc04)
> Generated from the `judge` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Evaluation

### 37. Success Criteria

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Measurable outcomes that confirm the agent is fulfilling its mission. Each criterion must be measurable, time-bounded, and tied to the Product Leader's Success Intent.

- **NOT_IN_SOURCE**

### 38. Quality Dimensions

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The axes along which this agent's output quality is assessed: accuracy, completeness, timeliness, consistency, traceability. Not all apply to every agent.

| Dimension | Applies | Priority | Rationale |
| --- | --- | --- | --- |
| Accuracy | Yes | Critical | The protocol requires the agent to "Ground every claim in the source" and Step 2/3 are explicitly "most critical." Incorrect research would corrupt downstream sections like "governance," "medical_necessity," and "coverage_pathways." |
| Completeness | Yes | Critical | The agent must produce every section of the v3.0 schema across the 8-step protocol, including "plan_profile," "governance," "medical_necessity," "prior_authorization," "cpt_codes," "coverage_pathways," "claims_billing_extras," and "data_quality." Missing required elements such as criteria, exclusions, or documentation checklist would leave the output unusable. |
| Traceability | Yes | Critical | Step 2 explicitly says to "Log which sources were actual page reads vs. AI overviews," and Step 8 requires documenting "which sources were actually read vs. inferred from secondary sources." The output must preserve source provenance for auditability. |
| Consistency | Yes | Monitored | The document repeats the same 8-step protocol and requires a structured v3.0 schema, so outputs should be internally consistent across sections. However, the source does not state that inconsistency should halt the agent; it is better treated as monitored. |
| Timeliness | No | Monitored | The source mentions turnaround times as content to research in Step 4, but it does not define a quality dimension for the agent's own speed or SLA. No agent-level timeliness requirement is specified. |

### 39. Metrics / Thresholds

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** Specific numeric thresholds for each quality dimension. The quantitative line between acceptable and unacceptable performance. PM sets the bar; QE enforces it.

| Metric | Computation | Target | Alert Threshold | Halt Threshold |
| --- | --- | --- | --- | --- |
| Protocol completion rate | (Research Agent runs that produce all 8 required sections of the v3.0 schema: plan_profile, governance, medical_necessity, prior_authorization, cpt_codes, coverage_pathways, claims_billing_extras, data_quality) / total Research Agent runs over a 30-day window; measured from workflow output logs and schema validation results | >= 100% | < 100% over 7d | < 100% over 24h |
| Source-grounding compliance | (claims in output that are grounded in the source document / total claims in output) over a 30-day window; measured by QE review of sampled outputs against the source document | >= 100% | < 100% over 7d | < 100% over 24h |
| Forbidden invention rate | (outputs containing invented quantitative thresholds, SLAs, or vendor names / total outputs) over a 30-day window; measured by QE review against the instruction 'Do not invent quantitative thresholds, SLAs, or vendor names.' | 0% | >0% over 7d | >0% over 24h |
| NOT_IN_SOURCE correctness rate | (fields correctly returned as NOT_IN_SOURCE when the source is silent / total silent-source fields) over a 30-day window; measured by QE comparison of outputs to source coverage | >= 100% | < 100% over 7d | < 100% over 24h |


## Output Quality

### 40. Failure Modes

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Known ways this agent can fail, categorised by severity and likelihood. Includes both partial failures (degraded output) and complete failures (agent must stop). Informs recovery design, test strategy, and operational runbooks.

| Failure Mode | Trigger | Agent Behavior | Safety-Critical |
| --- | --- | --- | --- |
| Minor | Source document is truncated or duplicated, causing repeated protocol text and potentially incomplete extraction of the 8-step details. | Continue only with the text present; avoid inventing missing steps or details; mark gaps in data quality as not_found or inferred only where the document explicitly supports it. | No |
| Major | The agent fails to identify the plan type, parent company, state program, service area, PA vendor, or provider services contacts in Step 1. | Produce an incomplete plan_profile and stop short of claiming the missing fields; do not guess vendor names, phone/fax, or portal URL. | No |
| Major | Governance research misses state-specific genomic testing mandates, state Medicaid agency rules, EPSDT applicability, plan-level/corporate policies, or referenced professional guidelines in Step 2. | Return an incomplete governance section and explicitly note the missing research; do not infer legal basis or coverage from secondary summaries alone. | No |
| Catastrophic | The agent fabricates or misstates legal or policy authority in governance research, such as rWGS laws, coverage expansions, Medicaid rules, EPSDT applicability, or plan/corporate policies. | Halt generation of downstream coverage conclusions, quarantine the output for review, and alert an operator because the source requires grounding every claim in the document. | Yes |
| Major | Medical necessity criteria are extracted incorrectly in Step 3, including the UM vendor, specific guideline document, postnatal criteria, prenatal criteria, exclusions, general requirements, or the documentation checklist. | Stop short of presenting the criteria as verified; mark the section as incomplete and avoid adding ungrounded qualifying conditions or checklist items. | No |
| Catastrophic | The agent invents medical necessity criteria, documentation requirements, or vendor-specific guideline content not grounded in the source. | Halt and quarantine the result because fabricated criteria could directly mislead prior authorization packet preparation. | Yes |
| Major | Prior authorization workflow details are missing or wrong in Step 4, including portal, phone, fax, forms, two-tier PA, waiver conditions, turnaround times, peer-to-peer review, appeal levels, or timelines. | Return a degraded prior_authorization section and flag the missing workflow elements; do not guess operational steps or deadlines. | No |
| Major | CPT code coverage mapping in Step 5 is incomplete or incorrect, including per-code coverage status, PA requirements, setting/age restrictions, or pathway mapping. | Provide only the codes and coverage pathways that are directly supported by the source; leave unsupported code-level claims as not_found. | No |
| Catastrophic | The agent assigns unsupported coverage status or PA requirements to CPT codes, or maps codes to pathways without source support. | Stop and quarantine the output because incorrect code-level coverage guidance can misdirect claims and authorization decisions. | Yes |
| Major | Coverage pathways in Step 6 are assembled without sufficient support from governance, medical necessity, and eligible codes. | Produce only partial pathway definitions and explicitly separate verified elements from inferred ones; do not present a named pathway as complete unless all components are sourced. | No |
| Minor | Billing extras in Step 7 cannot be fully researched, including GTU, NCCI edits, claim formatting, fee schedules, denial handling scenarios, or legal citations. | Leave the billing extras section partial and mark inaccessible items as not_found; do not force a fee schedule or denial rule from secondary inference. | No |
| Major | Data quality assessment in Step 8 omits confidence ratings, research gaps sorted by PA impact, or the distinction between actual page reads and AI overviews. | Return a degraded data_quality section and preserve the source distinction only where explicitly documented; do not claim verification that was not performed. | No |
| Catastrophic | The agent ignores the instruction to ground every claim in the source and returns invented content instead of NOT_IN_SOURCE for silent fields. | Halt, quarantine, and alert operator because the output violates the core grounding rule and can contaminate the v3.0 schema. | Yes |

### 41. Output Criteria

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The minimum quality bar an output must clear before it is delivered to the user or a downstream agent. Outputs below this bar are quarantined. Also covers partial failure modes where the agent can recover but the output is degraded.

- Deliver only outputs that complete the 8-step protocol and populate the v3.0 sections named in the source: `plan_profile`, `governance`, `medical_necessity`, `prior_authorization`, `cpt_codes`, `coverage_pathways`, `claims_billing_extras`, and `data_quality`.
- Quarantine the output if any required section is missing, because “Every step produces a specific section of the v3.0 schema.”
- Quarantine the output if it does not include the Step 8 quality assessment with per-section confidence ratings using the source’s exact categories: “verified / high / inferred / not_found.”
- Quarantine the output if it fails to distinguish “actual page reads vs. AI overviews,” since Step 2 and Step 8 explicitly require that distinction.
- Quarantine the output if it invents or fills in unsupported details, especially “quantitative thresholds, SLAs, or vendor names,” because the source says: “Do not invent quantitative thresholds, SLAs, or vendor names.”
- If the source is silent on a requested field, the only acceptable output for that field is the single word `NOT_IN_SOURCE`; any other fabricated placeholder is below bar.
- If the research cannot support a section with source-grounded content, the agent should return `NOT_IN_SOURCE` for that section rather than a guessed summary.
- Degraded but deliverable output may omit secondary content from Step 7 only if the core sections are present and the Step 8 `data_quality` section clearly marks the gap as `not_found` or inferred; downstream impact is reduced completeness, not silent fabrication.
- Degraded output is not acceptable if it blurs “most critical” sections: Step 2 `governance` and Step 3 `medical_necessity` must be present and grounded, or the output should be quarantined.

### 42. Confidence Signaling

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** How the agent communicates its certainty about each output. Downstream systems use this signal to decide whether to auto-accept or route to human review.

Per-section confidence: high (verified from primary source), medium (inferred or single source), low (partial or uncertain).
Overall confidence: weighted average of section confidences.
>= 0.85: auto-deliver
0.50-0.84: deliver with review flag
< 0.50: quarantine for manual review

### 43. Quality Requirements

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** Minimum acceptable quality for each output type, expressed as pass/fail criteria used in testing and continuous monitoring. PM defines the bar; QE validates against it.

- **Minimum acceptable quality:** The output must be a complete **v3.0 schema section** for the requested step, using the document’s exact step name and target field name, with no invented content. For this agent, the output must reflect the **8-step protocol** and the specific section produced by the step (e.g., `plan_profile`, `governance`, `medical_necessity`, `prior_authorization`, `cpt_codes`, `coverage_pathways`, `claims_billing_extras`, `data_quality`).
- **Pass/fail test:** Verify that the output:
  - names the correct step and corresponding schema section exactly as stated in the source;
  - includes only claims grounded in the source document;
  - uses the document’s terminology such as “most critical,” “secondary,” “verified / high / inferred / not_found,” and “actual page reads vs. AI overviews” where applicable;
  - returns **`NOT_IN_SOURCE`** if the source is silent on the requested field;
  - does **not** invent quantitative thresholds, SLAs, or vendor names.
- **Production monitoring frequency:** Validate on **every generated output** and sample for continuous QA review **daily**.

### 44. Handoff Integrity

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Guarantees at the boundary between this agent and the next system. Defines delivery semantics and error handling at every handoff point.

| Check | Implementation |
| --- | --- |
| Delivery guarantee | NOT_IN_SOURCE |
| Acknowledgement protocol | NOT_IN_SOURCE |
| Downstream unavailable behavior | NOT_IN_SOURCE |
