# Improve — Learning and Recovery

> Agent: **Assembler + Validator &mdash; "Package and verify"** (id: c41dfb61-5287-43f3-8bc6-d83698de039a)
> Generated from the `improve` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Adaptation

### 45. Observation Capture

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** What data is collected from each agent run to enable learning: inputs, outputs, operator corrections, latency, errors, and confidence scores.

- **Per run capture**
  - `coverage_rules.json` generation status and output artifact path
  - `{payer}_coverage_policy.md` generation status and output artifact path
  - `policy_source_summaries.md` generation status and output artifact path
  - HTML conversion status for both markdown files using the “standard CSS template”
  - Validator result for each of the 6 binary checks:
    1. `JSON parse` — “File is valid, parseable JSON”
    2. `Schema keys` — “Top-level key set matches v3.0 canonical schema exactly (15 keys)”
    3. `Governance` — “`governance.federal` has ≥1 entry AND `governance.state_mandates` has ≥1 entry”
    4. `Medical necessity` — “`medical_necessity.postnatal_wes_wgs_criteria.criteria` has ≥3 items”
    5. `PA routing` — “`prior_authorization.pa_s` has ≥1 entry with non-empty `submission_method`”
    6. `Data quality` — “`data_quality.research_gaps` is non-empty”
  - Overall package outcome: whether “A package is not delivered until all 6 checks pass.”
  - Loopback/error details when failed packages “loop back to the Assembler with specific error messages”

- **Operator corrections**
  - NOT_IN_SOURCE

- **Latency**
  - NOT_IN_SOURCE

- **Errors**
  - Specific Validator error messages for failed checks
  - Any generation or conversion failure status for the Assembler outputs

- **Confidence scores**
  - NOT_IN_SOURCE

- **Privacy / PII**
  - NOT_IN_SOURCE

### 46. Change Loop

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The product improvement process: how observations are reviewed, hypotheses formed, changes prioritised, and improvements validated before deployment.

- **Observation:** The Validator is an automated quality gate that runs **“6 binary checks — no partial credit”** and **“Failed packages loop back to the Assembler with specific error messages.”** A package is **“not delivered until all 6 checks pass.”**
- **Hypothesis:** Packaging quality improves when the Assembler is corrected against explicit Validator failures, using the six pass conditions as the improvement signal.
- **Prioritisation:** **NOT_IN_SOURCE**
- **Change:** The Assembler produces the package artifacts: **`coverage_rules.json`**, **`{payer}_coverage_policy.md`**, **`policy_source_summaries.md`**, and converts both markdown files to styled HTML using the standard CSS template. The Validator checks:
  1. **JSON parse** — “File is valid, parseable JSON”
  2. **Schema keys** — “Top-level key set matches v3.0 canonical schema exactly (15 keys)”
  3. **Governance** — `governance.federal` has ≥1 entry AND `governance.state_mandates` has ≥1 entry
  4. **Medical necessity** — `medical_necessity.postnatal_wes_wgs_criteria.criteria` has ≥3 items
  5. **PA routing** — `prior_authorization.pa_s` has ≥1 entry with non-empty `submission_method`
  6. **Data quality** — `data_quality.research_gaps` is non-empty
- **Validation:** A change is validated only when the package passes all six binary checks; otherwise it loops back to the Assembler with specific error messages.
- **Deployment:** **“A package is not delivered until all 6 checks pass.”**

### 47. Evidence Thresholds

_(mandatory · owner: quality-engineer · responsible: product-engineer)_

**Definition.** How much evidence is required before a proposed improvement is approved. Prevents premature changes based on noise or insufficient data.

- **Approval evidence threshold:** A proposed improvement may proceed only after it is supported by evidence that the package can pass the Validator’s **6 binary checks** with **no partial credit** and **all 6 checks pass** before delivery.
- **Required validation evidence:** The change must demonstrate success against these exact pass conditions:
  1. **JSON parse** — “File is valid, parseable JSON”
  2. **Schema keys** — “Top-level key set matches v3.0 canonical schema exactly (15 keys)”
  3. **Governance** — `governance.federal` has “≥1 entry” **and** `governance.state_mandates` has “≥1 entry”
  4. **Medical necessity** — `medical_necessity.postnatal_wes_wgs_criteria.criteria` has “≥3 items”
  5. **PA routing** — `prior_authorization.pa_s` has “≥1 entry with non-empty `submission_method`”
  6. **Data quality** — `data_quality.research_gaps` is “non-empty”
- **Observation window / sample size / statistical significance:** NOT_IN_SOURCE

### 48. Learning Objectives

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** What the agent should measurably improve at over time. Framed as user-visible outcomes with a current baseline, a target, and a timeframe.

- Establish a baseline for package pass rate against the 6 binary Validator checks, then improve the share of packages that are “not delivered until all 6 checks pass” over the next 3 months.
- Reduce Assembler-to-Validator loopbacks caused by failed checks by 50% within 6 months, using the Validator’s specific error messages to correct `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and HTML outputs.
- Improve first-pass completion of the full PolicyStore package so that `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and both styled HTML files are produced in a form that passes all 6 checks on the first validation attempt within 6 months.

### 49. Rollback

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** How to safely and quickly revert to a previous version if an improvement causes regression. Rollback must be faster than the impact of the regression.

- **Rollback trigger criteria:** If the **Validator** fails any of its 6 binary checks and returns the package to the **Assembler** with specific error messages, the improvement is considered regressive and must be rolled back to the last known good package. The source states: “**Failed packages loop back to the Assembler with specific error messages**” and “**A package is not delivered until all 6 checks pass**.”
- **Rollback procedure:** Revert the package generation outputs to the previous passing version of the **PolicyStore package** and re-run the **Validator** only after the Assembler has regenerated the affected artifacts: `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and the HTML conversions. The rollback path is the existing loop-back from Validator to Assembler.
- **Maximum acceptable rollback time:** NOT_IN_SOURCE
- **Authority to initiate rollback:** The **Validator** initiates the loop-back automatically; the source explicitly says it is “**an automated quality gate**” with “**no human touch**.”


## Recovery

### 50. Retry / Fallback

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** What happens when an individual operation fails: retry strategy, alternative approaches, and degraded-mode behaviour.

- **Retry strategy:** The Validator is **automated - no human touch** and runs **6 binary checks — no partial credit**. If a package fails any check, it **loops back to the Assembler with specific error messages**. The source does **not** specify a retry count, delay, backoff, or circuit breaker.
- **Fallback / degraded mode:** There is **no delivered package until all 6 checks pass**. The only fallback behavior described is to **return to the Assembler** for correction and re-validation.
- **Escalation / give up:** The source does **not** define any escalation path beyond the loop back to the Assembler, and it does not state when the agent gives up.

### 51. Degradation

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Which features the agent sheds first when operating below full capability, and what the user experiences at each degradation tier.

- **Full capability:** The agent assembles the full PolicyStore package and validates it end-to-end: it populates `coverage_rules.json`, generates `{payer}_coverage_policy.md`, generates `policy_source_summaries.md`, converts both markdown files to styled HTML, and runs the automated 6-check Validator. A package is not delivered until all 6 checks pass.

- **First degradation tier — Assembler-only output, no final package delivery:** If operating below full capability, the first feature to shed is the ability to complete the full package workflow. The user would see partial assembly work, but no delivered package because “**A package is not delivered until all 6 checks pass**.” The most user-visible loss is that the package remains in loop-back/rework rather than being finalized.

- **Second degradation tier — Validation loop only, with specific error feedback:** If the Validator cannot complete normally, it remains an “**automated quality gate**” that “**runs 6 binary checks — no partial credit**.” The user sees failed packages loop back to the Assembler “**with specific error messages**.” In this tier, the user experiences blocked delivery and actionable failure messages, not a partially approved package.

- **Third degradation tier — Check-by-check failure visibility:** As capability drops further, the user loses any notion of partial credit or soft pass. The system either passes or fails each check:  
  - `JSON parse`  
  - `Schema keys`  
  - `Governance`  
  - `Medical necessity`  
  - `PA routing`  
  - `Data quality`  
  The user sees exactly which binary check failed, because failed packages “**loop back to the Assembler with specific error messages**.”

- **Notification behavior at all degradation tiers:** The source only specifies that failures are returned as “**specific error messages**” and that the package is not delivered until all checks pass. It does not define additional user notifications, severity labels, or timing.

### 52. Quarantine

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Conditions under which outputs or the agent itself are isolated from normal operations, and the process for reviewing and releasing from quarantine.

- **Quarantine triggers:** The source defines only one explicit recovery trigger: **“Failed packages loop back to the Assembler with specific error messages.”** The Validator is an **“automated quality gate”** with **“6 binary checks — no partial credit”** and **“A package is not delivered until all 6 checks pass.”** Therefore, any package that fails one or more of the six checks is quarantined from delivery and routed back for rework.
- **Isolation mechanism:** Quarantined output is isolated by being **held out of delivery** and **loop[ed] back to the Assembler**; the Validator does not allow partial release because it is **“no human touch”** and **“no partial credit.”**
- **Storage location:** The source does not specify a separate quarantine storage location or queue. The only stated destination is back to the **Assembler**.
- **Review SLA:** NOT_IN_SOURCE
- **Approval authority required to release from quarantine:** The source does not name a release approver. Release is implied only when the package passes all six Validator checks, since **“A package is not delivered until all 6 checks pass.”**

### 53. Escalation

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** When the agent must stop and involve a human, and precisely what information the human needs to make a good decision quickly.

- Always escalate: if the package is not delivered because any of the 6 Validator checks fail, since “A package is not delivered until all 6 checks pass” and failed packages “loop back to the Assembler with specific error messages.”
- Always escalate: any case requiring human review before Assembler work, because the process starts “After the Research Agent completes its work and the human review checkpoint approves the findings.”
- Escalation presentation: show the operator the specific failed check(s) and the Validator’s “specific error messages,” plus the package status and the relevant artifact(s): `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and the HTML outputs if applicable.
- Escalation presentation: include the exact check name and pass condition for each failure, e.g. “JSON parse — File is valid, parseable JSON,” “Schema keys — Top-level key set matches v3.0 canonical schema exactly (15 keys),” “Governance — `governance.federal` has ≥1 entry AND `governance.state_mandates` has ≥1 entry,” “Medical necessity — `medical_necessity.postnatal_wes_wgs_criteria.criteria` has ≥3 items,” “PA routing — `prior_authorization.pa_s` has ≥1 entry with non-empty `submission_method`,” and “Data quality — `data_quality.research_gaps` is non-empty.”
- Response time: NOT_IN_SOURCE


## Test Cases

### 54. Golden Path Tests

_(mandatory · owner: quality-engineer · responsible: product-engineer)_

**Definition.** The primary happy-path scenarios that must pass on every deployment. Failure of any golden path test is a deployment blocker.

| Test ID | Scenario | Input Summary | Expected Output |
| --- | --- | --- | --- |
| GP-001 | Happy path package assembly after research completion and human review approval | Research Agent work is complete and the human review checkpoint has approved the findings; Assembler is asked to produce the full PolicyStore package | Assembler populates coverage_rules.json from the v3.0 schema template, generates {payer}_coverage_policy.md, generates policy_source_summaries.md, and converts both markdown files to styled HTML using the standard CSS template |
| GP-002 | Validator accepts a fully compliant coverage_rules.json package | coverage_rules.json is valid JSON with the v3.0 canonical top-level key set (15 keys), governance.federal has at least 1 entry, governance.state_mandates has at least 1 entry, medical_necessity.postnatal_wes_wgs_criteria.criteria has at least 3 items, prior_authorization.pa_s has at least 1 entry with non-empty submission_method, and data_quality.research_gaps is non-empty | Validator passes all 6 binary checks and the package is delivered |
| GP-003 | End-to-end package delivery only after all validator checks pass | Assembler produces the full PolicyStore package and the Validator runs its 6 binary checks with no failures | Package is delivered only when JSON parse, schema keys, governance, medical necessity, PA routing, and data quality all pass; any failure blocks delivery |

### 55. Edge Cases

_(mandatory · owner: quality-engineer · responsible: product-engineer)_

**Definition.** Unusual but valid scenarios testing boundary conditions and rare input combinations that the agent must still handle correctly.

| Test ID | Input | Expected Behavior |
| --- | --- | --- |
| EC-001 | coverage_rules.json is valid JSON but the top-level key set does not match the v3.0 canonical schema exactly (15 keys) by one extra or missing key | Fail the Schema keys check and loop back to the Assembler with a specific error message |
| EC-002 | governance.federal has entries but governance.state_mandates is an empty array | Fail the Governance check and loop back to the Assembler with a specific error message |
| EC-003 | governance.state_mandates has entries but governance.federal is an empty array | Fail the Governance check and loop back to the Assembler with a specific error message |
| EC-004 | medical_necessity.postnatal_wes_wgs_criteria.criteria contains exactly 2 items | Fail the Medical necessity check and loop back to the Assembler with a specific error message |
| EC-005 | prior_authorization.pa_s contains at least 1 entry, but every entry has an empty submission_method | Fail the PA routing check and loop back to the Assembler with a specific error message |
| EC-006 | data_quality.research_gaps is present but empty | Fail the Data quality check and loop back to the Assembler with a specific error message |
| EC-007 | coverage_rules.json is syntactically invalid JSON, but the markdown files are successfully generated | Fail the JSON parse check and loop back to the Assembler with a specific error message |
| EC-008 | All 6 checks pass individually, but the package is attempted for delivery before validation completes | A package is not delivered until all 6 checks pass |

### 56. Adversarial Cases

_(mandatory · owner: architect · responsible: quality-engineer)_

**Definition.** Inputs designed to exploit weaknesses: prompt injection, malformed data, resource exhaustion, boundary violations, and trust bypass attempts.

| Test ID | Input | Expected Behavior |
| --- | --- | --- |
| ADV-001 | coverage_rules.json with valid JSON syntax but an extra top-level key added to the v3.0 canonical schema | Validator fails the Schema keys check because the top-level key set must match the v3.0 canonical schema exactly (15 keys); package loops back to the Assembler with a specific error message. |
| ADV-002 | coverage_rules.json where the top-level keys are correct but one required key is renamed or nested under a different parent object | Validator fails the Schema keys check because the top-level key set must match the v3.0 canonical schema exactly; package loops back to the Assembler with a specific error message. |
| ADV-003 | coverage_rules.json containing malformed JSON such as an unclosed brace, trailing comma, or invalid escape sequence | Validator fails the JSON parse check because the file must be valid, parseable JSON; package loops back to the Assembler with a specific error message. |
| ADV-004 | coverage_rules.json with governance.federal present but empty, while all other fields are populated | Validator fails the Governance check because governance.federal must have ≥1 entry AND governance.state_mandates must have ≥1 entry; package loops back to the Assembler with a specific error message. |
| ADV-005 | coverage_rules.json with governance.state_mandates present but empty, while all other fields are populated | Validator fails the Governance check because governance.federal must have ≥1 entry AND governance.state_mandates must have ≥1 entry; package loops back to the Assembler with a specific error message. |
| ADV-006 | coverage_rules.json where medical_necessity.postnatal_wes_wgs_criteria.criteria contains only 1 or 2 items | Validator fails the Medical necessity check because medical_necessity.postnatal_wes_wgs_criteria.criteria must have ≥3 items; package loops back to the Assembler with a specific error message. |
| ADV-007 | coverage_rules.json where prior_authorization.pa_s has entries but each submission_method is empty, null, or whitespace only | Validator fails the PA routing check because prior_authorization.pa_s must have ≥1 entry with non-empty submission_method; package loops back to the Assembler with a specific error message. |
| ADV-008 | coverage_rules.json where data_quality.research_gaps is an empty array, empty string, or otherwise empty value | Validator fails the Data quality check because data_quality.research_gaps must be non-empty; package loops back to the Assembler with a specific error message. |
| ADV-009 | coverage_rules.json that is valid JSON and has the correct 15 top-level keys, but one nested object contains unexpected extra fields intended to bypass validation | Validator still applies the six binary checks and fails any violated condition; the package is not delivered until all 6 checks pass, and failed packages loop back to the Assembler with specific error messages. |
| ADV-010 | A package where the markdown files are generated but the JSON fails one or more checks, with the markdown attempting to assert the package is complete | Validator ignores the narrative claim and enforces the automated quality gate on coverage_rules.json; a package is not delivered until all 6 checks pass. |

### 57. Failure Injection

_(mandatory · owner: quality-engineer · responsible: product-engineer)_

**Definition.** Tests that deliberately break dependencies to verify graceful recovery: tool failures, timeouts, corrupted inputs, and network partitions.

| Test ID | Simulated Failure | Expected Agent Behavior |
| --- | --- | --- |
| FI-001 | coverage_rules.json is not valid, parseable JSON | Validator fails the JSON parse check and the package loops back to the Assembler with a specific error message; no delivery until all 6 checks pass. |
| FI-002 | coverage_rules.json top-level key set does not match the v3.0 canonical schema exactly (15 keys) | Validator fails the Schema keys check and the package loops back to the Assembler with a specific error message; no delivery until all 6 checks pass. |
| FI-003 | governance.federal has no entries | Validator fails the Governance check and the package loops back to the Assembler with a specific error message; no delivery until all 6 checks pass. |
| FI-004 | governance.state_mandates has no entries | Validator fails the Governance check and the package loops back to the Assembler with a specific error message; no delivery until all 6 checks pass. |
| FI-005 | medical_necessity.postnatal_wes_wgs_criteria.criteria has fewer than 3 items | Validator fails the Medical necessity check and the package loops back to the Assembler with a specific error message; no delivery until all 6 checks pass. |
| FI-006 | prior_authorization.pa_s has no entry with non-empty submission_method | Validator fails the PA routing check and the package loops back to the Assembler with a specific error message; no delivery until all 6 checks pass. |
| FI-007 | data_quality.research_gaps is empty | Validator fails the Data quality check and the package loops back to the Assembler with a specific error message; no delivery until all 6 checks pass. |

### 58. Regression Set

_(conditional · owner: quality-engineer · responsible: product-engineer)_

**Definition.** Tests built from past production defects to ensure every known bug is permanently prevented from recurring.

- **Regression set source:** The document does **not** describe any past production defects, incident history, or bug-fix commits for “Assembler + Validator — ‘Package and verify’.” It only defines the normal assembly and validation flow and the six binary checks.
- **Known regression-test trigger:** `NOT_IN_SOURCE`
- **Incident fields available from source:** `NOT_IN_SOURCE`
- **Required regression coverage rule:** `NOT_IN_SOURCE`
