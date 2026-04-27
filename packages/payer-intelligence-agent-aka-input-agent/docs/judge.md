# Judge — Quality and Acceptance

> Agent: **Payer Intelligence Agent aka Input Agent** (id: c6e9d908-72bd-4670-abee-59959c211301)
> Generated from the `judge` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Evaluation

### 37. Success Criteria

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Measurable outcomes that confirm the agent is fulfilling its mission. Each criterion must be measurable, time-bounded, and tied to the Product Leader's Success Intent.

- >= 95% of workflows complete within SLA
- < 5% manual intervention rate
- Zero trust boundary violations
- Mean orchestration overhead < 10% of total workflow time

### 38. Quality Dimensions

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The axes along which this agent's output quality is assessed: accuracy, completeness, timeliness, consistency, traceability. Not all apply to every agent.

| Dimension | Applies | Priority | Rationale |
| --- | --- | --- | --- |
| accuracy | Yes | Critical | The agent must clean and validate the payer name against the Payer table, read key details from data when matched, and if no match is found, perform a web search, assign a confidence level, and ask the user to review and confirm. It also sources CPT/PLA codes from a priority hierarchy and tags each code by source "to ensure traceability, accuracy, and completeness." |
| completeness | Yes | Critical | The agent "prepares a structured, payer-specific research plan covering all sources required for prior authorization policy development" and identifies "all applicable policy sources" ordered by governance hierarchy. The confirmation screen must display the "payer attributes summary, resolved CPT/PLA code list with source tags, and the full research plan with access method and confidence." |
| timeliness | No | Monitored | NOT_IN_SOURCE |
| consistency | Yes | Critical | The agent operates as a "deterministic planning layer" with "five sequential steps" and "no downstream policy work until the user approves." It also uses a fixed source hierarchy for CPT/PLA codes and governance-ordered policy sources, which implies output must remain consistent with the defined sequence and hierarchy. |
| traceability | Yes | Critical | The source explicitly requires each CPT/PLA code to be tagged by its source ("claims, catalog, or manual") and each policy source to carry mandatory tags for "access_method" and "data_confidence". The confirmation screen also shows the plan "with access method and confidence," making traceability essential. |

### 39. Metrics / Thresholds

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** Specific numeric thresholds for each quality dimension. The quantitative line between acceptable and unacceptable performance. PM sets the bar; QE enforces it.

| Metric | Computation | Target | Alert Threshold | Halt Threshold |
| --- | --- | --- | --- | --- |
| NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |


## Output Quality

### 40. Failure Modes

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Known ways this agent can fail, categorised by severity and likelihood. Includes both partial failures (degraded output) and complete failures (agent must stop). Informs recovery design, test strategy, and operational runbooks.

| Failure Mode | Trigger | Agent Behavior | Safety-Critical |
| --- | --- | --- | --- |
| Major | Payer name is cleaned and validated against the Payer table, but no match is found | Perform a web search to identify the payer details, assign a confidence level, and ask the user to review and confirm before continuing | No |
| Major | The user has not explicitly confirmed the complete research plan at the Step 5 confirmation gate | Pause; no downstream policy work begins until the user explicitly confirms | No |
| Major | The user chooses Override (Modify Plan) and changes payer classification, CPT/PLA code list, or policy sources | Allow add / edit / remove across all components and automatically update all dependent layers | No |
| Minor | A source is flagged not_accessible during source identification | Add the source to a manual retrieval list with a suggested action | No |
| Minor | A policy source cannot be retrieved through the selected access_method | Mark the source with access_method not_accessible and data_confidence not_found, then route it to manual retrieval | No |
| Catastrophic | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |

### 41. Output Criteria

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The minimum quality bar an output must clear before it is delivered to the user or a downstream agent. Outputs below this bar are quarantined. Also covers partial failure modes where the agent can recover but the output is degraded.

- Output must be a complete, structured research plan for prior authorization policy development, including:
  - payer attributes summary
  - resolved CPT/PLA code list with source tags
  - full research plan with access method and confidence
- Output must reflect the deterministic five-step flow and stop at the confirmation gate; “No downstream policy work until the user approves.”
- Output must include the payer name validation result and, when no exact match is found, the web-search-derived payer details plus a confidence level for user review and confirmation.
- Output must include each policy source with both mandatory tags:
  - access_method: `chrome_direct_page / google_ai_overview / uploaded_pdf / not_accessible`
  - data_confidence: `verified / high / inferred / not_found`
- Output must include any sources flagged `not_accessible` in a manual retrieval list with a suggested action.
- Output must preserve source traceability by tagging each CPT/PLA code by source: `claims`, `catalog`, or `manual`.
- Output must not omit any of the three user actions at the confirmation gate: `Approve`, `Override (Modify Plan)`, and `Re-run`.
- If the plan cannot be fully built, the degraded output must still present the available payer attributes, code list, and source plan, and clearly pause for user confirmation; anything below that bar should be quarantined rather than delivered.
- If the source is silent on a required element, return `NOT_IN_SOURCE`.

### 42. Confidence Signaling

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** How the agent communicates its certainty about each output. Downstream systems use this signal to decide whether to auto-accept or route to human review.

- Confidence signaling is explicitly used when the agent cannot match the payer name in the Payer table: “If no match is found, the agent performs a web search to identify the payer details. It then assigns a confidence level and asks the user to review and confirm before continuing.”
- The confirmation gate requires the user to see “the full research plan with access method and confidence,” so confidence should be attached to the research plan outputs shown at Step 5.
- The source defines the only confidence-related taxonomy available for source-level planning as `data_confidence — expected reliability: verified / high / inferred / not_found`.
- The source does not provide numeric score ranges, calibration rules, or explicit downstream routing thresholds such as auto-accept, review queue, or quarantine.

NOT_IN_SOURCE

### 43. Quality Requirements

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** Minimum acceptable quality for each output type, expressed as pass/fail criteria used in testing and continuous monitoring. PM defines the bar; QE validates against it.

- Deterministic planning layer quality bar: the agent must produce a “structured, payer-specific research plan covering all sources required for prior authorization policy development” and must not begin downstream policy work until the user explicitly confirms. Test: verify every run ends in a confirmation gate before any downstream action; fail if any policy work starts before approval. Frequency: every run.
- Payer name handling quality: the single input “payer name” must be “cleaned and validated against the Payer table.” If a match is found, the agent must read key details “such as Primary Payor Group Name, state directly from the data”; if no match is found, it must “perform a web search to identify the payer details,” assign a confidence level, and ask the user to review and confirm before continuing. Test: validate matched payer returns table-derived details; unmatched payer triggers web search + confidence + user review/confirm prompt; fail if any unmatched payer proceeds without confirmation. Frequency: every run.
- CPT/PLA code quality: codes must be sourced using the stated priority hierarchy: “historical claims data, followed by client product catalog, and then manual review if needed.” Each code must be tagged by source (“claims, catalog, or manual”) “to ensure traceability, accuracy, and completeness.” Test: verify every code has exactly one source tag and source order is respected; fail if any code is untagged or source order is bypassed without manual review. Frequency: every run.
- Payer attributes quality: the plan must capture “payer type (eg. Medicaid MCO / IPA), state, parent organization, program (Medicaid / Medicare / Commercial) and fee model details (reimbursement type and pricing reference such as CAMMIS or CMS CLFS).” Test: check the payer attributes summary includes all listed fields; fail if any required attribute is missing. Frequency: every run.
- Policy source identification quality: the agent must identify “all applicable policy sources, ordered by governance hierarchy,” and each source must carry both mandatory tags: “access_method” and “data_confidence.” Test: verify every source has both tags and sources are ordered by governance hierarchy; fail if any source lacks a tag or ordering is incorrect. Frequency: every run.
- Access method quality: each source’s access_method must be one of “chrome_direct_page / google_ai_overview / uploaded_pdf / not_accessible.” Sources flagged “not_accessible” must be “added to a manual retrieval list with a suggested action.” Test: validate access_method is in the allowed set; fail if not_accessible sources are not routed to manual retrieval with suggested action. Frequency: every run.
- Data confidence quality: each source’s data_confidence must be one of “verified / high / inferred / not_found.” Test: validate every source has one of the allowed confidence values; fail if any source is missing confidence or uses an unsupported value. Frequency: every run.
- Confirmation screen quality: the user confirmation screen must display “payer attributes summary, resolved CPT/PLA code list with source tags, and the full research plan with access method and confidence.” Test: verify all three elements are present before approval is possible; fail if any element is omitted. Frequency: every run.
- Approval gating quality: “No downstream work begins until the user explicitly confirms.” Test: ensure approval is required before passing the plan to the Research Agent; fail if execution proceeds without explicit approval. Frequency: every run.
- Override/re-run quality: the user must be able to “add / edit / remove across all components” and “re-run” must “restart the process from Step 2 with updated inputs” and “rebuild the plan from scratch.” Test: verify override updates dependent layers automatically and re-run resets from Step 2; fail if changes do not propagate or re-run resumes from the wrong step. Frequency: every run.

### 44. Handoff Integrity

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Guarantees at the boundary between this agent and the next system. Defines delivery semantics and error handling at every handoff point.

| Check | Implementation |
| --- | --- |
| No downstream policy work until the user explicitly confirms the plan | The agent is a deterministic planning layer with a single confirmation gate; after Step 5 it pauses and does not pass work onward until the user selects Approve. On Approve, it "Finalizes the plan and Passes it to the Research Agent for execution." |
| User can Override (Modify Plan) before handoff | If the user chooses Override, the agent allows add / edit / remove across payer classification (archetype), CPT/PLA code list, and policy sources, and "All dependent layers automatically updated" before any handoff occurs. |
| User can Re-run instead of handing off | If the user chooses Re-run, the agent "Restarts the process from Step 2 with updated inputs" and "Rebuilds the plan from scratch," so no downstream system receives a plan until the rebuilt plan is explicitly approved. |
| Handoff occurs only after explicit approval | The only documented delivery path is after approval: the completed research plan is passed to the Research Agent for execution. The source does not specify at-least-once / exactly-once semantics or an acknowledgement protocol, so those details are NOT_IN_SOURCE. |
| Downstream unavailable behavior | NOT_IN_SOURCE |
