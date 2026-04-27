# Judge — Quality and Acceptance

> Agent: **Setup Agent** (id: 964f8881-86ee-4065-a78a-8e456a55ec13)
> Generated from the `judge` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Evaluation

### 37. Success Criteria

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Measurable outcomes that confirm the agent is fulfilling its mission. Each criterion must be measurable, time-bounded, and tied to the Product Leader's Success Intent.

- NOT_IN_SOURCE

### 38. Quality Dimensions

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The axes along which this agent's output quality is assessed: accuracy, completeness, timeliness, consistency, traceability. Not all apply to every agent.

| Dimension | Applies | Priority | Rationale |
| --- | --- | --- | --- |
| accuracy | Yes | Critical | The agent "maps relevant CPT/PLA codes using historical claims data where available, and falls back to the client product catalog when needed" and "supports manual validation/correction/input from the business team to ensure accuracy." Incorrect payer names, archetype, state, or CPT/PLA codes would undermine the persistent payer table used for policy research and PA workflows. |
| completeness | Yes | Monitored | Each payer entry includes "standardized payer name, archetype(commercial/Medicare/Medicaid/IPA), state, associated CPT/PLA codes, and confidence level." Quality depends on populating these fields and pre-populating the persistent payer table with payer names and associated genomic CPT/PLA codes, but the source does not state that missing non-essential entries halt the agent. |
| consistency | Yes | Critical | The agent "performs normalisation and deduplication to maintain consistency and updates existing payer records instead of creating duplicates." Consistent standardized payer names and record handling are foundational to the persistent payer table and avoiding duplicate payer records. |
| traceability | Yes | Monitored | The agent uses "historical claims data where available" and falls back to "the client product catalog when needed," and includes a "confidence level" for each payer entry. These elements support tracing how payer–code mappings were derived, but the source does not indicate that traceability failures halt execution. |
| timeliness | Yes | Monitored | The Setup Agent is a "one-time initialisation component used during client onboarding" and "typically executed once during onboarding but can be refreshed as new payers or CPT codes are introduced." Timeliness matters for onboarding readiness and refreshes, but the source does not describe a hard timing dependency or halt condition. |

### 39. Metrics / Thresholds

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** Specific numeric thresholds for each quality dimension. The quantitative line between acceptable and unacceptable performance. PM sets the bar; QE enforces it.

| Metric | Computation | Target | Alert Threshold | Halt Threshold |
| --- | --- | --- | --- | --- |
| First-pass validation rate | passed_first_try / total over 30-day window | >= 95% | < 90% over 7d | < 80% over 24h |
| Data integrity errors | integrity_errors over 7-day window | 0 | > 0 in 7d | > 0 in 24h (immediate investigation) |


## Output Quality

### 40. Failure Modes

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Known ways this agent can fail, categorised by severity and likelihood. Includes both partial failures (degraded output) and complete failures (agent must stop). Informs recovery design, test strategy, and operational runbooks.

| Failure Mode | Trigger | Agent Behavior | Safety-Critical |
| --- | --- | --- | --- |
| Missing payer context in persistent payer table | Setup Agent is not executed during client onboarding or is interrupted before it can "pre-populate a persistent payer table with payer names and their associated genomic CPT/PLA codes" | Major \| The foundational payer context is incomplete, reducing availability of commonly used payer–code combinations for policy research and PA workflows; rerun setup or refresh onboarding data | No |
| Incorrect payer-to-CPT/PLA mapping | Historical claims data is inaccurate/incomplete or the fallback to the client product catalog returns the wrong CPT/PLA codes for a payer | Major \| The agent maps the wrong "associated CPT/PLA codes" to a payer, degrading output quality and requiring manual validation/correction/input from the business team | No |
| Missing payer name standardization | The agent fails to "standardize payer name" during normalization | Minor \| Output is inconsistent with the payer table conventions and may create lookup friction, but records can be corrected through normalization and deduplication | No |
| Duplicate payer records created | The agent fails to "update existing payer records instead of creating duplicates" during refresh or onboarding | Major \| Duplicate payer entries are introduced into the persistent payer table, causing inconsistent payer context and requiring cleanup/reconciliation | No |
| Normalization and deduplication failure | The agent does not perform "normalisation and deduplication to maintain consistency" | Major \| The payer table becomes inconsistent, with overlapping or repeated payer entries that degrade downstream policy research and PA workflows | No |
| Incorrect payer archetype, state, or confidence level | The agent mis-populates the standardized payer entry fields "archetype(commercial/Medicare/Medicaid/IPA), state, associated CPT/PLA codes, and confidence level" | Major \| The payer record is structurally present but semantically wrong, reducing trust in the setup output and requiring manual validation/correction/input | No |
| Manual validation/correction not incorporated | Business team validation, correction, or input is provided but the agent does not apply it | Major \| The agent preserves inaccurate payer context instead of incorporating human corrections, so the persistent payer table remains unreliable until manually fixed | No |
| No source available for payer-code mapping | Neither historical claims data nor the client product catalog provides relevant CPT/PLA codes for a payer | Major \| The agent cannot complete the payer-code mapping for that payer and should stop short of fabricating codes; leave the entry unresolved for manual follow-up | No |
| Setup refresh overwrites valid existing payer records incorrectly | The agent is refreshed "as new payers or CPT codes are introduced" but updates existing payer records with incorrect values | Major \| Existing payer context is corrupted during refresh, affecting the persistent payer table and requiring rollback or manual repair | No |
| Persistent payer table corruption | A failure during pre-population or update leaves the persistent payer table in an unusable state | Catastrophic \| The foundational payer context for Policy Studio is compromised; stop the agent and quarantine the affected table for operator intervention | No |

### 41. Output Criteria

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The minimum quality bar an output must clear before it is delivered to the user or a downstream agent. Outputs below this bar are quarantined. Also covers partial failure modes where the agent can recover but the output is degraded.

- Deliver only payer entries that have been standardized and deduplicated, with the required fields present: “standardized payer name, archetype(commercial/Medicare/Medicaid/IPA), state, associated CPT/PLA codes, and confidence level.”
- Quarantine any output that cannot be normalized or deduplicated consistently, since the agent “performs normalisation and deduplication to maintain consistency and updates existing payer records instead of creating duplicates.”
- If historical claims data is unavailable or insufficient, the agent may fall back to “the client product catalog”; outputs based on this fallback should still include the same payer entry fields and confidence level.
- If the business team provides “manual validation/correction/input,” the agent should incorporate it before delivery; unvalidated entries should not be treated as final.
- Do not deliver duplicate payer records; update existing payer records instead of creating new ones.
- If a payer name, archetype, state, associated CPT/PLA codes, or confidence level is missing, the output is below bar and should be quarantined for manual handling.

### 42. Confidence Signaling

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** How the agent communicates its certainty about each output. Downstream systems use this signal to decide whether to auto-accept or route to human review.

- **Confidence format:** Per payer entry, emit a **confidence level** alongside the standardized payer name, archetype, state, and associated CPT/PLA codes. The source explicitly says: “**Each payer entry includes standardized payer name, archetype(commercial/Medicare/Medicaid/IPA), state, associated CPT/PLA codes, and confidence level.**”
- **Calibration expectation:** Confidence should reflect how the payer–code mapping was derived:
  - **Higher confidence** when mapped from **historical claims data where available**.
  - **Lower confidence** when the agent **falls back to the client product catalog**.
  - Confidence should also be adjusted downward when the entry required **manual validation/correction/input from the business team**.
- **Downstream action by confidence range:** **NOT_IN_SOURCE**

### 43. Quality Requirements

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** Minimum acceptable quality for each output type, expressed as pass/fail criteria used in testing and continuous monitoring. PM defines the bar; QE validates against it.

- **Payer entry completeness:** Each output payer entry must include the standardized payer name, archetype, state, associated CPT/PLA codes, and confidence level. Test: verify every emitted payer record contains all five fields. Frequency: on every run and in production monitoring.
- **Payer-name normalization:** Output must use a standardized payer name and perform normalization to maintain consistency. Test: compare output payer names against the normalized payer naming convention used in the persistent payer table; fail if unstandardized variants are emitted. Frequency: on every run and sampled continuously in production.
- **Deduplication / record update behavior:** The agent must update existing payer records instead of creating duplicates. Test: run with repeated or overlapping payer inputs and confirm the persistent payer table contains one updated record per payer, not duplicate rows. Frequency: on every onboarding run and during periodic production audits.
- **Code mapping quality:** The output must map relevant CPT/PLA codes using historical claims data where available, and fall back to the client product catalog when needed. Test: for each payer, validate that code sources follow the stated priority and that mapped codes are present when source data exists. Frequency: on every run and in production sampling.
- **Manual validation support:** The output must support manual validation/correction/input from the business team to ensure accuracy. Test: confirm records can be reviewed and corrected before final persistence, and that corrected values are reflected in the output table. Frequency: on every onboarding run.
- **Confidence field present:** Each payer entry must include a confidence level. Test: verify confidence is populated for every payer entry. Frequency: on every run and in production monitoring.
- **Refresh behavior:** When new payers or CPT codes are introduced, the setup can be refreshed and should update the persistent payer table accordingly. Test: re-run with new payer/code inputs and confirm new entries are added and existing records are updated, not duplicated. Frequency: whenever onboarding is refreshed or new payers/CPT codes are introduced.

### 44. Handoff Integrity

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Guarantees at the boundary between this agent and the next system. Defines delivery semantics and error handling at every handoff point.

| Check | Implementation |
| --- | --- |
| Delivery guarantee | NOT_IN_SOURCE |
| Acknowledgement protocol | NOT_IN_SOURCE |
| Downstream unavailable behavior | NOT_IN_SOURCE |
