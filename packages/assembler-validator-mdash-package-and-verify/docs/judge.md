# Judge — Quality and Acceptance

> Agent: **Assembler + Validator &mdash; "Package and verify"** (id: c41dfb61-5287-43f3-8bc6-d83698de039a)
> Generated from the `judge` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Evaluation

### 37. Success Criteria

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Measurable outcomes that confirm the agent is fulfilling its mission. Each criterion must be measurable, time-bounded, and tied to the Product Leader's Success Intent.

- **Package delivery success rate:** 100% of PolicyStore packages are delivered only after all 6 Validator checks pass, with **no partial credit**; if any check fails, the package must loop back to the Assembler with specific error messages and is **not delivered** until revalidated successfully.
- **JSON parse pass rate:** 100% of `coverage_rules.json` files must be valid, parseable JSON on each validation run; if parsing fails, the package is blocked from delivery and returned to the Assembler.
- **Schema conformance rate:** 100% of packages must have a top-level key set that matches the **v3.0 canonical schema exactly (15 keys)**; any key mismatch fails validation and prevents delivery.
- **Governance completeness rate:** 100% of packages must satisfy both conditions: `governance.federal` has **≥1 entry** and `governance.state_mandates` has **≥1 entry**; if either is missing, the package is returned to the Assembler.
- **Medical necessity completeness rate:** 100% of packages must have `medical_necessity.postnatal_wes_wgs_criteria.criteria` with **≥3 items**; if fewer than 3 items are present, validation fails and delivery is blocked.
- **PA routing completeness rate:** 100% of packages must have `prior_authorization.pa_s` with **≥1 entry** that has a **non-empty `submission_method`**; otherwise the package loops back to the Assembler.
- **Data quality completeness rate:** 100% of packages must have a non-empty `data_quality.research_gaps`; if empty, the package fails validation and is not delivered.
- **Assembler output completeness:** For every approved research package, the Assembler must produce all four required artifacts: `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and styled HTML versions of both markdown files; if any artifact is missing, the package is incomplete and cannot be delivered.

### 38. Quality Dimensions

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The axes along which this agent's output quality is assessed: accuracy, completeness, timeliness, consistency, traceability. Not all apply to every agent.

| Dimension | Applies | Priority | Rationale |
| --- | --- | --- | --- |
| Accuracy | Yes | Critical | The Validator is a quality gate with binary checks; a package is not delivered until all 6 checks pass. Incorrect JSON, schema mismatch, missing governance entries, insufficient medical necessity criteria, missing PA routing, or empty research gaps all fail the package and loop it back to the Assembler. |
| Completeness | Yes | Critical | The Assembler must produce the full PolicyStore package: `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and HTML versions of both markdown files. The Validator also requires specific content to be present, including 15 top-level schema keys, governance entries, ≥3 medical necessity criteria items, ≥1 PA routing entry with non-empty `submission_method`, and non-empty `research_gaps`. |
| Consistency | Yes | Critical | The narrative policy document must mirror the JSON in prose, and the Validator enforces that the top-level key set matches the v3.0 canonical schema exactly. Consistency between artifacts is required for the package to pass. |
| Traceability | Yes | Critical | The Assembler generates `policy_source_summaries.md` as 'per-source deep dives on each citation,' making citation-level traceability part of the package. The narrative policy also mirrors the JSON, supporting traceable linkage between sources, prose, and structured policy. |
| Timeliness | No | Monitored | NOT_IN_SOURCE |

### 39. Metrics / Thresholds

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** Specific numeric thresholds for each quality dimension. The quantitative line between acceptable and unacceptable performance. PM sets the bar; QE enforces it.

| Metric | Computation | Target | Alert Threshold | Halt Threshold |
| --- | --- | --- | --- | --- |
| JSON parse | Pass rate = valid, parseable JSON files / total packages evaluated over the measurement window; source: Validator check 1 ("File is valid, parseable JSON"). | >= 100% over 30d | < 100% over 7d | < 100% over 24h |
| Schema keys | Pass rate = packages whose top-level key set matches v3.0 canonical schema exactly (15 keys) / total packages evaluated over the measurement window; source: Validator check 2 ("Top-level key set matches v3.0 canonical schema exactly (15 keys)"). | >= 100% over 30d | < 100% over 7d | < 100% over 24h |
| Governance | Pass rate = packages where governance.federal has ≥1 entry AND governance.state_mandates has ≥1 entry / total packages evaluated over the measurement window; source: Validator check 3. | >= 100% over 30d | < 100% over 7d | < 100% over 24h |
| Medical necessity | Pass rate = packages where medical_necessity.postnatal_wes_wgs_criteria.criteria has ≥3 items / total packages evaluated over the measurement window; source: Validator check 4. | >= 100% over 30d | < 100% over 7d | < 100% over 24h |
| PA routing | Pass rate = packages where prior_authorization.pa_s has ≥1 entry with non-empty submission_method / total packages evaluated over the measurement window; source: Validator check 5. | >= 100% over 30d | < 100% over 7d | < 100% over 24h |
| Data quality | Pass rate = packages where data_quality.research_gaps is non-empty / total packages evaluated over the measurement window; source: Validator check 6. | >= 100% over 30d | < 100% over 7d | < 100% over 24h |
| Package delivery gate | Delivery rate = packages delivered only when all 6 Validator checks pass / total packages attempted over the measurement window; source: "A package is not delivered until all 6 checks pass." | >= 100% over 30d | < 100% over 7d | < 100% over 24h |


## Output Quality

### 40. Failure Modes

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Known ways this agent can fail, categorised by severity and likelihood. Includes both partial failures (degraded output) and complete failures (agent must stop). Informs recovery design, test strategy, and operational runbooks.

| Failure Mode | Trigger | Agent Behavior | Safety-Critical |
| --- | --- | --- | --- |
| Minor: markdown-to-HTML styling failure | One or both markdown files fail to convert to styled HTML using the standard CSS template | Regenerate the HTML output from the markdown files; package remains incomplete until conversion succeeds | No |
| Major: JSON parse failure | `coverage_rules.json` is not valid, parseable JSON | Validator fails the package and loops it back to the Assembler with a specific error message | No |
| Major: schema key mismatch | Top-level key set does not match the v3.0 canonical schema exactly (15 keys) | Validator fails the package and loops it back to the Assembler with a specific error message | No |
| Major: governance coverage missing | `governance.federal` has no entries or `governance.state_mandates` has no entries | Validator fails the package and loops it back to the Assembler with a specific error message | No |
| Major: medical necessity criteria insufficient | `medical_necessity.postnatal_wes_wgs_criteria.criteria` has fewer than 3 items | Validator fails the package and loops it back to the Assembler with a specific error message | No |
| Major: prior authorization routing incomplete | `prior_authorization.pa_s` has no entry with non-empty `submission_method` | Validator fails the package and loops it back to the Assembler with a specific error message | No |
| Major: research gaps missing | `data_quality.research_gaps` is empty | Validator fails the package and loops it back to the Assembler with a specific error message | No |
| Catastrophic: package delivered before all 6 checks pass | A package is delivered even though one or more of the 6 validator checks failed | Stop delivery; the source states that a package is not delivered until all 6 checks pass | No |

### 41. Output Criteria

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The minimum quality bar an output must clear before it is delivered to the user or a downstream agent. Outputs below this bar are quarantined. Also covers partial failure modes where the agent can recover but the output is degraded.

- Package must not be delivered until all 6 validator checks pass: “A package is not delivered until all 6 checks pass.”
- Quarantine any package that fails even one of the six checks; the Validator is “an automated quality gate” with “6 binary checks — no partial credit.”
- If a check fails, the output must loop back to the Assembler with the specific error message; failed packages “loop back to the Assembler with specific error messages.”
- Minimum acceptable output is the full PolicyStore package only after successful assembly and validation: `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and both markdown files converted to styled HTML using the standard CSS template.
- Do not deliver partial packages or partially validated outputs; there is “no partial credit.”
- For degraded outputs, the only tolerated recovery mode is assembler rework after validator failure; downstream delivery impact is that the package is withheld until the validator passes all checks.

### 42. Confidence Signaling

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** How the agent communicates its certainty about each output. Downstream systems use this signal to decide whether to auto-accept or route to human review.

Factory outputs use binary pass/fail:
- Certified: All validations passed, HITL approved
- Rejected: Validation or HITL rejection
- Pending: Awaiting HITL review

No probabilistic confidence -- outputs are either certified or not.

### 43. Quality Requirements

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** Minimum acceptable quality for each output type, expressed as pass/fail criteria used in testing and continuous monitoring. PM defines the bar; QE validates against it.

- **Output type: `coverage_rules.json`**
  - **Minimum acceptable quality:** File is valid, parseable JSON and the **top-level key set matches v3.0 canonical schema exactly (15 keys)**.
  - **Pass/fail test:** Validator runs **JSON parse** and **Schema keys** checks; package fails if either check fails.
  - **Production frequency:** **Every package**; “**A package is not delivered until all 6 checks pass**.”

- **Output type: `{payer}_coverage_policy.md`**
  - **Minimum acceptable quality:** Narrative policy document **mirroring the JSON in prose**.
  - **Pass/fail test:** Assembler must generate the markdown from the JSON; Validator gates delivery of the package as a whole.
  - **Production frequency:** **Every package**; delivered only after all 6 validator checks pass.

- **Output type: `policy_source_summaries.md`**
  - **Minimum acceptable quality:** Contains **per-source deep dives on each citation**.
  - **Pass/fail test:** Assembler must generate the markdown; package is blocked unless all validator checks pass.
  - **Production frequency:** **Every package**; delivered only after all 6 validator checks pass.

- **Output type: styled HTML versions of both markdown files**
  - **Minimum acceptable quality:** Both markdown files are **converted to styled HTML using the standard CSS template**.
  - **Pass/fail test:** Assembler conversion must complete; package is not delivered unless the validator passes all checks.
  - **Production frequency:** **Every package**; “**Converts both markdown files to styled HTML using the standard CSS template**.”

- **Output type: package delivery**
  - **Minimum acceptable quality:** Package must pass all 6 binary checks with **no partial credit**:
    1. **JSON parse** — “File is valid, parseable JSON”
    2. **Schema keys** — “Top-level key set matches v3.0 canonical schema exactly (15 keys)”
    3. **Governance** — `governance.federal` has ≥1 entry **AND** `governance.state_mandates` has ≥1 entry
    4. **Medical necessity** — `medical_necessity.postnatal_wes_wgs_criteria.criteria` has ≥3 items
    5. **PA routing** — `prior_authorization.pa_s` has ≥1 entry with non-empty `submission_method`
    6. **Data quality** — `data_quality.research_gaps` is non-empty
  - **Pass/fail test:** Automated Validator; “**Failed packages loop back to the Assembler with specific error messages**.”
  - **Production frequency:** **Every package**; “**A package is not delivered until all 6 checks pass**.”

### 44. Handoff Integrity

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Guarantees at the boundary between this agent and the next system. Defines delivery semantics and error handling at every handoff point.

| Check | Implementation |
| --- | --- |
| Delivery guarantee | At-least-once handoff to the next system: "A package is not delivered until all 6 checks pass." The Validator is an automated quality gate and failed packages "loop back to the Assembler with specific error messages." |
| Acknowledgement protocol | NOT_IN_SOURCE |
| Downstream unavailable behavior | NOT_IN_SOURCE |
