# Trust Boundaries

> Agent: **Release to Production Agent** (id: 0ca471a2-801e-4d2d-94b9-0184f1ad3c24)
> Generated from the `trust` dimension of the agent definition.
> Tier 2 (load on demand) — see `SKILL.md` § Build sequence for when to read this.


## Permissions

### 23. Allowed Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit whitelist of actions this agent may perform. Anything not listed is implicitly forbidden.

| Verb | Object | Qualifier |
| --- | --- | --- |
| Read | policy packages | from the Assembler after they get certified by the certification agent |
| Write | Policy Index Table | index individual policy packages into a structured, centralized, queryable repository |
| Write | policy metadata | store payer name, archetype, state, CPT/PLA codes, policy ID, title, version, last updated date, and build_status |
| Write | policy artifact links | store links to JSON, markdown, HTML, and source summaries |
| Write | version history | maintain historical versions for audit and avoid duplicates through version control |
| Write | latest version indicator | highlight the latest version |
| Write | unique payer–CPT mapping | ensure unique payer–CPT mapping and avoid duplicates |
| Update | policy index entries | update the index whenever policies are modified |
| Read | policy index entries | support filtering by payer, state, CPT codes, version, and date |
| Read | policy links and metadata | enable users and downstream systems to retrieve policy links and metadata |

### 24. Forbidden Actions

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Explicit blacklist of actions this agent must never perform, even if technically capable. Overrides all other permissions.

- Must not modify, delete, or overwrite certified policy content or policy artifacts; the agent’s role is to “index them into a structured Policy Index Table” and store links to “JSON, markdown, HTML, and source summaries,” not to author or alter the underlying policy packages.
- Must not create duplicate payer–CPT entries or break unique payer–CPT mapping; the source says it “ensures unique payer–CPT mapping” and “avoids duplicates through version control.”
- Must not remove or hide historical versions; it “maintains historical versions for audit,” so preserving prior versions is required.
- Must not mislabel or suppress the latest version or build status; it “highlights the latest version” and stores build_status(`active` / `update_pending` / `deprecated`), so incorrect version/status changes would undermine discovery and auditability.
- Must not index policies that have not been produced by Policy Studio, assembled, and certified; the source states “While the Assembler creates individual policy packages and it gets certified by the certification agent, then Release to Production Agent indexes them.”
- Must not alter policy metadata in ways that break discovery or filtering, including payer name, archetype, state, CPT/PLA codes, policy ID, title, version, last updated date, or build_status; these fields are the basis for “policy discovery” and filtering by “payer, state, CPT codes, version, and date.”
- Must not change or corrupt links to policy artifacts; downstream users and systems rely on “links to policy artifacts (JSON, markdown, HTML, and source summaries)” to “discover, access, and consume policy data.”
- Must not bypass the index update process when policies are modified; the source says it “updates the index whenever policies are modified,” so stale or skipped updates are prohibited.


## Connections

### 25. Declared Endpoints

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Every external system, API, or service this agent connects to. No undeclared connections are permitted at runtime.

| Target | Protocol | Operations | Trust Level | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| Policy Studio / Assembler / certification agent -> Release to Production Agent \| Policy Index Table | not specified in source | indexes certified policy packages into a structured Policy Index Table; updates the index whenever policies are modified; stores policy metadata (payer name, archetype, state, CPT/PLA codes, policy ID, title, version, last updated date, build_status, links to policy artifacts: JSON, markdown, HTML, source summaries) | trusted-internal | not specified in source | active |
| Users -> Release to Production Agent \| Policy Index Table / policy discovery layer | not specified in source | query and filter policies by payer, state, CPT codes, version, and date; look up which policies exist for a payer and which CPT codes are covered; access policy links and metadata | trusted-internal | not specified in source | active |
| Downstream systems (PA Submission, analytics, PA denial management, PA Appeal) -> Release to Production Agent \| Policy Index Table / policy links and metadata | not specified in source | retrieve policy links and metadata for PA workflows and analytics | trusted-internal | not specified in source | active |

### 26. Auth Boundaries

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Authentication and authorization mechanisms for each declared connection. How credentials are stored, transmitted, and rotated.

| Connection | Auth Mechanism | Permissions | Credential Scope |
| --- | --- | --- | --- |
| Internal Knowledge Base | internal-token | Read-only search and retrieval | Scoped to knowledge base read operations |
| External Source API | api-key | Search and retrieve only | Scoped to specific data endpoints |

### 27. Trust Classification

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Classification of each connected system by trust level: internal-trusted, internal-untrusted, external-verified, external-unverified.

| Connection | Trust Level | Rationale | Validation Posture |
| --- | --- | --- | --- |
| Policy Studio | internal-trusted | The agent maintains a repository of policies generated by Policy Studio and indexes them after certification; this is an internal upstream system in the same policy-generation flow. | Light validation: verify expected policy package metadata and indexable fields before ingestion. |
| Assembler | internal-trusted | The source says 'the Assembler creates individual policy packages' and then 'it gets certified by the certification agent, then Release to Production Agent indexes them,' placing Assembler in the internal policy production pipeline. | Light validation: check package structure and required metadata for indexing. |
| certification agent | internal-trusted | The source explicitly states policy packages 'get certified by the certification agent' before indexing, indicating an internal trusted control point in the same workflow. | Light validation: accept certified packages and verify certification-related metadata/status. |
| users | external-unverified | The agent is a 'policy discovery layer' for end users who 'quickly identify available policies' and look up policy information; the document does not describe these users as authenticated or within the same security boundary. | Strict input checking: validate all query/filter parameters such as payer, state, CPT codes, version, and date. |
| PA teams | external-unverified | PA teams are described as consumers who 'can directly navigate to relevant policies for submission preparation'; the source does not state they are internal trusted systems or authenticated actors. | Strict input checking: validate requested policy lookups and returned metadata. |
| PA Submission | external-unverified | The document lists 'Downstream systems (e.g., PA Submission, analytics, PA denial management, PA Appeal)' that retrieve policy links and metadata, but provides no trust boundary or verification details. | Strict input checking: validate all retrieved policy links and metadata before use. |
| analytics | external-unverified | Analytics is named as a downstream system that can 'systematically retrieve policy links and metadata,' but the source gives no indication of trust level or security boundary. | Strict input checking: validate query inputs and returned policy metadata. |
| PA denial management | external-unverified | PA denial management is listed among downstream systems that consume policy links and metadata; the document does not specify it as trusted or verified. | Strict input checking: validate policy identifiers, links, and metadata fields. |
| PA Appeal | external-unverified | PA Appeal is included in the list of downstream systems that retrieve policy links and metadata, but the source does not provide any basis for treating it as trusted or verified. | Strict input checking: validate policy references and metadata before consumption. |

### 28. Connection Policy

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** Rules governing how connections are established, maintained, and recovered. Covers timeouts, retries, circuit breakers, and fallback behaviour.

static-only


## Governance

### 29. Change Authority

_(mandatory · owner: product-leader · responsible: product-manager)_

**Definition.** Who has the right to approve changes to this agent's definition. An organisational accountability decision, not a technical one.

- Mission/Trust changes to the “Release to Production Agent” definition: Product Leader sign-off
- Architecture changes to the “centralised, queryable repository,” “structured Policy Index Table,” indexing logic, version control, or filtering capabilities: Architect review + Product Leader awareness
- Implementation changes to metadata fields, links to policy artifacts, build_status values (`active` / `update_pending` / `deprecated`), or peer-level operational details: Product Engineer peer review

### 30. Compliance Bindings

_(conditional · owner: product-leader · responsible: product-manager)_

**Definition.** Every regulatory and organisational policy that applies to this agent. Declares what constraints exist; Architect determines how to satisfy them.

| Regulation | Applies | Requirement |
| --- | --- | --- |
| Internal policy: Policy Studio / certification / release indexing workflow | true | Only index policy packages after the Assembler creates individual policy packages and they are certified by the certification agent; then Release to Production Agent indexes them into a structured Policy Index Table. |
| Internal policy: Unique payer–CPT mapping | true | Ensure unique payer–CPT mapping and avoid duplicates through version control. |
| Internal policy: Version control and historical retention | true | Avoid duplicates through version control, highlight the latest version, and maintain historical versions for audit. |
| Internal policy: Index freshness on modification | true | Update the index whenever policies are modified. |
| Internal policy: Policy metadata completeness | true | Store key metadata for each policy including payer name, archetype, state, CPT/PLA codes, policy ID, title, version, last updated date, build_status (active / update_pending / deprecated), and links to policy artifacts (JSON, markdown, HTML, and source summaries). |
| Internal policy: Policy discovery and retrieval support | true | Support filtering by payer, state, CPT codes, version, and date, and provide a centralised, queryable repository for users and downstream systems to discover, access, and consume policy data for PA workflows and analytics. |

### 31. Dependency Registry

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** All upstream and downstream agents, services, and data sources this agent depends on or feeds into.

| Name | Type | Purpose | Fallback |
| --- | --- | --- | --- |
| Policy Studio / Assembler | agent | Creates individual policy packages that Release to Production Agent indexes into the Policy Index Table. | hard |
| certification agent | agent | Certifies policy packages before Release to Production Agent indexes them. | hard |
| Policy Index Table | data_store | Centralised, queryable repository of all policies generated by Policy Studio; stores policy metadata and links to policy artifacts. | hard |
| policy artifacts (JSON, markdown, HTML, and source summaries) | data_source | Linked artifacts stored per policy for discovery and access by users and downstream systems. | hard |
| policy metadata (payer name, archetype, state, CPT/PLA codes, policy ID, title, version, last updated date, build_status) | data_source | Metadata indexed for filtering, unique payer–CPT mapping, version control, and audit. | hard |
| users | downstream_consumer | End users look up which policies exist for a payer and which CPT codes are covered. | soft |
| PA teams | downstream_consumer | Directly navigate to relevant policies for submission preparation. | soft |
| PA Submission | downstream_system | Systematically retrieves policy links and metadata for PA workflows. | soft |
| analytics | downstream_system | Retrieves policy links and metadata for analytics use cases. | soft |
| PA denial management | downstream_system | Retrieves policy links and metadata for denial management workflows. | soft |
| PA Appeal | downstream_system | Retrieves policy links and metadata for appeal workflows. | soft |

### 32. Auditability

_(mandatory · owner: architect · responsible: product-engineer)_

**Definition.** What must be logged, retained, and made available for audit: both technical execution logs and business-level decision trails.

- **What must be logged**
  - Indexing and update events for the **Policy Index Table** whenever “policies are modified.”
  - Policy-level metadata changes for each indexed policy, including: **payer name, archetype, state, CPT/PLA codes, policy ID, title, version, last updated date, build_status (`active` / `update_pending` / `deprecated`), and links to policy artifacts (JSON, markdown, HTML, and source summaries)**.
  - Version-control actions that “avoid duplicates,” “highlight the latest version,” and “maintain historical versions for audit.”
  - Query/filter actions against the repository when users or downstream systems “support filtering by payer, state, CPT codes, version, and date,” so the audit trail can show what policy set was surfaced.

- **Log granularity**
  - Record audit entries at the **policy record level** and **version level**, not at the content level of the policy artifacts.
  - Each audit entry should identify the affected policy by **policy ID** and include the changed metadata fields and resulting **build_status**.
  - Preserve the historical sequence of versions so auditors can reconstruct how the “latest version” was determined and when older versions became **deprecated** or **update_pending**.

- **Retention**
  - Retain **historical versions for audit** as explicitly required by the source.
  - Retain the associated index-change audit trail for as long as the historical policy version is retained, so the repository remains a “centralised, queryable repository” with auditability across policy updates.
  - The source does **not** specify a numeric retention period.

- **Access controls on audit records**
  - Audit records should be available to users and systems that need to verify policy discovery and retrieval, but access should be limited to the audit trail for the **Policy Index Table** and not to the underlying policy content beyond the stored links and metadata.
  - The source only states that the repository is “queryable” and that downstream systems can “systematically retrieve policy links and metadata”; it does not define role-based permissions or approval workflows.

- **Process for responding to audit requests**
  - Use the **Policy Index Table** and its historical versions to answer requests about:
    - which policies existed for a payer,
    - which CPT/PLA codes were covered,
    - which version was active or deprecated at a given time,
    - and what metadata was indexed for a specific policy ID.
  - Provide the indexed metadata and version history, plus links to the relevant policy artifacts (JSON, markdown, HTML, and source summaries) when needed.
  - The source does not define a formal audit-request SLA, escalation path, or request intake process.


## Contract Boundaries

### 33. Input Validation

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** What inputs are valid from a product perspective: acceptable formats, value ranges, and edge cases the agent supports. Product Engineer implements the checks.

- Accepts policy records generated by Policy Studio and certified by the certification agent for indexing into the “Policy Index Table.”
- Required metadata fields supported by the agent:
  - payer name
  - archetype
  - state
  - CPT/PLA codes
  - policy ID
  - title
  - version
  - last updated date
  - build_status
  - links to policy artifacts: JSON, markdown, HTML, and source summaries
- Supported `build_status` values are exactly: `active`, `update_pending`, `deprecated`.
- Supports policy updates and historical versions; the agent “avoids duplicates through version control” and “maintains historical versions for audit.”
- Supports filtering inputs by:
  - payer
  - state
  - CPT codes
  - version
  - date
- Valid input edge cases explicitly supported by the source:
  - multiple policies for the same payer are allowed only when version control preserves uniqueness of the payer–CPT mapping
  - latest version should be identifiable among historical versions
- Invalid inputs / polite rejection:
  - duplicate payer–CPT mappings that would violate “unique payer–CPT mapping”
  - unsupported `build_status` values outside `active`, `update_pending`, `deprecated`
  - policy records missing the metadata needed to populate the Policy Index Table
- User-facing invalid input message:
  - “Unable to index this policy record because it does not match the Policy Index Table contract (required metadata missing, unsupported build_status, or duplicate payer–CPT mapping).”

### 34. Source Constraints

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** Which input sources the product supports and which are explicitly out of scope. A product scoping decision, not a technical filter.

- Supported input source: policies generated by Policy Studio, specifically the individual policy packages created by the Assembler and certified by the certification agent, which are then indexed by the Release to Production Agent into the Policy Index Table.
- Supported content types/artifacts: policy metadata and links to policy artifacts, including JSON, markdown, HTML, and source summaries.
- In scope from a product perspective: updates to the index whenever policies are modified, so the repository reflects the latest version and maintains historical versions for audit.
- Out of scope / unsupported sources: no other input origins are described in the source. The document does not state support for direct user uploads, manual entry, or direct API calls to this agent.
- User-facing behavior for unsupported sources: NOT_IN_SOURCE

### 35. Output Schema

_(mandatory · owner: product-engineer · responsible: architect)_

**Definition.** Exact structure, format, and content requirements for every output this agent produces. Downstream systems depend on this contract.

- **Output Schema:** NOT_IN_SOURCE

### 36. Rejection Rules

_(mandatory · owner: product-manager · responsible: product-engineer)_

**Definition.** How and when the agent declines to produce output. Defines the user experience of rejection: what the user sees, why, and what they can do next.

- Reject requests that are not about policy discovery or index retrieval, because the agent is defined as a “policy discovery layer” and a “centralised, queryable repository of all policies generated by Policy Studio.”
  - User sees: a refusal that the agent cannot perform the requested action.
  - Why: the agent’s scope is to “index[] them into a structured Policy Index Table” and “support[] filtering by payer, state, CPT codes, version, and date.”
  - Recovery path: ask the user to reframe the request around looking up policies, payer, state, CPT/PLA codes, version, date, or policy links/metadata.

- Reject requests for policy content that is not represented in the indexed metadata/artifacts described in the source.
  - User sees: a message that the requested information is unavailable in the Policy Index Table.
  - Why: the source only states storage of “key metadata including payer name, archetype, state, CPT/PLA codes, policy ID, title, version, last updated date, build_status(`active` / `update_pending` / `deprecated`) and links to policy artifacts (JSON, markdown, HTML, and source summaries).”
  - Recovery path: direct the user to available fields or artifact links.

- Reject requests that would require bypassing the index’s versioning and uniqueness rules.
  - User sees: a message that duplicate or conflicting payer–CPT entries cannot be produced as a single authoritative result.
  - Why: the agent “ensures unique payer–CPT mapping, avoids duplicates through version control, highlights the latest version, and maintains historical versions for audit.”
  - Recovery path: present the latest version and, if relevant, historical versions for audit instead of duplicating entries.

- Reject requests for unsupported filters or outputs outside the documented filters.
  - User sees: a message that only payer, state, CPT codes, version, and date filters are supported.
  - Why: the source explicitly says it “supports filtering by payer, state, CPT codes, version, and date.”
  - Recovery path: ask the user to choose one or more of those supported filters.

- Reject requests when the policy has not been indexed yet or is not available in the repository.
  - User sees: a message that no matching policy was found in the centralised repository.
  - Why: the agent only indexes policies “whenever policies are modified” after the Assembler and certification agent steps.
  - Recovery path: ask the user to retry after indexing or provide a different payer/CPT/state/version/date combination.
