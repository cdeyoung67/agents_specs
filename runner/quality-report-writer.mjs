#!/usr/bin/env node
/**
 * runner/quality-report-writer.mjs
 *
 * Reads quality-report.json (the structured report Phase 1 writes) and
 * emits a human-readable markdown report on stdout.
 *
 * Usage:
 *   node runner/quality-report-writer.mjs quality-report.json > quality-report.md
 *
 * Markdown shape:
 *   - Top: summary table (slug | schema_valid | inputs_consumed | sections_populated | confidence_honest | gold_standard)
 *   - Per-agent narrative section with errors, gaps, and gold-standard diff
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const [, , reportArg] = process.argv;
if (!reportArg) {
  process.stderr.write(
    "Usage: node runner/quality-report-writer.mjs <quality-report.json>\n"
  );
  process.exit(2);
}

const reportPath = resolve(reportArg);
if (!existsSync(reportPath)) {
  process.stderr.write(`Report not found at ${reportPath}\n`);
  process.exit(2);
}

let report;
try {
  report = JSON.parse(readFileSync(reportPath, "utf8"));
} catch (err) {
  process.stderr.write(
    `Failed to parse ${reportPath}: ${err && err.message ? err.message : err}\n`
  );
  process.exit(2);
}

const agents = Array.isArray(report.agents) ? report.agents : [];

function fraction(obj, target) {
  if (!obj || typeof obj !== "object") return "n/a";
  const entries = Object.values(obj);
  if (entries.length === 0) return "n/a";
  const hits = entries.filter((v) => v === target).length;
  return `${hits}/${entries.length}`;
}

function checkmark(b) {
  if (b === true) return "yes";
  if (b === false) return "NO";
  return "n/a";
}

function escapePipe(s) {
  return String(s).replace(/\|/g, "\\|");
}

const lines = [];
lines.push(`# Quality Report — ${report.bundle_name || "skill-package bundle"}`);
lines.push("");
if (report.generated_at) {
  lines.push(`_Generated ${report.generated_at}_`);
  lines.push("");
}

if (report.run_summary) {
  lines.push("## Run summary");
  lines.push("");
  lines.push(escapePipe(report.run_summary));
  lines.push("");
}

lines.push("## Per-agent summary");
lines.push("");
lines.push(
  "| Agent | Schema valid? | Inputs consumed | Sections populated | Confidence honest? | Gold standard |"
);
lines.push(
  "| --- | --- | --- | --- | --- | --- |"
);
for (const a of agents) {
  const goldStatus =
    a.gold_standard_diff && a.gold_standard_diff.status
      ? a.gold_standard_diff.status
      : "n/a";
  lines.push(
    `| ${escapePipe(a.slug || "?")} | ${checkmark(a.schema_valid)} | ${fraction(
      a.required_input_fields_consumed,
      "consumed"
    )} | ${fraction(a.sections_populated, "populated")} | ${checkmark(
      a.data_confidence_honest
    )} | ${escapePipe(goldStatus)} |`
  );
}
lines.push("");

lines.push("## Per-agent detail");
lines.push("");
for (const a of agents) {
  lines.push(`### ${a.name || a.slug || "?"} (\`${a.slug || "?"}\`)`);
  lines.push("");
  lines.push(`- Schema valid: **${checkmark(a.schema_valid)}**`);
  if (Array.isArray(a.schema_errors) && a.schema_errors.length > 0) {
    lines.push("- Schema errors:");
    for (const err of a.schema_errors) {
      const path = err.path || "(root)";
      const message = err.message || JSON.stringify(err);
      lines.push(`  - \`${path}\`: ${message}`);
    }
  }

  if (a.required_input_fields_consumed && typeof a.required_input_fields_consumed === "object") {
    const missing = Object.entries(a.required_input_fields_consumed).filter(
      ([, v]) => v === "missing"
    );
    if (missing.length > 0) {
      lines.push(`- **Unconsumed input fields (${missing.length}):**`);
      for (const [k] of missing) {
        lines.push(`  - \`${k}\``);
      }
    } else {
      lines.push("- Unconsumed input fields: none");
    }
  }

  if (a.sections_populated && typeof a.sections_populated === "object") {
    const empty = Object.entries(a.sections_populated).filter(
      ([, v]) => v !== "populated"
    );
    if (empty.length > 0) {
      lines.push(`- **Non-populated sections (${empty.length}):**`);
      for (const [k, v] of empty) {
        lines.push(`  - \`${k}\`: ${v}`);
      }
    } else {
      lines.push("- Non-populated sections: none");
    }
  }

  lines.push(`- data_confidence honest: **${checkmark(a.data_confidence_honest)}**`);

  if (a.gold_standard_diff) {
    lines.push(
      `- Gold standard: **${a.gold_standard_diff.status || "n/a"}** — ${
        a.gold_standard_diff.summary || ""
      }`
    );
    if (Array.isArray(a.gold_standard_diff.missing_keys) && a.gold_standard_diff.missing_keys.length > 0) {
      lines.push(`  - Missing keys vs gold: ${a.gold_standard_diff.missing_keys.map((k) => `\`${k}\``).join(", ")}`);
    }
    if (Array.isArray(a.gold_standard_diff.extra_keys) && a.gold_standard_diff.extra_keys.length > 0) {
      lines.push(`  - Extra keys vs gold: ${a.gold_standard_diff.extra_keys.map((k) => `\`${k}\``).join(", ")}`);
    }
  }

  if (Array.isArray(a.gaps) && a.gaps.length > 0) {
    lines.push("- Gaps:");
    for (const gap of a.gaps) {
      lines.push(`  - ${gap}`);
    }
  }
  lines.push("");
}

process.stdout.write(lines.join("\n"));
