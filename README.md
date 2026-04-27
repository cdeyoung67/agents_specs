# Policy Studio — Developer build kit

This ZIP is everything you need to build the **Policy Studio** and its 10 sub-agents at gold-standard quality. Read this README top-to-bottom **once**, then keep it open while you implement.

> **TL;DR.** The package format encodes a *protocol*, not just docs. If you follow the protocol — point your LLM at the right `SKILL.md`, give it the input, validate the output against the supplied schema — you should reproduce the hand-graded sample on the first run. If you don't, the troubleshooting section at the bottom tells you exactly which step you skipped.

---

## What's in the box

```
./
├── README.md            ← this file
├── manifest.json        ← machine-readable list of packages
└── packages/
    policy-studio/   ← orchestrator root
        a-assembler/   ← sub-agent
        assembler-validator-mdash-package-and-verify/   ← sub-agent
        b-validator-automated-no-human-touch/   ← sub-agent
        b-when-the-agent-can-t-find-something/   ← sub-agent
        certification-agent-operational-readiness-human-validated/   ← sub-agent
        payer-intelligence-agent-aka-input-agent/   ← sub-agent
        policy-update-agent/   ← sub-agent
        release-to-production-agent/   ← sub-agent
        research-agent-mdash-build-the-policy/   ← sub-agent
        setup-agent/   ← sub-agent
```

Every package under `packages/<slug>/` follows the same three-tier shape:

- **Tier 1 — `SKILL.md`** (~200–400 lines). Always loaded. The router; tells the agent which file to open for each subtask, the source-policy rules, the input fields it must consume, and the output shape it must produce.
- **Tier 2 — `docs/*.md`, `diagrams/*.png`**. Loaded on demand. PRD, architecture, agent_graph, implementation_plan, tool_descriptions, trust, judge, improve.
- **Tier 3 — `schemas/`, `reference/`, `templates/`**. Loaded for codegen + validation. JSON-Schema input/output contracts, sample input + gold-standard output, LangGraph node + tool boilerplate.

If you're new to the format, open [`packages/policy-studio/SKILL.md`](packages/policy-studio/SKILL.md) right now and skim its hard-contract section — that is the single source of truth for what "high quality" means here.

---

## 1. Setup (60 seconds)

### Option A — Claude Code (recommended)

```bash
# 1. Unzip into a working directory next to your project.
unzip policy-studio-tree-skill-packages-*.zip -d ~/skills/

# 2. Start a Claude Code session with the orchestrator's SKILL.md as context.
claude --skill ~/skills/packages/policy-studio --add-dir ~/skills/packages

# 3. (Optional) install the JSON Schema validator the playbook will call.
npm install -g ajv-cli
```

Claude Code natively understands the `SKILL.md` router pattern — it will read the router first, then traverse to `docs/`, `schemas/`, and `reference/` only when its current subtask needs them.

### Option B — Cursor

Drop a one-line shim into your project so Cursor's agent attaches the orchestrator's `SKILL.md` whenever you work in the relevant folder:

```mdc
# .cursor/rules/policy-studio.mdc
---
description: Policy Studio skill package (router)
globs: apps/**/services/**, **/agents/**
alwaysApply: false
---

Follow the skill package at @packages/policy-studio/SKILL.md.
When asked to work on this agent you MUST: load SKILL.md first, then validate inputs against schemas/input_schema.json, then validate outputs against schemas/output_schema.json before returning.
```

You can also `@`-mention any package directly in chat (e.g. `@packages/policy-studio`) to attach the whole tree as context for one turn.

### Option C — generic LLM (Cline, Continue, Aider, raw API)

Paste the orchestrator's `SKILL.md` into the system prompt verbatim, then send the input payload. Every other file is referenced by relative path — the agent will request the ones it needs.

---

## 2. Step-by-step build workflow

Build the orchestrator **after** its sub-agents — that way each sub-agent's output schema is already proven before the orchestrator tries to wire it up. Recommended order:

1. **Build [`a-assembler`](packages/a-assembler/SKILL.md)** — sub-agent.
2. **Build [`assembler-validator-mdash-package-and-verify`](packages/assembler-validator-mdash-package-and-verify/SKILL.md)** — sub-agent.
3. **Build [`b-validator-automated-no-human-touch`](packages/b-validator-automated-no-human-touch/SKILL.md)** — sub-agent.
4. **Build [`b-when-the-agent-can-t-find-something`](packages/b-when-the-agent-can-t-find-something/SKILL.md)** — sub-agent.
5. **Build [`certification-agent-operational-readiness-human-validated`](packages/certification-agent-operational-readiness-human-validated/SKILL.md)** — sub-agent.
6. **Build [`payer-intelligence-agent-aka-input-agent`](packages/payer-intelligence-agent-aka-input-agent/SKILL.md)** — sub-agent.
7. **Build [`policy-update-agent`](packages/policy-update-agent/SKILL.md)** — sub-agent.
8. **Build [`release-to-production-agent`](packages/release-to-production-agent/SKILL.md)** — sub-agent.
9. **Build [`research-agent-mdash-build-the-policy`](packages/research-agent-mdash-build-the-policy/SKILL.md)** — sub-agent.
10. **Build [`setup-agent`](packages/setup-agent/SKILL.md)** — sub-agent.
11. **Build [`policy-studio`](packages/policy-studio/SKILL.md)** — the orchestrator that delegates to the sub-agents above.
12. **Run the orchestrator end-to-end** against `packages/policy-studio/reference/sample_input.json` and diff the result against `reference/sample_output.json`.

Inside each package, the loop is the same:

1. Open `SKILL.md`. Read the **Hard contract** and **Required input consumption** sections — these list the fields you cannot skip.
2. Open `reference/sample_output.json`. That's your quality bar; every section your agent emits should match its shape and richness.
3. Open `docs/agent_graph.md` (if present) for the LangGraph node/edge layout and `docs/implementation_plan.md` for the build sequence.
4. Use `templates/node_template.py` and `templates/tool_template.py` as scaffolding — they encode the tagging and error-handling conventions the validator expects.
5. Run the agent against `reference/sample_input.json`. Validate the output against `schemas/output_schema.json` (`ajv validate -s schemas/output_schema.json -d output.json`). Iterate until it passes.
6. Run the replay scenario in `tests/replay/` (when present). It encodes the acceptance gate that the original failure was triaged against.

---

## 3. Prompt examples → see [`RUN.md`](RUN.md) and [`prompts/`](prompts/)

The two paste-ready autonomous prompts (Phase 1 roleplay+test, Phase 2 LangGraph scaffold) live at the bundle root in [`RUN.md`](RUN.md), with full long-form versions in [`prompts/phase1-roleplay-test.md`](prompts/phase1-roleplay-test.md) and [`prompts/phase2-scaffold-langgraph.md`](prompts/phase2-scaffold-langgraph.md).

If you need lower-level interactive prompts (orient the agent, run one section, diff against gold, scaffold a single node, debug a low-quality run), open the per-package [`packages/policy-studio/SKILL.md`](packages/policy-studio/SKILL.md) — its **Hard contract** + **Per-section playbook** sections give you everything you need to construct ad-hoc prompts.

---

## 4. "Is the output good enough?" checklist

Run this checklist against every production run, not just the sample:

- [ ] Output JSON validates against `schemas/output_schema.json` (use `ajv` or equivalent).
- [ ] Every section listed in SKILL.md's hard contract is present and non-null at the section level.
- [ ] Section-level minimums hit (see SKILL.md — e.g. ≥3 medical-necessity criteria, ≥1 federal + ≥1 state mandate).
- [ ] Every retrieved source has a matching `citations[]` row with `id`, `access_method`, `data_confidence`.
- [ ] Every input field listed in SKILL.md's "Required input consumption" section is reflected somewhere in the output.
- [ ] Tier-3 inferences carry the `[data_confidence: inferred]` tag inline.
- [ ] `data_quality.research_gaps[]` lists every section you couldn't fully fill, with a reason.
- [ ] `data_quality.overall_confidence` is honest (don't inflate it; the validator will catch you).

If all eight pass, the run is acceptance-gate ready. If any fail, see § 5 below.

---

## 5. Troubleshooting → run Phase 1

Every common failure mode (validator-wrapper-shape outputs, empty sections, unconsumed input fields, missing federal/state mandates, premature quarantine) is detected automatically by **Phase 1** in [`RUN.md`](RUN.md). Run it first; the resulting `quality-report.md` will name the failure mode per agent and point you at the SKILL.md section that fixes it. Don't hand-debug from this README — the report is more accurate and faster than guessing from symptoms.

Per-symptom diagnostic prompts (used internally by Phase 1) live in [`prompts/phase1-roleplay-test.md`](prompts/phase1-roleplay-test.md) — paste those if you need to debug a single agent in isolation.

---

## 6. How the orchestrator wires to its sub-agents

`policy-studio` orchestrates the following sub-agents. Each is a self-contained skill package — build them in isolation first, then wire them in:

| Sub-agent | Package | Species | When the orchestrator calls it |
| --- | --- | --- | --- |
| a. Assembler | [`packages/a-assembler/`](packages/a-assembler/SKILL.md) | `semi-dark-factory` | Direct child — invoked from orchestrator's main loop. |
| Assembler + Validator &mdash; "Package and verify" | [`packages/assembler-validator-mdash-package-and-verify/`](packages/assembler-validator-mdash-package-and-verify/SKILL.md) | `semi-dark-factory` | Direct child — invoked from orchestrator's main loop. |
| b. Validator - [Automated - no human touch] | [`packages/b-validator-automated-no-human-touch/`](packages/b-validator-automated-no-human-touch/SKILL.md) | `curation` | Direct child — invoked from orchestrator's main loop. |
| b. When the Agent Can't Find Something | [`packages/b-when-the-agent-can-t-find-something/`](packages/b-when-the-agent-can-t-find-something/SKILL.md) | `curation` | Direct child — invoked from orchestrator's main loop. |
| Certification Agent - Operational Readiness. Human Validated | [`packages/certification-agent-operational-readiness-human-validated/`](packages/certification-agent-operational-readiness-human-validated/SKILL.md) | `semi-dark-factory` | Direct child — invoked from orchestrator's main loop. |
| Payer Intelligence Agent aka Input Agent | [`packages/payer-intelligence-agent-aka-input-agent/`](packages/payer-intelligence-agent-aka-input-agent/SKILL.md) | `orchestration` | Direct child — invoked from orchestrator's main loop. |
| Policy Update Agent | [`packages/policy-update-agent/`](packages/policy-update-agent/SKILL.md) | `discover` | Direct child — invoked from orchestrator's main loop. |
| Release to Production Agent | [`packages/release-to-production-agent/`](packages/release-to-production-agent/SKILL.md) | `discover` | Direct child — invoked from orchestrator's main loop. |
| Research Agent &mdash; "Build the policy" | [`packages/research-agent-mdash-build-the-policy/`](packages/research-agent-mdash-build-the-policy/SKILL.md) | `discover` | Direct child — invoked from orchestrator's main loop. |
| Setup Agent | [`packages/setup-agent/`](packages/setup-agent/SKILL.md) | `curation` | Direct child — invoked from orchestrator's main loop. |

**Wiring contract:** the sub-agent's `schemas/output_schema.json` IS the contract the orchestrator depends on. If you change a sub-agent's output, regenerate this bundle and re-run the orchestrator's replay test before merging.

---

## 7. Promoting your work back into the source-of-truth repo

When you're happy with the result, the `packages/` layout in this ZIP is byte-compatible with the [`enso-skill-packages`](https://github.com/) repo. Drop the directories in over the top of `enso-skill-packages/packages/` — the regen pipeline's `.skill-package-keep` files will preserve your hand-tuned content (templates, reference JSON, agent_graph, implementation_plan, .mmd diagrams, replay tests) on the next nightly regeneration.

Do **not** edit the auto-generated content (`SKILL.md`, `docs/PRD.md`, `docs/tool_descriptions.md`, etc.) directly in `enso-skill-packages` — those flow from the agent definition in architecture-site. If you need to change them, update the agent definition there and trigger a regen.

---

## 8. Manifest

See [`manifest.json`](manifest.json) for the machine-readable list of every package in this bundle (agent_id, parent_id, depth, file_count, render flags). Useful when you need to script cross-package operations.

Quick view:

| Slug | Name | Species | Depth | Parent |
| --- | --- | --- | --- | --- |
| `policy-studio` | Policy Studio | `semi-dark-factory` | 0 | `—` |
| `a-assembler` | a. Assembler | `semi-dark-factory` | 1 | `policy-studio` |
| `assembler-validator-mdash-package-and-verify` | Assembler + Validator &mdash; "Package and verify" | `semi-dark-factory` | 1 | `policy-studio` |
| `b-validator-automated-no-human-touch` | b. Validator - [Automated - no human touch] | `curation` | 1 | `policy-studio` |
| `b-when-the-agent-can-t-find-something` | b. When the Agent Can't Find Something | `curation` | 1 | `policy-studio` |
| `certification-agent-operational-readiness-human-validated` | Certification Agent - Operational Readiness. Human Validated | `semi-dark-factory` | 1 | `policy-studio` |
| `payer-intelligence-agent-aka-input-agent` | Payer Intelligence Agent aka Input Agent | `orchestration` | 1 | `policy-studio` |
| `policy-update-agent` | Policy Update Agent | `discover` | 1 | `policy-studio` |
| `release-to-production-agent` | Release to Production Agent | `discover` | 1 | `policy-studio` |
| `research-agent-mdash-build-the-policy` | Research Agent &mdash; "Build the policy" | `discover` | 1 | `policy-studio` |
| `setup-agent` | Setup Agent | `curation` | 1 | `policy-studio` |

---

_Generated 2026-04-27T15:37:47.339Z from architecture-site. If you spot a gap in this README, fix it in `src/lib/agent-definitions/tree-readme-template.ts` and re-export the bundle._
