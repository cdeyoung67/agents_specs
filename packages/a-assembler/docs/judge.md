# Judge — Quality and Acceptance

> Agent: **a. Assembler** (id: bd460ea2-a95e-4ce0-af86-790b978c2f38)
> Generated from the `judge` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Evaluation

### 37. Success Criteria

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Measurable outcomes that confirm the agent is fulfilling its mission. Each criterion must be measurable, time-bounded, and tied to the Product Leader's Success Intent.

- Produces the full PolicyStore package after the Research Agent completes its work and the human review checkpoint approves the findings, measured per completed approved case; success is 100% of approved cases resulting in all four deliverables: `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and styled HTML for both markdown files. If any approved case is missing one or more deliverables, the criterion is not met.
- `coverage_rules.json` is populated from the v3.0 schema template for every approved case, measured at generation time; success is 100% schema-template completion for all required fields in the v3.0 structure. If the JSON is incomplete or not based on the v3.0 schema template, the criterion is not met.
- `{payer}_coverage_policy.md` mirrors the JSON “in prose” for every approved case, measured by one-to-one content parity between the markdown narrative and `coverage_rules.json`; success is 100% alignment on each approved package. If the narrative diverges from the JSON, the criterion is not met.
- `policy_source_summaries.md` includes “per-source deep dives on each citation” for every approved case, measured by citation coverage; success is 100% of citations represented in the source summaries. If any citation is omitted, the criterion is not met.
- Both markdown files are converted to styled HTML using the “standard CSS template” for every approved case, measured at output generation; success is 100% HTML conversion and styling completion for both markdown artifacts. If either HTML file is missing or not styled with the standard CSS template, the criterion is not met.

### 38. Quality Dimensions

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The axes along which this agent's output quality is assessed: accuracy, completeness, timeliness, consistency, traceability. Not all apply to every agent.

| Dimension | Applies | Priority | Rationale |
| --- | --- | --- | --- |
| Accuracy | Yes | Critical | The Assembler must "populate `coverage_rules.json` from the v3.0 schema template," generate `{payer}_coverage_policy.md` that "mirror[s] the JSON in prose," and create `policy_source_summaries.md` with "per-source deep dives on each citation." Any incorrect content would produce an invalid PolicyStore package and break the required grounding in source. |
| Completeness | Yes | Critical | The output is explicitly a "full PolicyStore package" consisting of four deliverables: `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and HTML conversions of both markdown files. Missing any required artifact means the package is incomplete. |
| Timeliness | Yes | Monitored | The Assembler runs only "after the Research Agent completes its work and the human review checkpoint approves the findings," so timing matters in sequence, but the source does not state an SLA or that degraded timeliness should halt the agent. |
| Consistency | Yes | Critical | The markdown policy must "mirror the JSON in prose," and both markdown files must be converted to HTML using "the standard CSS template." Internal inconsistency across JSON, markdown, and HTML would undermine the package's integrity. |
| Traceability | Yes | Critical | The Assembler generates `policy_source_summaries.md` as "per-source deep dives on each citation," and the source also says to "Ground every claim in the source." Traceability is therefore essential to show where each claim came from. |

### 39. Metrics / Thresholds

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** Specific numeric thresholds for each quality dimension. The quantitative line between acceptable and unacceptable performance. PM sets the bar; QE enforces it.

| Metric | Computation | Target | Alert Threshold | Halt Threshold |
| --- | --- | --- | --- | --- |
| PolicyStore package completion rate | (completed full PolicyStore packages / approved Research Agent outputs after human review checkpoint) over a 30-day window; package includes `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and styled HTML conversions of both markdown files | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| `coverage_rules.json` population success | (successfully populated `coverage_rules.json` files / attempted populations from the v3.0 schema template) over a 30-day window | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| `{payer}_coverage_policy.md` generation success | (successfully generated `{payer}_coverage_policy.md` narrative policy documents / attempted generations) over a 30-day window | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| `policy_source_summaries.md` generation success | (successfully generated `policy_source_summaries.md` per-source deep dives / attempted generations) over a 30-day window | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |
| Markdown-to-HTML conversion success | (successfully converted both markdown files to styled HTML using the standard CSS template / attempted conversions) over a 30-day window | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |


## Output Quality

### 40. Failure Modes

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Known ways this agent can fail, categorised by severity and likelihood. Includes both partial failures (degraded output) and complete failures (agent must stop). Informs recovery design, test strategy, and operational runbooks.

| Failure Mode | Trigger | Agent Behavior | Safety-Critical |
| --- | --- | --- | --- |
| Incomplete PolicyStore package | Assembler fails to populate `coverage_rules.json`, generate `{payer}_coverage_policy.md`, `policy_source_summaries.md`, or convert both markdown files to styled HTML after Research Agent completion and human review approval | Halt package production; output is degraded because the full PolicyStore package is not produced | No |
| Schema/template mismatch in `coverage_rules.json` | Populating `coverage_rules.json` from the v3.0 schema template fails or produces a file that does not conform to the template | Stop generation of the package until the JSON is corrected | No |
| Narrative policy does not mirror JSON | `{payer}_coverage_policy.md` is generated but does not mirror the JSON in prose | Produce inconsistent policy artifacts; requires correction before release | No |
| Source summary missing or incomplete | `policy_source_summaries.md` is not generated or does not provide per-source deep dives on each citation | Package is incomplete and source traceability is degraded | No |
| HTML conversion failure | One or both markdown files cannot be converted to styled HTML using the standard CSS template | Stop HTML output generation; deliver only the markdown artifacts or halt until conversion succeeds | No |

### 41. Output Criteria

_(mandatory · owner: product-manager · responsible: quality-engineer)_

**Definition.** The minimum quality bar an output must clear before it is delivered to the user or a downstream agent. Outputs below this bar are quarantined. Also covers partial failure modes where the agent can recover but the output is degraded.

- Must only produce the full PolicyStore package after “the Research Agent completes its work and the human review checkpoint approves the findings”; anything earlier is below bar and should be quarantined.
- Minimum deliverable quality is a complete package containing all four artifacts: `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and styled HTML versions of both markdown files using “the standard CSS template”.
- `coverage_rules.json` must be populated “from the v3.0 schema template”; if the output does not conform to that template, it is degraded and should not be delivered as a final package.
- `{payer}_coverage_policy.md` must be a “narrative policy document mirroring the JSON in prose”; if the prose does not reflect the JSON, the output is incomplete/degraded.
- `policy_source_summaries.md` must provide “per-source deep dives on each citation”; if citations are missing or not deeply summarized, the package is degraded and should be quarantined rather than passed downstream.
- If either markdown file cannot be converted to “styled HTML using the standard CSS template,” deliver no package; partial markdown-only output is below the minimum bar.
- The agent should not deliver a partial PolicyStore package as final output; degraded outputs are only acceptable if they still preserve the complete package structure and the stated mirroring/summarization requirements.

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

- For `coverage_rules.json`: must be populated from the `v3.0 schema template`; pass if the JSON is complete enough to constitute the “full PolicyStore package” output and is grounded in the approved Research Agent findings; fail if it is not based on the `v3.0 schema template` or is missing required policy content.
- For `{payer}_coverage_policy.md`: must be a narrative policy document that “mirrors the JSON in prose”; pass if the markdown accurately reflects the JSON without introducing unsupported claims; fail if the prose diverges from `coverage_rules.json`.
- For `policy_source_summaries.md`: must provide “per-source deep dives on each citation”; pass if each citation is covered with source-specific detail; fail if citations are omitted or summaries are generic rather than per-source.
- For HTML outputs: both markdown files must be converted to “styled HTML using the standard CSS template”; pass if the HTML preserves the markdown content and uses the standard CSS template; fail if styling is missing or the HTML does not faithfully reflect the source markdown.
- Production test frequency: validate on every assembled PolicyStore package produced after “the Research Agent completes its work and the human review checkpoint approves the findings.”

### 44. Handoff Integrity

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Guarantees at the boundary between this agent and the next system. Defines delivery semantics and error handling at every handoff point.

| Check | Implementation |
| --- | --- |
| Delivery boundary after Research Agent completion and human review approval | The Assembler only begins packaging after "the Research Agent completes its work and the human review checkpoint approves the findings." This is the explicit handoff gate before producing the full PolicyStore package. |
| Package handoff completeness | At handoff, the Assembler produces the full PolicyStore package consisting of: `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and styled HTML versions of both markdown files. The package is complete only when all listed artifacts are generated. |
| Delivery semantics and acknowledgement protocol | NOT_IN_SOURCE |
| Downstream unavailable behavior | NOT_IN_SOURCE |
