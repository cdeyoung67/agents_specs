# Judge — Quality and Acceptance

> Agent: **b. Validator - [Automated - no human touch]** (id: ea8d8543-eb61-4c7d-bc24-9ee0ccfdc729)
> Generated from the `judge` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Evaluation

### 37. Success Criteria

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Measurable outcomes that confirm the agent is fulfilling its mission. Each criterion must be measurable, time-bounded, and tied to the Product Leader's Success Intent.

- **Delivery gate:** A package is **not delivered until all 6 checks pass**; success is measured as **100% of packages delivered only after passing JSON parse, schema keys, governance, medical necessity, PA routing, and data quality checks**. If any check fails, the package must **loop back to the Assembler with specific error messages**.
- **JSON parse:** Over each validation run, **file is valid, parseable JSON**; if not, the package is returned to the Assembler.
- **Schema keys:** Over each validation run, **top-level key set matches v3.0 canonical schema exactly (15 keys)**; if not, the package is returned to the Assembler.
- **Governance:** Over each validation run, **`governance.federal` has ≥1 entry AND `governance.state_mandates` has ≥1 entry**; if not, the package is returned to the Assembler.
- **Medical necessity:** Over each validation run, **`medical_necessity.postnatal_wes_wgs_criteria.criteria` has ≥3 items**; if not, the package is returned to the Assembler.
- **PA routing:** Over each validation run, **`prior_authorization.pa_s` has ≥1 entry with non-empty `submission_method`**; if not, the package is returned to the Assembler.
- **Data quality:** Over each validation run, **`data_quality.research_gaps` is non-empty**; if not, the package is returned to the Assembler.

### 38. Quality Dimensions

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The axes along which this agent's output quality is assessed: accuracy, completeness, timeliness, consistency, traceability. Not all apply to every agent.

| Dimension | Applies | Priority | Rationale |
| --- | --- | --- | --- |
| accuracy | Yes | Critical | This agent is an "automated quality gate" with "6 binary checks — no partial credit"; any incorrect pass/fail decision would allow a package to be delivered incorrectly or send a valid package back to the Assembler. The checks are exact, e.g. "File is valid, parseable JSON" and "Top-level key set matches v3.0 canonical schema exactly (15 keys)". |
| completeness | Yes | Critical | A package is "not delivered until all 6 checks pass," so the Validator must evaluate every required condition: JSON parse, schema keys, governance, medical necessity, PA routing, and data quality. Missing any check would violate the gate. |
| timeliness | Yes | Monitored | The source says the Validator "runs" as an automated gate and failed packages "loop back to the Assembler," but it does not define any SLA or deadline. Timeliness matters operationally, but no halt condition is specified beyond the pass/fail gate. |
| consistency | Yes | Critical | The checks are binary and exact, with "no partial credit" and a requirement that the schema key set "matches v3.0 canonical schema exactly (15 keys)." Consistent application of the same rules is essential because failed packages must receive "specific error messages" and only fully passing packages are delivered. |
| traceability | Yes | Monitored | The Validator returns "specific error messages" when checks fail, which supports traceability of why a package looped back to the Assembler. The document does not describe broader audit logging or provenance requirements, so this is monitored rather than critical. |

### 39. Metrics / Thresholds

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** Specific numeric thresholds for each quality dimension. The quantitative line between acceptable and unacceptable performance. PM sets the bar; QE enforces it.

| Metric | Computation | Target | Alert Threshold | Halt Threshold |
| --- | --- | --- | --- | --- |
| Package delivery pass rate | (# packages that pass all 6 binary checks and are delivered) / (total packages submitted to the Validator) | 100% over the evaluation window; a package is not delivered until all 6 checks pass | NOT_IN_SOURCE | Any package that fails one or more of the 6 checks is not delivered; failed packages loop back to the Assembler with specific error messages |


## Output Quality

### 40. Failure Modes

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Known ways this agent can fail, categorised by severity and likelihood. Includes both partial failures (degraded output) and complete failures (agent must stop). Informs recovery design, test strategy, and operational runbooks.

| Failure Mode | Trigger | Agent Behavior | Safety-Critical |
| --- | --- | --- | --- |
| JSON parse failure | File is not valid, parseable JSON | Halt; failed package loops back to the Assembler with a specific error message | No |
| Schema keys mismatch | Top-level key set does not match v3.0 canonical schema exactly (15 keys) | Halt; failed package loops back to the Assembler with a specific error message | No |
| Governance check failure | `governance.federal` has <1 entry OR `governance.state_mandates` has <1 entry | Halt; failed package loops back to the Assembler with a specific error message | No |
| Medical necessity check failure | `medical_necessity.postnatal_wes_wgs_criteria.criteria` has <3 items | Halt; failed package loops back to the Assembler with a specific error message | No |
| PA routing check failure | `prior_authorization.pa_s` has <1 entry with non-empty `submission_method` | Halt; failed package loops back to the Assembler with a specific error message | No |
| Data quality check failure | `data_quality.research_gaps` is empty | Halt; failed package loops back to the Assembler with a specific error message | No |

### 41. Output Criteria

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The minimum quality bar an output must clear before it is delivered to the user or a downstream agent. Outputs below this bar are quarantined. Also covers partial failure modes where the agent can recover but the output is degraded.

- Minimum deliverable bar: a package is **not delivered until all 6 checks pass**.
- The Validator is a **“automated quality gate”** with **“6 binary checks — no partial credit.”**
- If any check fails, the output is **quarantined** by being **loop[ed] back to the Assembler with specific error messages**.
- Required pass conditions:
  - **JSON parse:** “File is valid, parseable JSON”
  - **Schema keys:** “Top-level key set matches v3.0 canonical schema exactly (15 keys)”
  - **Governance:** `governance.federal` has **≥1 entry** AND `governance.state_mandates` has **≥1 entry**
  - **Medical necessity:** `medical_necessity.postnatal_wes_wgs_criteria.criteria` has **≥3 items**
  - **PA routing:** `prior_authorization.pa_s` has **≥1 entry** with **non-empty `submission_method`**
  - **Data quality:** `data_quality.research_gaps` is **non-empty**
- Degraded output is not delivered; the only recovery mode described is **returning the package to the Assembler with specific error messages**.

### 42. Confidence Signaling

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** How the agent communicates its certainty about each output. Downstream systems use this signal to decide whether to auto-accept or route to human review.

- **Confidence signaling:** binary, not probabilistic. The Validator is described as an “**automated quality gate**” that “**runs 6 binary checks — no partial credit**,” so confidence should be expressed as **pass/fail per check**, not as a graded score.
- **Calibration expectation:** no partial confidence calibration is supported by the source. Each check is either **pass** or **fail** based on the stated pass condition:
  1. **JSON parse** — “File is valid, parseable JSON”
  2. **Schema keys** — “Top-level key set matches v3.0 canonical schema exactly (15 keys)”
  3. **Governance** — `governance.federal` has ≥1 entry AND `governance.state_mandates` has ≥1 entry
  4. **Medical necessity** — `medical_necessity.postnatal_wes_wgs_criteria.criteria` has ≥3 items
  5. **PA routing** — `prior_authorization.pa_s` has ≥1 entry with non-empty `submission_method`
  6. **Data quality** — `data_quality.research_gaps` is non-empty
- **Aggregation:** package-level confidence is effectively **all-or-nothing**: “**A package is not delivered until all 6 checks pass.**”
- **Downstream action by confidence range:** NOT_IN_SOURCE

### 43. Quality Requirements

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** Minimum acceptable quality for each output type, expressed as pass/fail criteria used in testing and continuous monitoring. PM defines the bar; QE validates against it.

- Minimum acceptable quality: “A package is not delivered until all 6 checks pass.” The Validator is “an automated quality gate” with “6 binary checks — no partial credit.” Failed packages “loop back to the Assembler with specific error messages.”
- Output type: JSON package
  - Pass/fail criteria:
    - “File is valid, parseable JSON”
    - “Top-level key set matches v3.0 canonical schema exactly (15 keys)”
    - `governance.federal` has “≥1 entry AND `governance.state_mandates` has ≥1 entry”
    - `medical_necessity.postnatal_wes_wgs_criteria.criteria` has “≥3 items”
    - `prior_authorization.pa_s` has “≥1 entry with non-empty `submission_method`”
    - `data_quality.research_gaps` is “non-empty”
  - Test: run the 6 binary checks; any failure returns the specific error message and the package loops back to the Assembler
  - Frequency in production: NOT_IN_SOURCE

### 44. Handoff Integrity

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Guarantees at the boundary between this agent and the next system. Defines delivery semantics and error handling at every handoff point.

| Check | Implementation |
| --- | --- |
| Delivery guarantee | At-least-once delivery to the next system only after all 6 binary checks pass; "A package is not delivered until all 6 checks pass." |
| Acknowledgement protocol | NOT_IN_SOURCE |
| Downstream unavailable behavior | Failed packages do not deliver downstream; they "loop back to the Assembler with specific error messages." |
