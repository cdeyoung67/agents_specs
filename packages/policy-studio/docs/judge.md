# Judge — Quality and Acceptance

> Agent: **Policy Studio** (id: 5cbc6a5e-a103-4659-9466-a46056293519)
> Generated from the `judge` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Evaluation

### 37. Success Criteria

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Measurable outcomes that confirm the agent is fulfilling its mission. Each criterion must be measurable, time-bounded, and tied to the Product Leader's Success Intent.

- Complete, validated PolicyStore packages produced for payer inputs, with all outputs conforming to the v3.0 PA-first schema: JSON, human-readable markdown policy document, and source summaries.
- Over a 30-day rolling window, 100% of released policies must pass the Assembler + Validator quality checks and the Certification Agent business quality check for “clinical accuracy, source traceability, and PA readiness” before release to production.
- Over a 30-day rolling window, 100% of policies must be stored in the centralized, searchable repository and be retrievable by users and downstream systems; zero generated policies may be lost or stuck for more than 1 hour.
- Over a 30-day rolling window, 100% of payer policies must include the required research outputs for the in-scope sections: governance, medical necessity criteria, PA routing process, CPT coverage, coverage pathways, claims billing rules and denial patterns, and data quality assessment.
- Over a 30-day rolling window, 100% of policy updates must support “faster adaptation to changing payer policies” by completing a full research-to-release cycle without bypassing the human review checkpoints.
- If any criterion is not met, the policy must not be released to production; it remains blocked for correction, re-validation, and re-certification.

### 38. Quality Dimensions

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The axes along which this agent's output quality is assessed: accuracy, completeness, timeliness, consistency, traceability. Not all apply to every agent.

| Dimension | Applies | Priority | Rationale |
| --- | --- | --- | --- |
| accuracy | Yes | Critical | The system explicitly says the Assembler + Validator performs quality checks to ensure "accuracy and completeness," and the Certification Agent validates "clinical accuracy" before release. Incorrect policy content would undermine the goal to "ensure accurate medical necessity criteria in PA requests" and improve first-pass PA approval rates. |
| completeness | Yes | Critical | Policy Studio must produce a "complete, validated PolicyStore package" including "machine-readable JSON, a human-readable markdown policy document, source summaries" and the Research Agent is expected to gather "all required policy sources and information." Missing required sections would break packaging and PA readiness. |
| timeliness | Yes | Monitored | The business objective includes to "Speed up PA preparation and submission workflows" and the problem statement notes current research is "time-consuming" and causes "delays in authorization workflows." However, the source does not state that the agent halts on slow output; it is a performance concern to monitor. |
| consistency | Yes | Critical | The system is designed to "standardize policy maintenance for consistent PA submissions," and the Setup Agent "normalizes and deduplicates to maintain consistency" while updating existing records instead of creating duplicates. Inconsistent payer classification, code mapping, or policy packaging would directly harm downstream PA routing and release quality. |
| traceability | Yes | Critical | Traceability is repeatedly required: CPT/PLA codes are tagged by source "to ensure traceability, accuracy, and completeness," the Payer Intelligence Agent requires source tags and confidence, and the Certification Agent validates "source traceability" before release. The Research Agent also logs which sources were "actual page reads vs. AI overviews." |

### 39. Metrics / Thresholds

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** Specific numeric thresholds for each quality dimension. The quantitative line between acceptable and unacceptable performance. PM sets the bar; QE enforces it.

| Metric | Computation | Target | Alert Threshold | Halt Threshold |
| --- | --- | --- | --- | --- |
| Policy package completion rate | (# completed PolicyStore packages that pass validation and include JSON + markdown policy document + source summaries) / (total policy packages attempted) over 30-day window | >= 95% | < 90% over 7d | < 80% over 24h |
| Validation pass rate | (# packages that pass Assembler + Validator quality checks and are conforming to the v3.0 PA-first schema) / (total packages validated) over 30-day window | >= 95% | < 90% over 7d | < 80% over 24h |
| Certification approval rate | (# completed policies certified by Certification Agent as business-quality checked, clinically accurate, source traceable, and PA ready) / (total completed policies submitted to Certification Agent) over 30-day window | >= 95% | < 90% over 7d | < 80% over 24h |
| Source traceability completeness | (# policy outputs with required source attribution and source summaries for all included policy facts) / (total policy outputs) over 30-day window | >= 95% | < 90% over 7d | < 80% over 24h |
| Human review gate compliance | (# Payer Intelligence Agent runs that pause at Step 5 and wait for explicit user confirmation before downstream work) / (total Payer Intelligence Agent runs) over 30-day window | >= 99% | < 95% over 7d | < 90% over 24h |
| Policy update freshness | (# policy records refreshed when new payers or CPT codes are introduced, or updated payer policies are detected) / (total applicable policy records needing refresh) over 30-day window | >= 95% | < 90% over 7d | < 80% over 24h |


## Output Quality

### 40. Failure Modes

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Known ways this agent can fail, categorised by severity and likelihood. Includes both partial failures (degraded output) and complete failures (agent must stop). Informs recovery design, test strategy, and operational runbooks.

| Failure Mode | Trigger | Agent Behavior | Safety-Critical |
| --- | --- | --- | --- |
| Minor | Payer name not found in the persistent payer table during Step 1 — Payer Name Input, causing the agent to perform a web search and assign a confidence level | Ask the user to review and confirm before continuing; no downstream policy work until user approval | No |
| Minor | CPT/PLA codes cannot be fully sourced from historical claims data or client product catalog in Step 2 — CPT / PLA Code Fetch | Fall back to manual review; tag each code by source (claims, catalog, or manual) to ensure traceability, accuracy, and completeness | No |
| Minor | A source is identified but the access_method is not accessible in Step 4 — Research Strategy: Source Identification | Add the source to the manual retrieval list with a suggested action | No |
| Major | User does not explicitly confirm the complete research plan at the Step 5 — Confirmation Gate | Pause; no downstream work begins until the user explicitly confirms | No |
| Major | User selects Override (Modify Plan) and changes payer classification, CPT/PLA code list, or policy sources | Automatically update all dependent layers and rebuild the plan as needed | No |
| Major | Research Agent cannot determine plan type, parent company, state program, service area, or PA vendor in Step 1 — Plan Identification | Leave the corresponding `plan_profile` incomplete and continue only with available source-backed fields; document gaps in `data_quality` | No |
| Major | Governance research cannot confirm state-specific genomic testing mandates, state Medicaid agency rules, EPSDT applicability, plan-level/corporate policies, or referenced professional guidelines in Step 2 — Governance Research | Populate `governance` with the available source-backed findings, log which sources were actual page reads vs. AI overviews, and record missing items as research gaps | No |
| Major | Medical necessity criteria cannot identify the UM vendor, specific guideline document, qualifying conditions, exclusions, or documentation checklist in Step 3 — Medical Necessity Criteria | Produce a partial `medical_necessity` section with source-backed items only and flag the missing criteria as gaps | No |
| Major | PA workflow details such as portal, phone, fax, forms, two-tier PA, waiver conditions, turnaround times, peer-to-peer review, appeal levels, or timelines cannot be found in Step 4 — PA & Process | Populate `prior_authorization` with the available workflow details and mark unresolved items for follow-up | No |
| Major | Per-code coverage status, PA requirements, setting/age restrictions, or coverage pathway mapping cannot be established in Step 5 — CPT Code Coverage | Return a degraded `cpt_codes` section with source-backed code coverage only and flag unresolved codes for review | No |
| Major | Named pathways cannot be defined by combining governance, medical necessity, eligible codes, PA, and legal basis in Step 6 — Coverage Pathways | Leave `coverage_pathways` incomplete and document the missing linkage as a research gap | No |
| Major | Billing rules, fee schedules, or denial handling scenarios cannot be researched in Step 7 — Billing Extras | Return only the accessible billing extras and denial scenarios; omit inaccessible items and record them as gaps | No |
| Major | Per-section confidence ratings, research gaps sorted by PA impact, or source-read vs. inferred distinctions cannot be assigned in Step 8 — Data Quality Assessment | Populate `data_quality` with the available confidence labels and explicitly mark unresolved items as not_found or inferred where supported | No |
| Catastrophic | The agent cannot produce a complete, validated PolicyStore package conforming to the v3.0 PA-first schema after assembly and validation | Stop release; do not pass incomplete output to Release to Production Agent | Yes |
| Catastrophic | Certification Agent cannot validate clinical accuracy, source traceability, or PA readiness before release | Block release of the policy until certification is resolved | Yes |
| Catastrophic | Validation and quality enforcement fail to ensure accuracy and completeness in the Assembler + Validator | Halt packaging and prevent a non-validated policy from being released | Yes |

### 41. Output Criteria

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The minimum quality bar an output must clear before it is delivered to the user or a downstream agent. Outputs below this bar are quarantined. Also covers partial failure modes where the agent can recover but the output is degraded.

- Output must be a complete, validated PolicyStore package conforming to the v3.0 PA-first schema, including machine-readable JSON, human-readable markdown policy document, and source summaries.
- Output must include the required section outputs from the research/assembly flow: `plan_profile`, `governance`, `medical_necessity`, `prior_authorization`, `cpt_codes`, `coverage_pathways`, `claims_billing_extras`, and `data_quality`.
- Output must be internally consistent across payer attributes, CPT/PLA codes, source tags, coverage pathways, and PA routing; if any dependent layer is updated, all downstream layers must be updated as well.
- Output must include source attribution for every material fact, with mandatory access-method and confidence tagging; source summaries must distinguish actual page reads from AI overviews/inferred sources.
- Output must include the payer archetype, state, parent organization/program where available, and the resolved CPT/PLA code list with source tags.
- Output must include the documentation checklist and PA workflow details needed for submission readiness, not just research notes.
- Output must include per-section confidence ratings and a research-gap list sorted by PA impact.
- If a payer match is not found or source coverage is incomplete, the agent must not silently guess; it must surface the unresolved items and quarantine the output rather than deliver a fabricated package.
- If any critical policy source is `not_accessible` or key criteria cannot be verified, the output may be degraded only if it clearly marks the gap, lists the suggested manual retrieval action, and limits downstream use to human review rather than production release.
- If the output cannot support PA readiness, clinical accuracy, or source traceability, it must be withheld from release.

### 42. Confidence Signaling

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** How the agent communicates its certainty about each output. Downstream systems use this signal to decide whether to auto-accept or route to human review.

- **Confidence score format:** `0.0-1.0` overall confidence, with **per-section confidence** for the top 3 most material outputs in the package: `governance`, `medical_necessity`, and `prior_authorization` (the three “most critical” research outputs in the protocol).
- **Calibration basis:** use the agent’s own research quality labels from Step 8 — `verified / high / inferred / not_found` — and the source-read status from the research protocol (“**Log which sources were actual page reads vs. AI overviews**”; “**Document which sources were actually read vs. inferred from secondary sources**”). Confidence should be higher only when the output is supported by actual page reads and direct source attribution, and lower when derived from AI overviews or inference.
- **Aggregation rule:** overall confidence = **minimum of the top-3 section confidences** for `governance`, `medical_necessity`, and `prior_authorization` (because these are the critical sections that drive PA readiness and downstream validation).
- **Downstream action by range:**
  - `0.85-1.00` → **auto-accept / auto-deliver** to downstream packaging and release checks
  - `0.60-0.84` → **review queue** with human review checkpoint before assembly/release
  - `0.30-0.59` → **quarantine**; do not release, require correction or rerun
  - `< 0.30` → **quarantine with alert**; treat as insufficient for PA-ready output
- **Calibration expectation:** confidence must reflect the agent’s stated certainty about “**clinical accuracy, source traceability, and PA readiness**” and should be reduced whenever the research plan includes `not_accessible` sources, unresolved payer attributes, or gaps listed in `data_quality` as `not_found`.

### 43. Quality Requirements

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** Minimum acceptable quality for each output type, expressed as pass/fail criteria used in testing and continuous monitoring. PM defines the bar; QE validates against it.

- Output must conform to the v3.0 PA-first schema and be a complete, validated PolicyStore package, including machine-readable JSON, human-readable markdown policy document, and source summaries.
- Validation test: assembler/validator must reject any package missing one of the required deliverables or failing schema/quality checks; certification must verify “clinical accuracy, source traceability, and PA readiness” before release.
- Production frequency: every generated policy package, with certification check on every completed policy before release.
- Output must include payer-specific research plan and resolved payer attributes only after the user explicitly confirms the Step 5 confirmation gate; no downstream work begins before approval.
- Validation test: if confirmation is absent, downstream generation must halt; if user overrides/re-runs, dependent layers must update and the plan must rebuild from scratch as specified.
- Production frequency: every payer intake session.
- Output must include all in-scope policy research elements: governance applicable to payer, medical necessity criteria, PA routing process, CPT coverage, coverage pathways, claims billing rules and denial patterns, and data quality assessment.
- Validation test: completeness check against the in-scope checklist; missing any required section fails validation.
- Production frequency: every research execution and every assembled policy.
- Output must preserve source traceability with mandatory tags for source type and confidence, and distinguish actual page reads from AI overviews/inferred sources.
- Validation test: every extracted fact must carry the required attribution fields; any untagged or untraceable fact fails certification.
- Production frequency: every source-backed field in every policy.
- Output must be internally consistent across payer archetype, state, CPT/PLA codes, governance, medical necessity, PA workflow, and coverage pathways, with normalisation and deduplication applied.
- Validation test: cross-field consistency checks must catch duplicate payer records, mismatched payer names, conflicting archetypes, or code/pathway contradictions; updates must modify existing payer records instead of creating duplicates.
- Production frequency: on onboarding refreshes and whenever payer records or policy content are updated.
- Output must surface research gaps sorted by PA impact and assign per-section confidence ratings using the document’s categories: verified / high / inferred / not_found.
- Validation test: data quality assessment must include confidence for each section and a ranked gap list; missing confidence or gap ranking fails quality review.
- Production frequency: every research run and every policy update.
- Output must never release unresolved or unconfirmed payer identity when the payer name is not matched in the payer table.
- Validation test: if no payer-table match exists, the agent must perform web search, assign confidence, and require user review/confirmation before continuing.
- Production frequency: every new payer intake.

### 44. Handoff Integrity

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Guarantees at the boundary between this agent and the next system. Defines delivery semantics and error handling at every handoff point.

| Check | Implementation |
| --- | --- |
| Delivery guarantee | NOT_IN_SOURCE |
| Acknowledgement protocol | NOT_IN_SOURCE |
| Downstream unavailable behavior | NOT_IN_SOURCE |
