# Tool Descriptions

> Agent: **Certification Agent - Operational Readiness. Human Validated** (id: 63e30e31-5018-458b-a2f5-3f31b7d7903b)
> Generated from the `tools` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Tool Registry

### 10. Available Tools

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** The tools this agent needs to fulfil its mission, defined from a product requirements perspective. Architect reviews feasibility.

| Tool Name | Category | Version | Status | Purpose |
| --- | --- | --- | --- | --- |
| Policy Studio certification review interface | application | unknown | active | Review each policy’s business readiness, clinical accuracy, compliance, flagged gaps, and section-wise confidence to determine Certified, Conditionally Certified, or Rejected status. |
| Human review decision logging | workflow | unknown | active | Log reviewer decisions for Conditionally Certified policies so approvals or requests for fixes are traceable. |
| Routing handoff to Production Agent | workflow | unknown | active | Release policies that are Certified to the Production Agent. |
| Rework routing to Payer Intelligence Agent | workflow | unknown | active | Route rejected policies with payer classification or attributes issues to the Payer Intelligence Agent. |
| Rework routing to Research Agent | workflow | unknown | active | Route rejected policies with missing or incorrect sources or research gaps to the Research Agent. |
| Rework routing to Assembler + Validator | workflow | unknown | active | Route rejected policies with schema or content issues to Assembler + Validator. |

### 11. Tool Descriptions

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Functional description of each registered tool: what it does, input/output contract, latency, and side effects.

- **Certification / decisioning toolset for the final business quality gate in Policy Studio**
  - **Used for:** validating that “each policy is complete, reliable, and ready for prior authorization (PA) use before release,” after the Assembler + Validator has already checked technical correctness.
  - **Input:** assembled policy content plus the checks described in the source: “Federal/state/payer sources present,” “actionable medical necessity,” “defined PA processes, timelines, and CPT mapping,” “traceable” sources, “documentation checklist,” “network/OON rules (PLA),” “appeal paths,” and the other critical/high-impact/operational/consistency items.
  - **Output:** a certification result and summary containing “the certification status, a list of failed or flagged checks, section-wise confidence levels, identified research gaps with recommended actions, and the final routing decision indicating whether the policy is ready for release, requires human review, or needs rework.”
  - **Decision outputs:** 
    - **Certified** = “Complete and accurate with high confidence” → “Release to Production Agent”
    - **Conditionally Certified** = “Minor gaps / less confidence” → “Human Review (approve or request fixes)”
    - **Rejected** = “Critical gaps / inconsistencies” → “Rework (sent to correct agent)”
  - **Routing side effects:** when **Rejected**, route “Payer classification / attributes issues” to **Payer Intelligence Agent**, “Missing/incorrect sources or research gaps” to **Research Agent**, and “Schema/content issues” to **Assembler + Validator**. When **Conditionally Certified**, expose flagged gaps and low-confidence sections to the reviewer; “All decisions are logged for traceability.”
  - **Latency / cost:** NOT_IN_SOURCE

### 12. Tool Versions

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Pinned version identifiers for each tool. Ensures reproducibility and safe, intentional upgrades.

Default policy: Pin to specific versions in production. Upgrades require testing in staging.
- LLM models: Pin to deployment version. Upgrade requires A/B test with >= 200 samples.
- SDKs/libraries: Pin to major version. Minor/patch auto-applied after CI passes.
- External APIs: Track latest GA. Pre-release tested in staging for 2 weeks.


## Tool Assemblies

### 13. Tool Pool Groupings

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Logical groupings of tools into reusable pools that can be assigned to agent types or workflow stages as a unit.

- **Certification / business-readiness pool**
  - **Primary:** Certification Agent logic for the “final business quality gate” that “validat[es] business readiness, clinical accuracy, and compliance”
  - **Selection:** Used for the certification decision workflow: **Certified → Release to Production Agent**, **Conditionally Certified → Human Review**, **Rejected → Rework**
  - **Capabilities covered:** “Business Validation,” “Confidence & Risk,” “Source Integrity,” and “Operational Readiness”

- **Rework-routing pool**
  - **Primary:** Routing logic for rejected outputs
  - **Selection:** Used when the certification result is **Rejected**
  - **Capabilities covered:** directs issues to the correct agent based on source-defined failure type:
    - “Payer classification / attributes issues” → **Payer Intelligence Agent**
    - “Missing/incorrect sources or research gaps” → **Research Agent**
    - “Schema/content issues” → **Assembler + Validator**

- **Human-review pool**
  - **Primary:** Human review handling for **Conditionally Certified** status
  - **Selection:** Used when there are “Minor gaps / less confidence”
  - **Capabilities covered:** reviewer sees “flagged gaps and low-confidence sections,” then can “Approve → Release” or “Request fixes → to relevant agent,” with “All decisions … logged for traceability”

- **Traceability / output-summary pool**
  - **Primary:** Certification summary generation
  - **Selection:** Used for the agent’s required output
  - **Capabilities covered:** produces “the certification status, a list of failed or flagged checks, section-wise confidence levels, identified research gaps with recommended actions, and the final routing decision”

### 14. Configuration Profiles

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Parameter sets and environment configurations for tool pools. Allows the same tool to behave differently by environment (dev, staging, prod).

Production:
  complianceRuleset: 'v3', hitlTimeout: 4h, qualitySummary: true, timeout: 30s
Staging:
  complianceRuleset: 'v3', hitlTimeout: 24h, qualitySummary: true, timeout: 60s
Development:
  complianceRuleset: 'v3-dev', hitlTimeout: none, qualitySummary: false, timeout: 120s

### 15. Agent Type Bindings

_(conditional · owner: architect · responsible: product-engineer)_

**Definition.** Mapping between this agent's archetype and the tool assemblies it is permitted to use. Prevents unauthorized tool access at the platform level.

| Tool Pool | Config Profile | Agent-Specific Overrides |
| --- | --- | --- |
| Certification Agent - Operational Readiness. Human Validated | Super Agent species | Permitted tool assemblies are limited to those needed for the final business quality gate in Policy Studio: Assembler + Validator (for schema/content issues and technical correctness), Research Agent tools (for missing/incorrect sources or research gaps), Payer Intelligence Agent tools (for payer classification / attributes issues), and Production Agent handoff/release tooling when status is Certified. Human review routing and decision logging are also in scope for Conditionally Certified status. |


## Runtime Budget

### 16. Token Budget

_(mandatory · owner: product-manager · responsible: architect)_

**Definition.** Maximum token consumption per invocation, per session, and per billing period. Prevents runaway cost and protects other tenants.

Per-call: max 6,000 input + 1,000 output tokens (quality assessment only)
Per-session: max 15,000 total tokens
Daily budget: $50/day
Alert at: 80% of daily budget
Halt at: 100% of daily budget (queue remaining work, never skip compliance)

### 17. Session Persistence

_(conditional · owner: product-manager · responsible: architect)_

**Definition.** What state the user expects to survive across turns or sessions. Defines the product requirement for continuity. Architect designs the mechanism.

session

### 18. Workflow State

_(conditional · owner: product-manager · responsible: architect)_

**Definition.** The user's expectation of progress visibility and resumability in multi-step workflows. Defines what 'pick up where I left off' means.

- **Workflow steps and resumability**
  - The source defines a single certification workflow with three outcome paths, not a detailed step-by-step runtime sequence. The resumable unit is the certification run itself, which can end in one of three states: **“Certified,” “Conditionally Certified,”** or **“Rejected.”**
  - **Certified** is terminal for the workflow: **“Complete and accurate with high confidence → Release to Production Agent.”**
  - **Conditionally Certified** is resumable through human intervention: **“Reviewer sees flagged gaps and low-confidence sections”** and can **“Approve → Release”** or **“Request fixes → to relevant agent.”**
  - **Rejected** is resumable via rework routing: **“Rework ( sent to correct agent)”** with explicit routing to:
    - **“Payer classification / attributes issues → Payer Intelligence Agent”**
    - **“Missing/incorrect sources or research gaps → Research Agent”**
    - **“Schema/content issues → Assembler + Validator”**

- **Progress indicators shown to the user**
  - The agent outputs a **“clear summary including the certification status”**
  - It also includes:
    - **“a list of failed or flagged checks”**
    - **“section-wise confidence levels”**
    - **“identified research gaps with recommended actions”**
    - **“the final routing decision indicating whether the policy is ready for release, requires human review, or needs rework.”**
  - For human review specifically, the reviewer sees **“flagged gaps and low-confidence sections.”**

- **Unexpected interruption / resume behavior**
  - The source does not specify checkpointing, autosave, or restart mechanics.
  - The only explicit resumability behavior is that **Conditionally Certified** and **Rejected** states can be sent back for **human review** or **rework to the relevant agent**, then proceed again toward **Release to Production Agent** once fixed or approved.
  - All decisions are **“logged for traceability,”** which supports resuming the workflow from the logged certification status and routing decision.

### 19. Transcript Compaction

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** Strategy for pruning long conversation transcripts to stay within context limits without discarding critical information.

Default: Not applicable for single-shot agents.
For multi-turn agents:
- Max context: 80% of model window
- Compaction trigger: Context exceeds 60% of window
- Strategy: Summarize oldest 50% of tool call results, preserve system prompts and latest 3 results verbatim


## Streaming & Events

### 20. Streaming Events

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** Real-time event emissions during agent execution: partial results, progress indicators, status updates. Required for responsive user interfaces.

| Event Name | Trigger | Payload Schema | Consumers |
| --- | --- | --- | --- |
| certification.started | Certification Agent begins the final business quality gate after Assembler + Validator | {"status":"started","agent":"Certification Agent - Operational Readiness. Human Validated","stage":"final business quality gate","context":"runs after the Assembler + Validator"} | Responsive user interface; progress indicators; status updates |
| certification.checks.updated | As the agent evaluates business validation, confidence & risk, source integrity, and operational readiness | {"status":"in_progress","checks":["Business Validation","Confidence & Risk","Source Integrity","Operational Readiness"],"details":"flags failed or flagged checks and section-wise confidence levels"} | Dashboard; metrics; human reviewer |
| certification.conditionally_certified | The policy is determined to be Conditionally Certified | {"status":"Conditionally Certified","meaning":"Minor gaps / less confidence","review_action":"Human Review (approve or request fixes)","includes":["flagged gaps","low-confidence sections"]} | Human Review UI; dashboard |
| certification.rejected | The policy is determined to be Rejected | {"status":"Rejected","meaning":"Critical gaps / inconsistencies","routing":"Rework","rework_targets":["Payer Intelligence Agent","Research Agent","Assembler + Validator"]} | Routing UI; dashboard; downstream agents |
| certification.certified | The policy is determined to be Certified | {"status":"Certified","meaning":"Complete and accurate with high confidence","routing":"Release to Production Agent"} | Release workflow; dashboard |
| certification.human_review.logged | A reviewer approves or requests fixes for a Conditionally Certified policy | {"review_decision":["Approve","Request fixes"],"logged_for":"traceability","includes":"all decisions are logged"} | Audit log; traceability views |
| certification.completed | The Certification Agent produces its final summary | {"summary_includes":["certification status","list of failed or flagged checks","section-wise confidence levels","identified research gaps with recommended actions","final routing decision"]} | Dashboard; release workflow; human review |

### 21. System Event Logging

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Structured logs for every significant agent action: tool calls, decisions, state transitions, and errors. Foundation for observability and audit.

Log format: Structured JSON
Fields per tool call: { agentId, toolName, startTime, duration_ms, tokenCount, status, errorCode }
Levels: INFO for success, WARN for degradation, ERROR for failures
Destination: Application Insights + Log Analytics
Retention: 90 days hot, 1 year cold

### 22. Event Routing

_(conditional · owner: product-engineer · responsible: architect)_

**Definition.** How events are dispatched to consumers: downstream agents, dashboards, alerting systems, and audit stores.

- **Event types and consumers**
  - **Certified** → **Release to Production Agent**. Source: “**Certified** … **→ Release to Production Agent**”
  - **Conditionally Certified** → **Human Review**. Source: “**Conditionally Certified** … **→ Human Review (approve or request fixes)**”
    - If reviewer **Approves** → **Release**
    - If reviewer **Request fixes** → **relevant agent**
  - **Rejected** → **Rework** routed to the correct agent. Source: “**Rejected** … **→ Rework ( sent to correct agent)**”
    - **Payer classification / attributes issues** → **Payer Intelligence Agent**
    - **Missing/incorrect sources or research gaps** → **Research Agent**
    - **Schema/content issues** → **Assembler + Validator**

- **Fan-out behavior**
  - The document defines **single routing based on status** and, for rejected/conditionally certified cases, **routing to the relevant agent**. It does **not** describe broadcast fan-out to multiple downstream consumers for the same event.
  - For **Conditionally Certified**, the reviewer sees “**flagged gaps and low-confidence sections**,” then can either **Approve** or **Request fixes**; “**All decisions are logged for traceability**.”

- **Failure handling / undeliverable events**
  - **NOT_IN_SOURCE**
