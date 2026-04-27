# Judge — Quality and Acceptance

> Agent: **Policy Update Agent** (id: 7dbd115f-3ab1-4844-b4a6-39d05bd7a01c)
> Generated from the `judge` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Evaluation

### 37. Success Criteria

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Measurable outcomes that confirm the agent is fulfilling its mission. Each criterion must be measurable, time-bounded, and tied to the Product Leader's Success Intent.

- Detect new policies or updates to existing policy sources in the background on the defined schedules “(e.g - weekly/dail)” and whenever user needs to track and update payer policies; if not met, the agent is not fulfilling its monitoring mission.
- Correctly classify detected changes as “new policy” or “amendment,” and for updates compare “previous and current versions” to identify “what exactly changed” (e.g., “medical necessity criteria updated, new CPT added, PA process modified”); if not met, change handling is incomplete.
- Map each detected change to the impacted payer(s) in the PolicyStore, including “Medicaid MCOs, IPAs, or FFS programs linked to that policy source”; if not met, impacted payer routing is incorrect.
- For genomic testing-focused changes, identify whether the update affects “Prior Authorization,” “CPT Coverage,” “Eligibility Criteria,” or “Clinical Constraints,” and specify what is affected; if not met, impact analysis is insufficient.
- Generate a change summary for Policy Manager that includes “List of modified policy sources,” “Change type (new / amendment),” “Impacted payer(s),” “What changed (old vs new where applicable),” “Impacted sections,” and “data_confidence and access_method”; if not met, the review package is incomplete.
- On approved updates, create a new policy version and update only the impacted sections in schema_v3.0.json, limited to “governance, medical_necessity, prior_authorization, cpt_codes, coverage_pathways”; if not met, versioning/rebuild behavior is incorrect.
- Ensure every approved update writes a change log containing “Impacted payer,” “What changed,” “Sections updated,” “Source reference,” and “Effective date (if available)”; if not met, traceability requirements are not met.
- Support the decision outcomes described in the source: “Approve” triggers re-research and rebuild, “Override” allows manager edits and source modification, and “Reject” archives the item with “No action”; if not met, the workflow is not functioning as specified.

### 38. Quality Dimensions

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The axes along which this agent's output quality is assessed: accuracy, completeness, timeliness, consistency, traceability. Not all apply to every agent.

| Dimension | Applies | Priority | Rationale |
| --- | --- | --- | --- |
| Accuracy | Yes | Critical | The agent must correctly detect and classify policy changes using file/hash comparison, web crawling, and scheduled tracking, then map the update to the correct impacted payer(s) and impacted sections. Incorrect detection or mapping would cause the wrong policy to be rebuilt or updated. |
| Completeness | Yes | Critical | The change summary for review must include the list of modified policy sources, change type (new/amendment), impacted payer(s), what changed (old vs new where applicable), impacted sections, data_confidence, and access_method. Missing any of these would leave the Policy Manager without the required review context. |
| Timeliness | Yes | Monitored | The agent runs in the background and continuously monitors policy sources/articles, with scheduled execution (e.g., weekly/daily) or when user needs tracking. Fresh policy updates matter, but the document does not state that a delay must halt the agent. |
| Consistency | Yes | Monitored | Every approved update creates a new version of the policy, and the agent must update only relevant sections using the same schema_v3.0.json for impacted payer(s). Consistent handling of updates and versioning is important, but the source does not indicate the agent must halt if consistency degrades. |
| Traceability | Yes | Critical | The document explicitly says the change log includes impacted payer, what changed, sections updated, source reference, and effective date (if available), and states this ensures the policy stays 'traceable.' Without traceability, the update cannot be reviewed or audited properly. |

### 39. Metrics / Thresholds

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** Specific numeric thresholds for each quality dimension. The quantitative line between acceptable and unacceptable performance. PM sets the bar; QE enforces it.

| Metric | Computation | Target | Alert Threshold | Halt Threshold |
| --- | --- | --- | --- | --- |
| Correction rate | corrections / total packages over 30-day window | < 15% | > 20% over 7d | > 30% over 24h |
| Mean assembly time | avg(processingTimeMs) over 7-day window | Within SLA | > 1.5x SLA | > 2x SLA |
| Source attribution accuracy | correct_attributions / total over 30-day window | >= 98% | < 95% | < 90% |


## Output Quality

### 40. Failure Modes

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Known ways this agent can fail, categorised by severity and likelihood. Includes both partial failures (degraded output) and complete failures (agent must stop). Informs recovery design, test strategy, and operational runbooks.

| Failure Mode | Trigger | Agent Behavior | Safety-Critical |
| --- | --- | --- | --- |
| Minor | Change detected but the summary is incomplete or low-confidence, such as missing "data_confidence" or "access_method", or the source content is only partially available (e.g., scanned files, screenshots, excerpts) | Generate a degraded change summary for Policy Manager with the available details and flag the missing fields for review; do not proceed to rebuild until approved | No |
| Major | Incorrect mapping of the update to impacted payer(s) in PolicyStore, or incorrect classification of the change as "new policy" vs "amendment" | Produce an incorrect impacted-payer or change-type summary, which can lead to the wrong policy being re-researched or rebuilt; requires correction before approval | No |
| Major | Failure to correctly detect what changed between previous and current versions (for example, missing updates to "medical necessity criteria", "new CPT added", or "PA process modified") | Generate an incomplete or inaccurate impact analysis and change summary, degrading downstream review and rebuild accuracy | No |
| Major | Policy Manager approves the update but the agent does not re-research only the impacted sections, or updates sections outside the impacted scope | Rebuild the wrong policy scope or update non-impacted sections instead of only the relevant sections such as governance, medical_necessity, prior_authorization, cpt_codes, or coverage_pathways | No |
| Catastrophic | The agent fails to preserve versioning and change log requirements for an approved update | Do not create the required new policy version or the change log entries for impacted payer, what changed, sections updated, source reference, and effective date (if available); stop and require operator intervention | No |
| Catastrophic | The agent cannot identify impacted payer(s) from the policy source/article, or cannot map the update to Medicaid MCOs, IPAs, or FFS programs linked to that policy source | Halt the update workflow because the impacted payer cannot be determined; quarantine the item for manual review | No |
| Major | User selects "Build new policy" or "Update the existing policy" but the corresponding downstream workflow is not triggered | Fail to launch the Payer Intelligence Agent for a new policy build, or fail to launch Research Agent, Assembler+Validator Agents, and human review checkpoint agents for an existing-policy update | No |
| Minor | The agent detects a change but cannot determine the effective date from the source | Include the update without an effective date and mark it as unavailable in the change log for later review | No |

### 41. Output Criteria

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The minimum quality bar an output must clear before it is delivered to the user or a downstream agent. Outputs below this bar are quarantined. Also covers partial failure modes where the agent can recover but the output is degraded.

- Deliver only when the change summary is sufficiently complete for a Policy Manager to act on: it must include the “List of modified policy sources,” “Change type (new / amendment),” “Impacted payer(s),” “What changed (old vs new where applicable),” “Impacted sections (e.g., medical necessity, PA, CPT),” and “data_confidence and access_method.”
- If the agent cannot identify impacted payer(s), modified policy source(s), or impacted sections, quarantine the output and do not deliver it downstream; the source requires the agent to “maps the update to impacted payer(s)” and generate a “clear summary for the Policy Manager.”
- If the change cannot be classified as “new / amendment,” or the old vs new comparison is not available for an update, quarantine or return a degraded summary only if the rest of the required fields are present and the missing element is explicitly marked as unavailable.
- If the update is not clearly tied to genomic testing workflows, do not force an impact; the output should state that no genomic-testing impact was identified rather than inventing one.
- For degraded outputs, the agent may still deliver a partial change summary only when it can preserve traceability: include source reference, impacted payer(s), and the exact sections affected; omit unsupported details rather than guessing.
- Never deliver a summary that omits “data_confidence and access_method,” since these are explicitly required in the change summary for review.
- For versioning outputs, only deliver when the update can be recorded as a new version with a change log containing “Impacted payer,” “What changed,” “Sections updated,” “Source reference,” and “Effective date (if available).”
- If “Effective date” is not available, the output may still be delivered, but it must explicitly note that the effective date is unavailable; do not fabricate one.
- If the output is intended to trigger rebuild actions, it must clearly preserve the user’s choice between “Build new policy” and “Update the existing policy”; otherwise quarantine the output because downstream workflow selection would be ambiguous.
- If the agent has only detected a source change but cannot determine whether it is a “new policy or an amendment,” quarantine the output rather than delivering an ambiguous classification.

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

- **Change detection output**
  - Minimum acceptable quality: must correctly detect “new policies or updates to existing policy sources” using the stated methods (“file/hash comparison, web crawling and scheduled tracking”) and classify the result as **new policy** or **amendment**.
  - Pass/fail test: compare agent output against a labeled source set of policy-source changes; pass only if the detected change type matches the ground truth and the output is not missing the classification.
  - Production frequency: run on the defined schedules “(e.g - weekly/dail)” and “whenever user finds the need to track and updates the policies of the payer.”

- **Impacted payer mapping output**
  - Minimum acceptable quality: must identify the impacted payer(s) in the PolicyStore and only include payers “linked to that policy source” (e.g., Medicaid MCOs, IPAs, or FFS programs).
  - Pass/fail test: for each detected change, verify the mapped payer list against PolicyStore linkage; fail if any impacted payer is omitted or if unrelated payers are added.
  - Production frequency: every time a change is detected.

- **Impact analysis output**
  - Minimum acceptable quality: must state whether the change impacts genomic testing workflows and identify what is affected in the source’s categories: **Prior Authorization**, **CPT Coverage**, **Eligibility Criteria**, and **Clinical Constraints**.
  - Pass/fail test: use a curated set of policy updates with known genomic-testing impacts; pass only if the output correctly identifies impacted categories and the specific change described in the source (e.g., “new requirement,” “restriction applied,” “coverage removed,” “expanded,” “restricted,” “new documentation or specialist requirement”).
  - Production frequency: every time a change is detected.

- **Change summary for review output**
  - Minimum acceptable quality: must generate a “clear summary for the Policy Manager” including all required elements: **List of modified policy sources**, **Change type (new / amendment)**, **Impacted payer(s)**, **What changed (old vs new where applicable)**, **Impacted sections (e.g., medical necessity, PA, CPT)**, and **data_confidence and access_method**.
  - Pass/fail test: checklist validation on each summary; fail if any required element is missing or if the summary does not distinguish old vs new where applicable.
  - Production frequency: every time a change is detected and summarized for review.

- **Versioning and change log output**
  - Minimum acceptable quality: every approved update must create a new version of the policy and a change log containing **Impacted payer**, **What changed**, **Sections updated**, **Source reference**, and **Effective date (if available)**.
  - Pass/fail test: after an approved update, verify that a new policy version exists and the change log contains all required fields; fail if the version is not created or if any required log field is missing.
  - Production frequency: on every approved update.

- **Rebuild/update scope output**
  - Minimum acceptable quality: when rebuilding, the agent must update only the impacted payer(s) and only the relevant sections in `schema_v3.0.json` (“governance,” “medical_necessity,” “prior_authorization,” “cpt_codes,” “coverage_pathways”) rather than rebuilding everything from scratch.
  - Pass/fail test: compare the rebuilt policy diff against the impacted sections identified in the change summary; fail if unrelated sections are modified or if the rebuild is not limited to the impacted payer(s).
  - Production frequency: whenever the Policy Manager approves and selects “Build new policy” or “Update the existing policy.”

- **No-action handling**
  - Minimum acceptable quality: if the Policy Manager selects **Reject**, the item must result in “No action, item is archived.”
  - Pass/fail test: verify rejected items are archived and do not trigger rebuild or downstream workflow.
  - Production frequency: whenever a reject decision is made.

### 44. Handoff Integrity

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Guarantees at the boundary between this agent and the next system. Defines delivery semantics and error handling at every handoff point.

| Check | Implementation |
| --- | --- |
| Delivery guarantee | NOT_IN_SOURCE |
| Acknowledgement protocol | NOT_IN_SOURCE |
| Downstream unavailable behavior | NOT_IN_SOURCE |
