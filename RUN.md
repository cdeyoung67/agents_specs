# RUN.md — Policy Studio

This bundle is **one-shot runnable**. After unzipping, you paste two prompts and Claude does the rest. Total bundle: 11 skill packages (the orchestrator plus 10 sub-agents).

> If anything below doesn't work, see [`README.md`](README.md) for the long-form reference. RUN.md is intentionally short.

---

## 1. Setup (60 seconds)

```bash
# 1. Unzip somewhere convenient.
unzip policy-studio-tree-skill-packages-*.zip -d ./build-kit/
cd ./build-kit

# 2. Install the deterministic runner (ajv schema validator + report writer).
cd runner && npm install && cd ..

# 3. Open Claude Code with the orchestrator package as the skill root.
claude --skill ./packages/policy-studio --add-dir .
```

Cursor user? Open the unzipped folder, then `@`-mention `packages/policy-studio` in chat to attach the whole tree as context. The prompts below work identically.

---

## 2. Phase 1 — Roleplay + test (one prompt, ~5–15 minutes)

**Paste this verbatim into Claude Code.** It is the entire prompt — do not edit it. The full version also lives at [`prompts/phase1-roleplay-test.md`](prompts/phase1-roleplay-test.md) so it round-trips cleanly into other tools.

````text
Run Phase 1 of RUN.md from this skill-package bundle.

Open ./prompts/phase1-roleplay-test.md and follow it exactly. When you're done,
the bundle root must contain ./quality-report.md and ./quality-report.json.
Do not ask me for confirmation between sub-agents — work autonomously through the
whole sequence and report at the end.
````

**What happens:** Claude reads every package's `SKILL.md`, roleplays each sub-agent in dependency order against its `reference/sample_input.json`, validates each output against `schemas/output_schema.json` using `runner/validate.mjs`, runs the orchestrator pass last, and writes `quality-report.md` at the bundle root. You do nothing during this — Claude works the whole loop autonomously.

**When it finishes,** open `quality-report.md`. It tells you, per agent: schema-valid? sections populated? required input fields consumed? data_confidence honest? gaps recorded? That is the answer to "is the spec good enough".

---

## 3. First-run bootstrap (read this once)

On the **very first** Phase 1 run for Policy Studio, no hand-graded gold standard exists yet — the bundle ships with `reference/sample_output.placeholder.md` instead of `reference/sample_output.json` for each agent. Phase 1 will:

1. Produce a candidate output for each agent (`outputs/<slug>.json` at the bundle root).
2. Validate each candidate against its `schemas/output_schema.json`.
3. Mark every agent's `gold_standard_status` in the report as `"bootstrapping — first run"`.

Hand-grade the candidates (or have a domain expert do it). Save the graded versions back into the asset registry at `architecture-site/src/lib/agent-definitions/assets/<slug>-skill-assets.ts` (in the `staticFiles[]` array, replacing the `.placeholder.md`). Re-export the bundle. From that run forward, Phase 1 compares each candidate to the captured gold and surfaces real quality deltas.

---

## 4. Phase 2 — Scaffold runnable LangGraph (one prompt, ~15–30 minutes)

Run Phase 2 once Phase 1's quality report is acceptable. It generates Python code for each package mirroring the proven [`planner_agent`](https://github.com/) layout (TypedDict state, async tool functions, linear StateGraph).

**Paste this verbatim into Claude Code:**

````text
Run Phase 2 of RUN.md from this skill-package bundle.

Open ./prompts/phase2-scaffold-langgraph.md and follow it exactly. When you're done,
each package under ./packages/<slug>/ must have an impl/ subfolder containing
state.py, tools/, graphs/, executor.py, pyproject.toml, and tests/test_replay.py.
Do not ask me for confirmation between packages.
````

**What you end up with:** a runnable starter implementation per package. Each one has a replay test (`pytest packages/<slug>/impl/tests/test_replay.py`) that loads the same `sample_input.json` Phase 1 used and asserts the output passes the same validators. Phase 2 doesn't claim production-ready — it claims "it runs, the schemas line up, the replay test executes". Production hardening (real tool implementations, retries, observability) is the developer's job from there.

---

## 5. Bundle map

```
./
├── RUN.md                                ← this file
├── README.md                             ← long-form reference
├── manifest.json                         ← machine-readable package list
├── prompts/
│   ├── phase1-roleplay-test.md           ← full Phase 1 prompt (autonomous)
│   └── phase2-scaffold-langgraph.md      ← full Phase 2 prompt (autonomous)
├── runner/
│   ├── validate.mjs                      ← ajv wrapper (Phase 1 calls this)
│   ├── quality-report-writer.mjs         ← report renderer (Phase 1 calls this)
│   ├── quality-report-schema.json        ← shape Phase 1 writes into
│   └── package.json
└── packages/
    policy-studio/   ← orchestrator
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

---

_Generated 2026-04-27T15:37:47.339Z from architecture-site. If you spot a gap in this RUN.md, fix `src/lib/agent-definitions/run-md-template.ts` and re-export the bundle._
