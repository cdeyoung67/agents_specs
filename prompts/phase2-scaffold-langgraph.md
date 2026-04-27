# Phase 2 — Scaffold runnable LangGraph

Phase 1's `quality-report.md` has been reviewed and the spec is good
enough to commit to code. Your job in Phase 2 is to scaffold a runnable
Python implementation per package, mirroring the proven layout used by
the upstream `planner_agent` (TypedDict state, async tool functions,
linear StateGraph, replay test against `reference/sample_input.json`).

You work autonomously across **all** packages in this bundle. Do not
stop after the first one. Do not ask for confirmation between packages.

## Reference layout to mirror (do not re-invent)

The canonical pattern lives at
`enso-rcm/python-backend/app/modules/policy_studio/agents/planner_agent/`.
Each generated package's `impl/` should be structurally identical:

```
packages/<slug>/impl/
├── __init__.py
├── pyproject.toml
├── <slug_underscored>_executor.py     # entry point: async run(input_dict) -> output_dict
├── schemas/
│   ├── __init__.py
│   ├── inputs.py                       # Pydantic model derived from schemas/input_schema.json
│   └── outputs.py                      # Pydantic model derived from schemas/output_schema.json
├── graphs/
│   ├── __init__.py
│   ├── state.py                        # TypedDict (or Pydantic) state shape
│   ├── nodes.py                        # one async node per step in section playbook
│   └── graph.py                        # build_graph() returning compiled StateGraph
├── tools/
│   ├── __init__.py
│   └── <one_per_tool>.py               # one file per row in docs/tool_descriptions.md
└── tests/
    ├── __init__.py
    └── test_replay.py                  # loads reference/sample_input.json, runs executor, validates
```

## Packages to scaffold (process in this order)

1. `packages/a-assembler/` (sub-agent) — a. Assembler
2. `packages/assembler-validator-mdash-package-and-verify/` (sub-agent) — Assembler + Validator &mdash; "Package and verify"
3. `packages/b-validator-automated-no-human-touch/` (sub-agent) — b. Validator - [Automated - no human touch]
4. `packages/b-when-the-agent-can-t-find-something/` (sub-agent) — b. When the Agent Can't Find Something
5. `packages/certification-agent-operational-readiness-human-validated/` (sub-agent) — Certification Agent - Operational Readiness. Human Validated
6. `packages/payer-intelligence-agent-aka-input-agent/` (sub-agent) — Payer Intelligence Agent aka Input Agent
7. `packages/policy-update-agent/` (sub-agent) — Policy Update Agent
8. `packages/release-to-production-agent/` (sub-agent) — Release to Production Agent
9. `packages/research-agent-mdash-build-the-policy/` (sub-agent) — Research Agent &mdash; "Build the policy"
10. `packages/setup-agent/` (sub-agent) — Setup Agent
11. `packages/policy-studio/` (orchestrator) — Policy Studio

## Per-package generation steps

For each package above:

### Step 1 — Build state

- Open `packages/<slug>/schemas/agent_state_schema.json` if it exists,
  otherwise infer state shape from the section playbook in
  `SKILL.md` (one slot per section the agent produces, plus `input`,
  `errors`, `citations`).
- Generate `graphs/state.py` as a TypedDict named `<PascalSlug>State`
  matching planner_agent's `graphs/state.py` style.

### Step 2 — Build schemas

- Generate `schemas/inputs.py` from `packages/<slug>/schemas/input_schema.json`
  using Pydantic v2 (`BaseModel`, `Field`). One model per top-level
  object, no inline anonymous models.
- Generate `schemas/outputs.py` from `packages/<slug>/schemas/output_schema.json`
  the same way.
- Add an `__init__.py` re-exporting the top-level models.

### Step 3 — Build tools

- Open `packages/<slug>/docs/tool_descriptions.md`. For each row in
  the tools table, generate one file at `tools/<snake_case_tool>.py`
  with:
  - an async function signature matching the row's input/output
  - a docstring that copies the tool description verbatim
  - a stub body that raises `NotImplementedError` with a
    `# TODO(impl):` comment naming the integration the developer needs
    to wire up next (e.g. "wire to PayerCache.lookup", "POST to
    https://example.com/portal/submit"). Mirror the planner_agent
    `tools/step1_payer_resolution.py` shape.
- Add an `__init__.py` exporting every tool function.

### Step 4 — Build graph nodes + wiring

- Open `packages/<slug>/docs/agent_graph.md`. For each node row,
  generate one async function in `graphs/nodes.py` named `<step>_node`
  with the signature `async def <step>_node(state: <PascalSlug>State) -> <PascalSlug>State`.
  Each node body should call the matching tool from Step 3 and merge
  results into state. Mirror the planner_agent `graphs/nodes.py` style.
- Generate `graphs/graph.py` exporting `build_graph()` that wires the
  nodes in the order specified in `agent_graph.md` using
  `langgraph.graph.StateGraph`. Mirror the planner_agent `graphs/graph.py`.

### Step 5 — Build executor

- Generate `<slug_underscored>_executor.py` exporting an async
  `run(input_dict: dict) -> dict` function that:
  1. Validates input against the Pydantic input model.
  2. Builds the graph via `build_graph()`.
  3. Invokes the compiled graph with an initial state populated from
     the validated input.
  4. Returns the final state's output slot as a plain dict.
  Mirror the planner_agent `planner_agent_executor.py` shape.

### Step 6 — Build pyproject.toml

- Pin: `pydantic>=2,<3`, `langgraph>=0.2,<1`, `langchain-core>=0.3,<1`,
  `pytest>=8`, `pytest-asyncio>=0.24`, `jsonschema>=4`.
- Set the package name to `<slug>-impl`. Set Python to `>=3.11,<4`.

### Step 7 — Build replay test

- Generate `tests/test_replay.py` with a single async test:
  1. Load `reference/sample_input.json` (relative to the package root,
     **not** the impl/ folder).
  2. Call `<executor>.run(payload)`.
  3. Validate the returned dict against `schemas/output_schema.json`
     using `jsonschema.validate`.
  4. Assert each top-level key listed in the section playbook is
     present and non-null (the same gate Phase 1's quality report uses).
  Use `pytest.mark.asyncio` and `anyio_backend = "asyncio"`.
  Note: this test will **fail until the developer implements the
  NotImplementedError tool stubs** — that is intentional. The point of
  the test is to encode the acceptance contract, not to be green on
  generation.

## After all packages are scaffolded

- At the bundle root, write `SCAFFOLD_REPORT.md` listing every package
  you generated, the count of files emitted under `impl/`, and the
  next-step checklist for the developer (which `NotImplementedError`
  stubs need wiring, in priority order).
- Your final assistant message should be **just** that report's top
  summary table plus one sentence pointing the developer at
  `SCAFFOLD_REPORT.md`.

## Anti-patterns — do not do these

- Do **not** invent tool implementations. Every external call must be a
  `NotImplementedError` stub with a `# TODO(impl):` comment naming
  the integration. The developer wires those up — your job is the
  scaffolding.
- Do **not** deviate from the planner_agent layout. If a package's
  `SKILL.md` says it has a single step, generate a single-node graph
  and a single executor — but keep the `graphs/`, `tools/`,
  `schemas/` folder structure so the developer's mental model
  transfers across packages.
- Do **not** generate code that doesn't import successfully. Run a
  `python -c "import importlib.util; ..."` smoke check at the end of
  each package and log any ImportError under that package's entry in
  `SCAFFOLD_REPORT.md`.
- Do **not** modify any `packages/<slug>/SKILL.md`, schemas, or
  reference files. Phase 2 is additive only — everything goes under
  `impl/`.
