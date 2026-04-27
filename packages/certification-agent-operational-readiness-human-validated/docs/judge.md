# Judge — Quality and Acceptance

> Agent: **Certification Agent - Operational Readiness. Human Validated** (id: 63e30e31-5018-458b-a2f5-3f31b7d7903b)
> Generated from the `judge` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Evaluation

### 37. Success Criteria

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Measurable outcomes that confirm the agent is fulfilling its mission. Each criterion must be measurable, time-bounded, and tied to the Product Leader's Success Intent.

- **Certification decision coverage:** 100% of policies reaching Certification receive one of the three documented statuses — **“Certified,” “Conditionally Certified,” or “Rejected”** — within the same certification run; if a policy cannot be assigned a status, it is not ready for release and must be routed for human review or rework.
- **Critical-rule enforcement:** 100% of policies marked **“Certified”** must satisfy all **Critical (mandatory)** rules: **governance, medical necessity, PA workflow, CPT mapping, traceability**; if any critical item is missing or inconsistent, the policy must not be certified and must be **Rejected**.
- **High-confidence readiness:** 100% of policies marked **“Certified”** must have **“complete and accurate with high confidence”** per the decision definition; if confidence is not high, the policy must be **Conditionally Certified** and sent to **Human Review**.
- **Flagging of gaps:** 100% of policies with missing, low-confidence, or inconsistent sections must have those issues explicitly **flagged** in the certification output; if gaps are not flagged, the output fails the requirement to provide a **“list of failed or flagged checks”** and **“section-wise confidence levels.”**
- **Traceability completeness:** 100% of input sources used in certification must be **traceable**; if any source is missing or untraceable, the policy must be **Rejected** and routed to the **Research Agent** for **“missing/incorrect sources or research gaps.”**
- **Operational readiness completeness:** 100% of certified policies must include the operational readiness elements named in the source: **documentation checklist, network/OON rules (PLA), and appeal paths**; if any are absent, the policy must not be released and must be **Conditionally Certified** or **Rejected** depending on severity.
- **Routing correctness for rejected items:** 100% of **Rejected** policies must be routed to the correct agent based on the documented cause: **Payer Intelligence Agent** for payer classification/attributes issues, **Research Agent** for missing/incorrect sources or research gaps, and **Assembler + Validator** for schema/content issues; if routing is incorrect, the certification outcome is not actionable.
- **Human-review logging:** 100% of **Conditionally Certified** cases that go to human review must have the reviewer’s decision logged — **“Approve”** or **“Request fixes”** — because **“All decisions are logged for traceability”**; if the decision is not logged, traceability fails.
- **Release gating:** 0 policies may be sent to the **Production Agent** unless the certification status is **“Certified”**; if a non-certified policy is released, the final business quality gate has failed.
- **Summary output completeness:** 100% of certification outputs must include the required summary fields: **certification status, list of failed or flagged checks, section-wise confidence levels, identified research gaps with recommended actions, and the final routing decision**; if any element is missing, the policy is not fully certified for operational use.

### 38. Quality Dimensions

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The axes along which this agent's output quality is assessed: accuracy, completeness, timeliness, consistency, traceability. Not all apply to every agent.

| Dimension | Applies | Priority | Rationale |
| --- | --- | --- | --- |
| accuracy | Yes | Critical | The agent validates that policies are "complete and accurate with high confidence" and must avoid "fabricated or inaccurate content"; incorrect business/clinical/compliance content would block release. |
| completeness | Yes | Critical | The agent is the "final business quality gate" ensuring each policy is "complete" and checks that "Federal/state/payer sources present," "defined PA processes, timelines, and CPT mapping," and an "operational readiness" checklist are all in place. |
| timeliness | Yes | Monitored | The source mentions "timelines" and "TAT" as operational items, but does not indicate that degraded timeliness halts the agent; it is part of the certification content rather than an execution SLA. |
| consistency | Yes | Critical | The certification rules explicitly call out "Consistency: Alignment across CPT, coverage, PA, governance, billing" and list "Critical (mandatory)" items including governance, PA workflow, CPT mapping, and traceability; inconsistencies lead to "Rejected" status and rework. |
| traceability | Yes | Critical | "All input sources are traceable" and "All decisions are logged for traceability"; traceability is explicitly listed under "Critical (mandatory)." |

### 39. Metrics / Thresholds

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** Specific numeric thresholds for each quality dimension. The quantitative line between acceptable and unacceptable performance. PM sets the bar; QE enforces it.

| Metric | Computation | Target | Alert Threshold | Halt Threshold |
| --- | --- | --- | --- | --- |
| Rework rate | reworked / certified over 30-day window | < 3% | > 5% over 7d | > 10% over 24h |
| HITL bypass rate | bypassed / total requiring HITL | 0% | > 0% (immediate) | > 0% (immediate halt) |
| Compliance pass rate | passed / validated over 7-day window | 100% | < 100% | < 100% (immediate investigation) |


## Output Quality

### 40. Failure Modes

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Known ways this agent can fail, categorised by severity and likelihood. Includes both partial failures (degraded output) and complete failures (agent must stop). Informs recovery design, test strategy, and operational runbooks.

| Failure Mode | Trigger | Agent Behavior | Safety-Critical |
| --- | --- | --- | --- |
| Missing critical mandatory certification rule | Governance, medical necessity, PA workflow, CPT mapping, or traceability is absent or incomplete | Rejected; route to the relevant agent for rework (Payer Intelligence Agent, Research Agent, or Assembler + Validator as applicable) | Yes |
| Inaccurate or fabricated source content | Input sources are not traceable or contain fabricated/inaccurate content | Rejected; stop certification and send for rework | Yes |
| Missing federal/state/payer sources | Business validation cannot confirm federal/state/payer sources are present | Rejected; route missing/incorrect sources or research gaps to Research Agent | Yes |
| Unclear or non-actionable medical necessity | Medical necessity is not actionable | Rejected; send for rework | Yes |
| PA process, timelines, or CPT mapping undefined | Defined PA processes, timelines, or CPT mapping are missing | Rejected; route to the relevant agent for correction | Yes |
| Critical sections lack verified/high confidence | Confidence & risk checks find critical sections are not verified or high confidence | Conditionally Certified or Rejected depending on severity; flag gaps and route to human review or rework | No |
| High-impact alignment gaps | EPSDT/legal basis, pathways, or UM alignment is inconsistent or incomplete | Conditionally Certified; flag gaps for human review and request fixes if needed | No |
| Operational readiness details missing | Documentation checklist, network/OON rules (PLA), appeal paths, submission details, TAT, documentation, or denial handling are not defined | Conditionally Certified or Rejected depending on whether the gap is minor or critical; flag for human review or rework | No |
| Consistency failure across policy elements | Misalignment across CPT, coverage, PA, governance, or billing | Rejected; route to the relevant agent for rework | Yes |
| Human review decision not captured | Conditionally Certified review occurs but approve/request-fixes decision is not logged | Hold release until decision is logged; preserve traceability | No |

### 41. Output Criteria

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The minimum quality bar an output must clear before it is delivered to the user or a downstream agent. Outputs below this bar are quarantined. Also covers partial failure modes where the agent can recover but the output is degraded.

- Output must be a **clear summary** that includes, at minimum, the **certification status**, a **list of failed or flagged checks**, **section-wise confidence levels**, **identified research gaps with recommended actions**, and the **final routing decision** indicating whether the policy is **ready for release, requires human review, or needs rework**.
- Deliver only outputs that support the Certification Agent’s role as the **“final business quality gate”** for policies that are “**complete, reliable, and ready for prior authorization (PA) use before release**.”
- Quarantine any output that does **not** clearly state one of the defined statuses: **“Certified,” “Conditionally Certified,” or “Rejected.”**
- Quarantine any output that omits the required downstream action:
  - **Certified** → “**Release to Production Agent**”
  - **Conditionally Certified** → “**Human Review (approve or request fixes)**”
  - **Rejected** → “**Rework ( sent to correct agent)**”
- Quarantine any output that fails to preserve **source integrity** expectations, including traceability or that contains **fabricated or inaccurate content**; the source explicitly requires: “**All input sources are traceable; no fabricated or inaccurate content**.”
- If the output indicates **Conditionally Certified**, it must also include the **flagged gaps and low-confidence sections** so a reviewer can “**Approve**” or “**Request fixes**”; otherwise quarantine as degraded and route to human handling.
- If the output indicates **Rejected**, it must include the appropriate **rework routing**:
  - **Payer classification / attributes issues** → **Payer Intelligence Agent**
  - **Missing/incorrect sources or research gaps** → **Research Agent**
  - **Schema/content issues** → **Assembler + Validator**
- Do not deliver outputs that fail to surface the checks the agent is responsible for: **governance, medical necessity, PA workflow, CPT mapping, traceability**, plus the high-impact and operational checks named in the source.
- If the output cannot support a confident certification decision, it should be treated as **less confidence** and routed to **Human Review** rather than presented as fully certified.

### 42. Confidence Signaling

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** How the agent communicates its certainty about each output. Downstream systems use this signal to decide whether to auto-accept or route to human review.

- Confidence signaling is tied to the agent’s certification status and section-wise confidence levels: the output must include “section-wise confidence levels” and “the final routing decision indicating whether the policy is ready for release, requires human review, or needs rework.”
- The source defines three confidence-linked outcome bands, but does **not** provide numeric scores or calibration thresholds:
  - **Certified** = “Complete and accurate with high confidence” → **Release to Production Agent**
  - **Conditionally Certified** = “Minor gaps / less confidence” → **Human Review (approve or request fixes)**
  - **Rejected** = “Critical gaps / inconsistencies” → **Rework (sent to correct agent)**
- Confidence should be communicated at least at the section level, because the output explicitly includes “section-wise confidence levels” and reviewers see “flagged gaps and low-confidence sections.”
- Calibration expectation from the source: “Critical sections have verified/high confidence; gaps flagged.” This means confidence should be conservative for critical mandatory areas, especially:
  - Governance
  - Medical necessity
  - PA workflow
  - CPT mapping
  - Traceability
- Downstream action mapping, as stated in the document:
  - **High confidence / complete and accurate** → release to Production Agent
  - **Less confidence / minor gaps** → human review
  - **Critical gaps / inconsistencies** → rework routed to the correct agent
- Rework routing for rejected outputs is explicitly defined:
  - “Payer classification / attributes issues” → **Payer Intelligence Agent**
  - “Missing/incorrect sources or research gaps” → **Research Agent**
  - “Schema/content issues” → **Assembler + Validator**
- The agent must also surface “failed or flagged checks” and “identified research gaps with recommended actions,” so confidence signaling should be paired with explicit gap flags rather than a standalone score.

### 43. Quality Requirements

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** Minimum acceptable quality for each output type, expressed as pass/fail criteria used in testing and continuous monitoring. PM defines the bar; QE validates against it.

- **Certification status must be one of:** `Certified`, `Conditionally Certified`, or `Rejected`; **pass/fail test:** verify the output maps cleanly to the decision/workflow states defined in the source; **production frequency:** every certification run. Source: “**Certified** … → Release to Production Agent”, “**Conditionally Certified** … → Human Review”, “**Rejected** … → Rework”.
- **Certified output quality bar:** only use `Certified` when the policy is “**Complete and accurate with high confidence**”; **test:** confirm the summary indicates completeness, accuracy, and high confidence, and that no critical gaps/inconsistencies remain; **production frequency:** every certification run.
- **Conditionally Certified output quality bar:** use only for “**Minor gaps / less confidence**”; **test:** confirm the output includes flagged gaps and low-confidence sections and routes to human review; **production frequency:** every certification run.
- **Rejected output quality bar:** use only for “**Critical gaps / inconsistencies**”; **test:** confirm the output identifies the critical issue(s) and routes to rework; **production frequency:** every certification run.
- **Failed or flagged checks must be listed clearly;** **test:** verify the output includes a list of failed or flagged checks, not just a status label; **production frequency:** every certification run. Source: “**a list of failed or flagged checks**”.
- **Section-wise confidence levels must be included;** **test:** verify each relevant section has a confidence level and that “**Critical sections have verified/high confidence; gaps flagged**”; **production frequency:** every certification run.
- **Identified research gaps must be included with recommended actions;** **test:** verify the output names the gap and provides the next action; **production frequency:** every certification run. Source: “**identified research gaps with recommended actions**”.
- **Final routing decision must be explicit;** **test:** verify the output states whether the policy is “**ready for release, requires human review, or needs rework**”; **production frequency:** every certification run.
- **Source integrity must be preserved in the output;** **test:** verify all cited inputs are traceable and that the output contains “**no fabricated or inaccurate content**”; **production frequency:** every certification run.
- **Critical business readiness content must be present when applicable:** governance, medical necessity, PA workflow, CPT mapping, and traceability; **test:** fail if any critical item is missing or inconsistent; **production frequency:** every certification run.
- **Operational readiness content must be present when applicable:** documentation checklist, network/OON rules (PLA), appeal paths, submission details, TAT, documentation, and denial handling; **test:** fail if these operational elements are absent when needed for the policy; **production frequency:** every certification run.
- **Consistency across CPT, coverage, PA, governance, and billing must be checked;** **test:** fail if the output shows misalignment across these areas; **production frequency:** every certification run.
- **Rejected routing must be specific to the issue type;** **test:** if the issue is payer classification/attributes, route to “**Payer Intelligence Agent**”; if missing/incorrect sources or research gaps, route to “**Research Agent**”; if schema/content issues, route to “**Assembler + Validator**”; **production frequency:** every certification run.
- **Human review decisions must be logged for traceability;** **test:** verify the output records the decision path for approve/request fixes; **production frequency:** every certification run.

### 44. Handoff Integrity

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Guarantees at the boundary between this agent and the next system. Defines delivery semantics and error handling at every handoff point.

| Check | Implementation |
| --- | --- |
| Delivery guarantee | The source defines routing outcomes, not transport semantics. On successful certification, the agent routes "→ Release to Production Agent"; on conditional certification, it routes "→ Human Review (approve or request fixes)"; on rejection, it routes "→ Rework ( sent to correct agent)". No at-least-once or exactly-once guarantee is stated. |
| Acknowledgement protocol | All human review decisions are logged for traceability. The source says "All decisions are logged for traceability" and that the reviewer can "Approve → Release" or "Request fixes → to relevant agent." No explicit downstream acknowledgement protocol is specified. |
| Downstream unavailable behavior | NOT_IN_SOURCE |
