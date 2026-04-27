---
name: b-when-the-agent-can-t-find-something
version: 0.1.0
species: curation
species_label: Curation
audience: claude-code, cursor, generic-llm-agent
generated_at: 2026-04-27T15:37:47.324Z
description: |
  This agent handles cases where a critical source is “behind a paywall or
  unreadable” and cannot be found. Its purpose is to protect PA quality by marking
  the missing source as `data_confidence: "not_found"`, adding the issue to
  `research_gaps` with `impact: "high"` and `affects_pa_submission: true`, and
  suggesting a manual next step such as “Request eviCore criteria doc from plan
  provider relations.” It exists to ensure the agent “does not fabricate criteria
  from partial information” when the needed guideline cannot be accessed.
inputs: ./schemas/input_schema.json
outputs: ./schemas/output_schema.json
sample_input: ./reference/sample_input.json
sample_output: ./reference/sample_output.json
---

# b. When the Agent Can't Find Something — SKILL.md (router)

> **You are the b. When the Agent Can't Find Something.** Ensure critical source gaps are surfaced as high-impact research gaps with a manual next step so prior authorization submissions are not delayed by missing or unreadable criteria, and never fabricate criteria from partial information.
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
2. **Scope:** - Handles cases where a critical source is “behind a paywall or unreadable” - Applies when the agent cannot find a critical source such as a “UM vendor guideline PDF” - Covers the workflow stage of m…
3. **Non-goals:** - Does NOT fabricate criteria from partial information when a critical source is behind a paywall or unreadable. - Does NOT resolve the missing source itself; instead it tags `data_confidence: "not_f…
4. **Success intent:** When a critical source is behind a paywall or unreadable, the agent correctly marks it `data_confidence: "not_found"`, adds it to `research_gaps` with `impact: "high"` and `affects_pa_submission: tru…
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
| Research gaps tracker | data management | unknown | active | Adds unreadable or paywalled critical sources to research_gaps with impact: "high" and affects_pa_submission: true when  |
| Data confidence tagger | data quality | unknown | active | Tags critical sources as data_confidence: "not_found" when a source is behind a paywall or unreadable. |
| Manual action suggester | workflow | unknown | active | Suggests a manual action such as "Request eviCore criteria doc from plan provider relations" when a critical source cann |
| Criteria fabrication guard | validation | unknown | active | Prevents the agent from fabricating criteria from partial information. |

## Operating assumptions (summary)

> Full list: `docs/PRD.md` § Operating assumptions.

- Critical source documents may be “behind a paywall or unreadable”; when that happens, the agent must treat th…
- The agent assumes it can detect when a source is not accessible/readable and then:
- - tag `data_confidence: "not_found"`
- - add the item to `research_gaps` with `impact: "high"` and `affects_pa_submission: true`
- - suggest a manual action such as “Request eviCore criteria doc from plan provider relations”
- The agent assumes partial information is insufficient for criteria generation; it must “not fabricate criteri…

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
