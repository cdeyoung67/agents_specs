# runner/

Deterministic helper scripts shipped inside an orchestrator + sub-agents
skill-package bundle. Phase 1 of `RUN.md` calls these so that schema
validation and report rendering stay out of the LLM session.

## Setup

```bash
cd runner && npm install
```

Requires Node 18+. `ajv` is the only runtime dependency.

## Scripts

- `node validate.mjs <schema.json> <output.json>` — exits 0 on valid,
  1 with a JSON diagnostic on stderr when invalid, 2 on usage errors.
- `node quality-report-writer.mjs <quality-report.json>` — emits the
  human-readable markdown report on stdout.

You should not need to run these by hand. Phase 1 of the operator
prompt invokes them automatically.
