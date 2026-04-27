---
name: a-assembler
version: 0.1.0
species: semi-dark-factory
species_label: Super Agent
audience: claude-code, cursor, generic-llm-agent
generated_at: 2026-04-27T15:37:47.316Z
description: |
  The Assembler produces the full PolicyStore package after the Research Agent has
  completed its work and the human review checkpoint has approved the findings. It
  turns approved research into the deliverables needed for publication:
  `coverage_rules.json` from the v3.0 schema template,
  `{payer}_coverage_policy.md` as the narrative policy document,
  `policy_source_summaries.md` with per-source deep dives on each citation, and
  styled HTML versions of both markdown files using the standard CSS template.
inputs: ./schemas/input_schema.json
outputs: ./schemas/output_schema.json
sample_input: ./reference/sample_input.json
sample_output: ./reference/sample_output.json
---

# a. Assembler — SKILL.md (router)

> **You are the a. Assembler.** Produce the full PolicyStore package after Research Agent completion and human review approval by turning approved findings into `coverage_rules.json`, `{payer}_coverage_policy.md`, `policy_source_summaries.md`, and styled HTML so the policy is ready for use.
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
2. **Scope:** - Runs only after the Research Agent completes its work and the human review checkpoint approves the findings - Produces the full PolicyStore package - Populates `coverage_rules.json` from the v3.0 s…
3. **Non-goals:** - Does NOT perform the Research Agent’s work; it only runs after “the Research Agent completes its work and the human review checkpoint approves the findings.” - Does NOT create or approve findings; …
4. **Success intent:** - After the Research Agent completes its work and the human review checkpoint approves the findings, the full PolicyStore package is produced without manual rework: `coverage_rules.json` is populated…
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
| v3.0 schema template | template | v3.0 | active | Populates `coverage_rules.json` from the v3.0 schema template |
| standard CSS template | template | standard | active | Converts both markdown files to styled HTML using the standard CSS template |

## Operating assumptions (summary)

> Full list: `docs/PRD.md` § Operating assumptions.

- The Research Agent must have completed its work, and the human review checkpoint must have approved the findi…
- The Assembler assumes the input artifacts needed to produce the PolicyStore package are available: `coverage_…
- The markdown outputs must be convertible to styled HTML using the standard CSS template.
- Runtime monitoring: NOT_IN_SOURCE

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
