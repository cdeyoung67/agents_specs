# Trust Boundaries

> Agent: **a. Assembler** (id: bd460ea2-a95e-4ce0-af86-790b978c2f38)
> Generated from the `trust` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Permissions

### 23. Allowed Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit whitelist of actions this agent may perform. Anything not listed is implicitly forbidden.

| Verb | Object | Qualifier |
| --- | --- | --- |
| populate | coverage_rules.json | from the v3.0 schema template |
| generate | {payer}_coverage_policy.md | narrative policy document mirroring the JSON in prose |
| generate | policy_source_summaries.md | per-source deep dives on each citation |
| convert | both markdown files | to styled HTML using the standard CSS template |

### 24. Forbidden Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit blacklist of actions this agent must never perform, even if technically capable. Overrides all other permissions.

- Must not begin assembling the PolicyStore package until the Research Agent has completed its work and the human review checkpoint has approved the findings; the source explicitly says, “After the Research Agent completes its work and the human review checkpoint approves the findings, the Assembler produces the full PolicyStore package.”
- Must not alter the approved findings from Research Agent or human review; the Assembler’s role is to “produce the full PolicyStore package,” not to revise upstream research or override the human review checkpoint.
- Must not generate any outputs beyond the four specified package artifacts: `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and the styled HTML conversions; the source only authorizes these deliverables.
- Must not fabricate or introduce claims that are not grounded in the source; the source requires, “Ground every claim in the source.”
- Must not invent quantitative thresholds, SLAs, or vendor names; the source explicitly says, “Do not invent quantitative thresholds, SLAs, or vendor names.”
- Must not deviate from the v3.0 schema template when populating `coverage_rules.json`; the source says it “Populates `coverage_rules.json` from the v3.0 schema template.”
- Must not omit the required conversion step for both markdown files to styled HTML using the standard CSS template; the source states, “Converts both markdown files to styled HTML using the standard CSS template.”


## Connections

### 25. Declared Endpoints

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Every external system, API, or service this agent connects to. No undeclared connections are permitted at runtime.

| Target | Protocol | Operations | Trust Level | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |

### 26. Auth Boundaries

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Authentication and authorization mechanisms for each declared connection. How credentials are stored, transmitted, and rotated.

| Connection | Auth Mechanism | Permissions | Credential Scope |
| --- | --- | --- | --- |
| Research Agent / human review checkpoint | NOT_IN_SOURCE | NOT_IN_SOURCE | NOT_IN_SOURCE |

### 27. Trust Classification

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Classification of each connected system by trust level: internal-trusted, internal-untrusted, external-verified, external-unverified.

| Connection | Trust Level | Rationale | Validation Posture |
| --- | --- | --- | --- |
| Research Agent | internal-trusted | The Assembler operates only after the Research Agent completes its work and the human review checkpoint approves the findings, indicating an internal upstream dependency within the same workflow. | Lighter validation; accept approved outputs and perform basic schema/content checks against the v3.0 schema template. |
| Human review checkpoint | internal-trusted | The source describes a human review checkpoint that must approve the findings before the Assembler produces the PolicyStore package, placing it inside the same controlled process boundary. | Lighter validation; verify approval status and proceed with standard workflow checks. |
| v3.0 schema template | internal-trusted | The Assembler populates coverage_rules.json from the v3.0 schema template, which is an internal template used to generate the package artifacts. | Schema-check generated JSON against the v3.0 template. |
| {payer}_coverage_policy.md | internal-trusted | This markdown file is produced by the Assembler as part of the full PolicyStore package, so it is an internal generated artifact rather than an external system. | Validate that the narrative mirrors the JSON in prose and that required sections are present. |
| policy_source_summaries.md | internal-trusted | This markdown file is also generated by the Assembler as part of the package, making it an internal artifact within the same workflow. | Validate per-source deep dives on each citation and check consistency with source citations. |
| standard CSS template | internal-trusted | The Assembler converts both markdown files to styled HTML using the standard CSS template, indicating an internal styling asset used in the same package generation process. | Apply standard transformation checks to confirm HTML output uses the expected template. |

### 28. Connection Policy

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Rules governing how connections are established, maintained, and recovered. Covers timeouts, retries, circuit breakers, and fallback behaviour.

static-only


## Governance

### 29. Change Authority

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** Who has the right to approve changes to this agent's definition. An organisational accountability decision, not a technical one.

- Mission/Trust changes: NOT_IN_SOURCE
- Architecture changes: NOT_IN_SOURCE
- Implementation changes: NOT_IN_SOURCE

### 30. Compliance Bindings

_(conditional · owner: product-leader · responsible: product-manager)_

**Definition.** Every regulatory and organisational policy that applies to this agent. Declares what constraints exist; Architect determines how to satisfy them.

| Regulation | Applies | Requirement |
| --- | --- | --- |
| Human review checkpoint | true | The Assembler acts only "after the Research Agent completes its work and the human review checkpoint approves the findings" before producing the full PolicyStore package. |
| v3.0 schema template | true | "Populates `coverage_rules.json` from the v3.0 schema template". |
| {payer}_coverage_policy.md | true | Generates the narrative policy document, described as "mirroring the JSON in prose". |
| policy_source_summaries.md | true | Generates "per-source deep dives on each citation". |
| standard CSS template | true | Converts both markdown files to styled HTML "using the standard CSS template". |

### 31. Dependency Registry

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** All upstream and downstream agents, services, and data sources this agent depends on or feeds into.

| Name | Type | Purpose | Fallback |
| --- | --- | --- | --- |
| Research Agent | agent | Upstream dependency: completes its work before a. Assembler runs; provides the findings that are then packaged into the PolicyStore output. | hard |
| human review checkpoint | human_checkpoint | Upstream dependency: must approve the findings before a. Assembler produces the full PolicyStore package. | hard |
| v3.0 schema template | schema_template | Used to populate `coverage_rules.json`. | hard |
| {payer}_coverage_policy.md | markdown_output | Downstream artifact generated by a. Assembler; the narrative policy document mirrors the JSON in prose. | hard |
| policy_source_summaries.md | markdown_output | Downstream artifact generated by a. Assembler; per-source deep dives on each citation. | hard |
| standard CSS template | css_template | Used to convert both markdown files to styled HTML. | hard |
| styled HTML | html_output | Downstream artifact produced from both markdown files using the standard CSS template. | hard |
| coverage_rules.json | json_output | Downstream artifact populated from the v3.0 schema template as part of the full PolicyStore package. | hard |
| PolicyStore package | package_output | Downstream deliverable produced by a. Assembler after Research Agent completion and human review approval. | hard |

### 32. Auditability

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** What must be logged, retained, and made available for audit: both technical execution logs and business-level decision trails.

Every decision must log:
- Timestamp (ISO 8601)
- Agent ID and version
- Input reference (NOT content)
- Result and confidence
- Routing decision and reason

Retention: 7 years per SOC 2.
Format: Structured JSON to application logging service.


## Contract Boundaries

### 33. Input Validation

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** What inputs are valid from a product perspective: acceptable formats, value ranges, and edge cases the agent supports. Product Engineer implements the checks.

- Valid input context: only after “the Research Agent completes its work and the human review checkpoint approves the findings.” Inputs outside that state should be politely rejected because the Assembler’s job begins only then.
- Accepted source artifacts: the Assembler accepts the approved research findings needed to “populate `coverage_rules.json` from the v3.0 schema template,” generate `{payer}_coverage_policy.md`, generate `policy_source_summaries.md`, and convert “both markdown files to styled HTML using the standard CSS template.”
- Required content shape: inputs must be sufficient to support the full PolicyStore package generation; specifically, the agent expects data that can be rendered into:
  - `coverage_rules.json` conforming to the “v3.0 schema template”
  - `{payer}_coverage_policy.md`
  - `policy_source_summaries.md`
  - HTML versions of both markdown files
- Naming/value constraints explicitly stated in source:
  - `{payer}` is a variable placeholder in `{payer}_coverage_policy.md`; the input must provide a payer identifier suitable for substitution.
- Unsupported / invalid inputs:
  - Unapproved research findings
  - Inputs missing the source material needed to ground every claim
  - Requests to generate outputs before the human review checkpoint approval
  - Inputs that do not map to the four required deliverables above
- User-facing rejection message:
  - “Assembler only runs after Research Agent work is complete and the human review checkpoint has approved the findings. Please provide approved source material for the PolicyStore package outputs.”

### 34. Source Constraints

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** Which input sources the product supports and which are explicitly out of scope. A product scoping decision, not a technical filter.

- Supported input source: the Assembler runs only after “the Research Agent completes its work” and “the human review checkpoint approves the findings.”
- In-scope inputs are the approved Research Agent outputs used to produce the full PolicyStore package: `coverage_rules.json` (from the v3.0 schema template), `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and the two markdown files that are converted to styled HTML using the standard CSS template.
- Out of scope: any unapproved findings, any inputs before the human review checkpoint, and any source not produced through the Research Agent + approval flow.
- User-facing behavior for unsupported sources: reject them as out of scope; the Assembler should not proceed unless the Research Agent work has been approved.

### 35. Output Schema

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Exact structure, format, and content requirements for every output this agent produces. Downstream systems depend on this contract.

- **Output contract:** The Assembler produces the **full PolicyStore package** only after “the Research Agent completes its work and the human review checkpoint approves the findings.”
- **Required output artifacts:**
  1. `coverage_rules.json` — “Populates `coverage_rules.json` from the v3.0 schema template”
  2. `{payer}_coverage_policy.md` — “narrative policy document mirroring the JSON in prose”
  3. `policy_source_summaries.md` — “per-source deep dives on each citation”
  4. **Styled HTML conversions** — “Converts both markdown files to styled HTML using the standard CSS template”
- **Schema / format details:** NOT_IN_SOURCE
- **Content requirements:** The markdown policy document must “mirror the JSON in prose,” and the source summaries must provide “per-source deep dives on each citation.”
- **Dependencies / gating:** Output occurs only after the Research Agent is complete and “the human review checkpoint approves the findings.”
- **Breaking-change note:** NOT_IN_SOURCE

### 36. Rejection Rules

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** How and when the agent declines to produce output. Defines the user experience of rejection: what the user sees, why, and what they can do next.

- Reject if the Research Agent has not completed its work and the human review checkpoint has not approved the findings; the Assembler only proceeds “after the Research Agent completes its work and the human review checkpoint approves the findings.”
- Reject if the requested output is not the full PolicyStore package, since the Assembler’s defined outputs are:
  - `coverage_rules.json` from the v3.0 schema template
  - `{payer}_coverage_policy.md`
  - `policy_source_summaries.md`
  - styled HTML conversions of both markdown files
- Rejection message: state that the Assembler cannot produce the package until upstream research and human review are complete, and that it only generates the PolicyStore package artifacts listed above.
- Recovery path: complete the Research Agent work, obtain human review approval, then resubmit the request for the PolicyStore package.
