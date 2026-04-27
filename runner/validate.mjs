#!/usr/bin/env node
/**
 * runner/validate.mjs
 *
 * Deterministic ajv wrapper used by Phase 1.
 *
 * Usage:
 *   node runner/validate.mjs <schema.json> <output.json>
 *
 * Exits 0 when output.json validates against schema.json. Exits 1 with a
 * structured JSON diagnostic on stderr otherwise. Phase 1 captures both
 * the exit code and the diagnostic into quality-report.json.
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import Ajv from "ajv";
import addFormats from "ajv-formats";

const [, , schemaArg, outputArg] = process.argv;

if (!schemaArg || !outputArg) {
  process.stderr.write(
    JSON.stringify({
      ok: false,
      reason: "usage",
      message: "Usage: node runner/validate.mjs <schema.json> <output.json>",
    }) + "\n"
  );
  process.exit(2);
}

const schemaPath = resolve(schemaArg);
const outputPath = resolve(outputArg);

if (!existsSync(schemaPath)) {
  process.stderr.write(
    JSON.stringify({
      ok: false,
      reason: "schema_missing",
      message: `Schema not found at ${schemaPath}`,
    }) + "\n"
  );
  process.exit(2);
}

if (!existsSync(outputPath)) {
  process.stderr.write(
    JSON.stringify({
      ok: false,
      reason: "output_missing",
      message: `Output not found at ${outputPath}`,
    }) + "\n"
  );
  process.exit(2);
}

let schema;
let output;
try {
  schema = JSON.parse(readFileSync(schemaPath, "utf8"));
} catch (err) {
  process.stderr.write(
    JSON.stringify({
      ok: false,
      reason: "schema_parse_error",
      message: String(err && err.message ? err.message : err),
    }) + "\n"
  );
  process.exit(2);
}

try {
  output = JSON.parse(readFileSync(outputPath, "utf8"));
} catch (err) {
  process.stderr.write(
    JSON.stringify({
      ok: false,
      reason: "output_parse_error",
      message: String(err && err.message ? err.message : err),
    }) + "\n"
  );
  process.exit(2);
}

const ajv = new Ajv({
  allErrors: true,
  strict: false,
  allowUnionTypes: true,
});
addFormats(ajv);

let validate;
try {
  validate = ajv.compile(schema);
} catch (err) {
  process.stderr.write(
    JSON.stringify({
      ok: false,
      reason: "schema_compile_error",
      message: String(err && err.message ? err.message : err),
    }) + "\n"
  );
  process.exit(2);
}

const valid = validate(output);

if (valid) {
  process.stdout.write(
    JSON.stringify({ ok: true, schema: schemaArg, output: outputArg }) + "\n"
  );
  process.exit(0);
}

process.stderr.write(
  JSON.stringify({
    ok: false,
    reason: "schema_validation_failed",
    schema: schemaArg,
    output: outputArg,
    errors: (validate.errors || []).map((e) => ({
      path: e.instancePath || "(root)",
      keyword: e.keyword,
      message: e.message,
      params: e.params,
    })),
  }) + "\n"
);
process.exit(1);
