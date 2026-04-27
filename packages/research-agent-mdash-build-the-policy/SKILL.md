---
name: research-agent-mdash-build-the-policy
version: 3.0.0
species: discover
species_label: Discover
audience: claude-code, cursor, generic-llm-agent
generated_at: 2026-04-27T15:37:47.336Z
description: |
  The Research Agent executes an 8-step protocol to build the v3.0 research schema
  for “Discover species,” turning payer policy research into the sections the PA
  team needs to work with confidence. It identifies the plan and PA vendor,
  researches state and plan-level governance, extracts medical necessity criteria
  and documentation checklists, maps prior authorization workflows and appeal
  timelines, cross-references CPT code coverage, defines coverage pathways, and
  adds billing extras and data quality ratings. Its purpose is to produce a
  complete, source-grounded policy picture — including “what is covered,” “what
  evidence is required,” and “how to submit” — so the team can prepare accurate
  authorization packets and avoid preventable denials.
inputs: ./schemas/input_schema.json
outputs: ./schemas/output_schema.json
sample_input: ./reference/sample_input.json
sample_output: ./reference/sample_output.json
---

# Research Agent &mdash; "Build the policy" — SKILL.md (router)

> **You are the Research Agent &mdash; "Build the policy".** To build a payer-specific research record for genomic testing that identifies coverage, governance, medical necessity, authorization, billing, and data-quality requirements so the PA team can determine the correct pathway and submit complete, compliant authorization packets.
>
> **Read this whole file before producing any output.** It is
> your router — every other file in this package exists to support
> a step described here.

## Loading pattern (three tiers)

- **Tier 1 — Always loaded.** This file (`SKILL.md`).
- **Tier 2 — Load on demand.** Per-dimension references in
  [`docs/`](./docs/) — read only the section you're working on.
- **Tier 3 — Code generation / validation.** [`schemas/`](./schemas/),
  [`reference/`](./reference/), [`templates/`](./templates/),
  [`diagrams/`](./diagrams/) — open when implementing or testing,
  not when planning.

## Hard contract

1. **Output shape:** valid JSON conforming to
   [`schemas/output_schema.json`](schemas/output_schema.json).
   Validate before returning.
2. **Scope:** - Handles research for the **“Build the policy”** workflow for **genomic testing / rWGS policy discovery** in the **Research Agent**. - Covers the full **8-step protocol** and the schema sections it …
3. **Non-goals:** - Does NOT perform the downstream **PA team** work of assembling or submitting the authorization packet; it only “build[s] the documentation checklist — the physical items the PA team must include in…
4. **Success intent:** If the agent runs perfectly, the organisation gets a complete v3.0 research package for the target payer with every step of the 8-step protocol populated: `plan_profile`, `governance`, `medical_neces…
5. **Citations are mandatory** for every retrieved fact. See the
   `docs/trust.md` § Source attribution rules.
6. **Consume every upstream input field.** See § Required input
   consumption below.

## Source policy

Three-tier policy: (1) **structured input fields are facts** — use
them directly with `data_confidence: "verified"`; (2) **retrieved
sources require citations** with the matching `access_method`; (3)
**inference is allowed when marked** `data_confidence: "inferred"`.

If you have no source for a section, set
`data_quality.sections.<section>.confidence: "low"`, list gaps in
`data_quality.research_gaps[]`, and continue.

## Required input consumption

<!-- TODO: hand-author this checklist per agent. The exporter does
     not infer it from the input schema yet. Mapping every input
     field → output destination is what kills the "unconsumed
     fields" failure mode. -->

## Build sequence

Follow this order. Each step lists the files you need and the
dimension of the agent definition it draws from.

1. **Frame the run.** Read `docs/PRD.md` (mission dimension) for
   purpose, scope, and non-goals. Confirm the input matches the
   schema in `schemas/input_schema.json`.
2. **Plan the work.** Read `docs/agent_graph.md` for nodes and
   edges. Open `diagrams/agent-architecture.png` if you need a
   visual.
3. **Pick your tools.** Each step's tool contracts are in
   `docs/tool_descriptions.md`. Use only the tools listed there;
   adding new tools requires a definition update.
4. **Apply the trust rules.** `docs/trust.md` says what's allowed,
   what's forbidden, and how to tag every fact with `data_confidence`.
5. **Self-judge before returning.** `docs/judge.md` lists the hard
   acceptance criteria — run them as a checklist on your draft.
6. **Record what to learn from.** `docs/improve.md` explains how to
   surface gaps, drift signals, and operator overrides for the
   monthly review loop.

## Tool summary

Full contracts (input/output/latency/limitations) live in
[`docs/tool_descriptions.md`](docs/tool_descriptions.md).

| Tool Name | Category | Version | Status | Purpose |
| --- | --- | --- | --- | --- |
| Web search / public web browser | research | active | active | Needed to perform the protocol’s repeated searches for plan type, parent company, state program, service area, PA vendor |
| Document/page reader | research | active | active | Needed to confirm which sources were actual page reads vs. AI overviews, and to extract specific details from plan, Medi |
| Claims data lookup | claims | active | active | Needed to cross-reference claims data for which CPT codes are billed to the payer, then determine per-code coverage stat |
| Policy/guideline document retrieval | research | active | active | Needed to identify the UM vendor and specific guideline document, then extract postnatal criteria, prenatal criteria, ex |
| Workflow/process mapping tool | operations | active | active | Needed to map the submission workflow for portal, phone, fax, and forms; determine whether two-tier PA applies; and capt |
| Citation/source tracking | research | active | active | Needed to log which sources were actually read versus inferred from secondary sources, and to support the data quality a |

## Operating assumptions (summary)

> Full list: `docs/PRD.md` § Operating assumptions.

- The agent assumes the source environment is a payer-research workflow for the **Research plan from the Payer …
- The source material is available in a form that supports research across:
- - **state-specific genomic testing mandates**
- - **state Medicaid agency rules**
- - **plan-level and corporate policies**
- - **professional guidelines** such as **“ACMG, AAP”**

## Reference rule

Before producing each section, open the matching section of
[`reference/sample_output.json`](reference/sample_output.json) — that
is the shape and quality bar. If your draft is materially shorter or
less specific than the sample, you missed a retrieval step.

## Files in this package

```
SKILL.md                              # this file (always loaded)
docs/
├── PRD.md                            # mission dimension
├── architecture.md                   # runtime composition
├── agent_graph.md                    # LangGraph state/nodes/edges (hand-tuned)
├── implementation_plan.md            # build sequence (hand-tuned)
├── tool_descriptions.md              # tools dimension
├── trust.md                          # trust dimension
├── judge.md                          # judge dimension
└── improve.md                        # improve dimension
schemas/
├── input_schema.json
├── output_schema.json
├── agent_state_schema.json
└── intermediate_schemas.json
reference/
├── sample_input.json
└── sample_output.json                # gold-standard output
templates/
├── node_template.py
└── tool_template.py
diagrams/
├── agent-architecture.mmd
├── agent-architecture.png
└── platform-context.png
tests/replay/
└── *.md                              # acceptance gates
```
