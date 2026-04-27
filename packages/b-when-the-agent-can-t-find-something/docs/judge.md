# Judge — Quality and Acceptance

> Agent: **b. When the Agent Can't Find Something** (id: ad65f7bd-05dd-4843-b06d-b18d7bc95c1f)
> Generated from the `judge` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Evaluation

### 37. Success Criteria

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Measurable outcomes that confirm the agent is fulfilling its mission. Each criterion must be measurable, time-bounded, and tied to the Product Leader's Success Intent.

- **Critical source handling accuracy:** When a critical source is behind a paywall or unreadable, the agent must set `data_confidence: "not_found"` and add the item to `research_gaps` with `impact: "high"` and `affects_pa_submission: true` in **100% of applicable cases**; if not, the agent is failing its core curation behavior.
- **No fabrication rate:** The agent must **not fabricate criteria from partial information** in **0% of cases** where the source is unreadable or behind a paywall; any fabricated criterion is a failure.
- **Manual action coverage:** For every critical source it cannot find, the agent must **suggest a manual action** (for example, “Request eviCore criteria doc from plan provider relations”) in **100% of cases**; missing a manual action is a failure.
- **Source-grounded fallback behavior:** The agent’s output must remain limited to the behaviors explicitly listed in the source—“Tags it as `data_confidence: "not_found"`,” “Adds it to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`,” “Suggests a manual action,” and “Does not fabricate criteria from partial information”; any deviation from these rules is a failure.

### 38. Quality Dimensions

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The axes along which this agent's output quality is assessed: accuracy, completeness, timeliness, consistency, traceability. Not all apply to every agent.

| Dimension | Applies | Priority | Rationale |
| --- | --- | --- | --- |
| accuracy | Yes | Critical | The agent must "not fabricate criteria from partial information" when a critical source is "behind a paywall or unreadable"; incorrect output would misstate the missing criteria and undermine the required "data_confidence: \"not_found\"" handling. |
| completeness | Yes | Critical | The agent is required to "add it to research_gaps with impact: \"high\" and affects_pa_submission: true" and "suggest a manual action"; omitting any of these required outputs would fail the response. |
| traceability | Yes | Critical | The agent must explicitly tag the source as "data_confidence: \"not_found\"" and record the issue in "research_gaps" with "impact: \"high\"" and "affects_pa_submission: true", so the output must preserve a clear audit trail of the missing source and resulting action. |

### 39. Metrics / Thresholds

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** Specific numeric thresholds for each quality dimension. The quantitative line between acceptable and unacceptable performance. PM sets the bar; QE enforces it.

| Metric | Computation | Target | Alert Threshold | Halt Threshold |
| --- | --- | --- | --- | --- |
| data_confidence tagged as not_found for critical source | Count of cases where a critical source is behind a paywall or unreadable and the agent tags it as data_confidence: "not_found" | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| research_gaps entry created with impact high and affects_pa_submission true | Count of cases where a critical source is behind a paywall or unreadable and the agent adds it to research_gaps with impact: "high" and affects_pa_submission: true | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| manual action suggested for missing critical source | Count of cases where a critical source is behind a paywall or unreadable and the agent suggests a manual action (e.g., "Request eviCore criteria doc from plan provider relations") | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| no fabrication from partial information | Count of cases where the agent does not fabricate criteria from partial information when a critical source is behind a paywall or unreadable | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |


## Output Quality

### 40. Failure Modes

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Known ways this agent can fail, categorised by severity and likelihood. Includes both partial failures (degraded output) and complete failures (agent must stop). Informs recovery design, test strategy, and operational runbooks.

| Failure Mode | Trigger | Agent Behavior | Safety-Critical |
| --- | --- | --- | --- |
| Critical source behind a paywall or unreadable | A critical source (e.g., UM vendor guideline PDF) is behind a paywall or unreadable | Tag it as data_confidence: "not_found"; add it to research_gaps with impact: "high" and affects_pa_submission: true; suggest a manual action (e.g., "Request eviCore criteria doc from plan provider relations"); do not fabricate criteria from partial information | No |

### 41. Output Criteria

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The minimum quality bar an output must clear before it is delivered to the user or a downstream agent. Outputs below this bar are quarantined. Also covers partial failure modes where the agent can recover but the output is degraded.

- If a critical source is behind a paywall or unreadable, the output must be quarantined as `data_confidence: "not_found"` rather than delivered as a completed answer.
- The agent must add the missing item to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`.
- The agent should still provide a manual action for recovery, e.g. “Request eviCore criteria doc from plan provider relations.”
- The agent must not fabricate criteria from partial information.
- Worst tolerated degraded output: a gap report that clearly says the source was “behind a paywall or unreadable,” marks the gap as high impact, and points to manual handling; anything that attempts to infer or invent criteria should be withheld.

### 42. Confidence Signaling

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** How the agent communicates its certainty about each output. Downstream systems use this signal to decide whether to auto-accept or route to human review.

- **Confidence signaling format:** Use `data_confidence` plus `research_gaps` to signal certainty. The source explicitly defines the low-confidence case as `data_confidence: "not_found"` when a critical source is “behind a paywall or unreadable.”
- **Calibration expectation:** This agent should be strict: when a critical source cannot be accessed, it must **not fabricate criteria from partial information**.
- **Downstream action at low confidence:**  
  - Set `research_gaps` with `impact: "high"` and `affects_pa_submission: true`  
  - Suggest a manual action, e.g. “Request eviCore criteria doc from plan provider relations”
- **Confidence range mapping:** NOT_IN_SOURCE

### 43. Quality Requirements

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** Minimum acceptable quality for each output type, expressed as pass/fail criteria used in testing and continuous monitoring. PM defines the bar; QE validates against it.

- **Minimum acceptable quality for richtext outputs:** When a critical source is behind a paywall or unreadable, the output must clearly and explicitly:
  - tag it as `data_confidence: "not_found"`
  - add it to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`
  - suggest a manual action
  - **not fabricate criteria from partial information**
- **Pass/fail test:** Verify the output contains all required elements above and that it does **not** invent criteria when the source is unreadable or behind a paywall.
- **Production monitoring frequency:** NOT_IN_SOURCE

### 44. Handoff Integrity

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Guarantees at the boundary between this agent and the next system. Defines delivery semantics and error handling at every handoff point.

| Check | Implementation |
| --- | --- |
| Delivery guarantee at handoff | When a critical source is behind a paywall or unreadable, the agent must not fabricate criteria from partial information; it must hand off a result marked `data_confidence: "not_found"` and include the issue in `research_gaps` with `impact: "high"` and `affects_pa_submission: true`. |
| Acknowledgement protocol | The source does not specify any acknowledgement protocol for downstream handoff. |
| Downstream unavailable / unreadable behavior | If the downstream source is unavailable because it is behind a paywall or unreadable, the agent should suggest a manual action such as `Request eviCore criteria doc from plan provider relations` and avoid inventing missing criteria. |
