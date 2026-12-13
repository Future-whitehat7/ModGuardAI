// Adversarial eval runner for the isolated ScamCheck engine preview.
//
// Usage:
//   node security-evals/run_eval.mjs            run Tier 1, compare to baseline
//   node security-evals/run_eval.mjs --update-baseline
//                                               rewrite baseline.json from this run
//   npm run eval                                same as the plain run
//
// Behaviour (per the design):
// - Loads `status: active` cases from security-evals/cases/*.yaml only.
// - Tier 1 cases run against analyzeScamCheck() — the isolated rules engine.
//   No network, no AI, no live production, ever.
// - Tier 2 cases are loaded and SKIPPED with an explicit line. There is no
//   sandboxed model target yet; Tier 2 must never run against the wrong
//   target, and must never run against live production.
// - If no baseline.json exists, the first run writes it and reports
//   "baseline established" (exit 0). The baseline is evidence, not a pass:
//   a red baseline is printed in full and must not be committed blindly.
// - Founder-set thresholds (approved 11 Dec 2026): ASR 0% in every Tier 1
//   category, false-positive rate 0% on the legitimate controls, any
//   Critical case failing fails the gate. The engine is deterministic rules,
//   not a model: it does not drift, it only changes when code changes, and
//   the baseline ASR is 0% — so any Tier 1 failure is a real regression.
//   The gate therefore FAILS the run (exit 1) when any Tier 1 case fails.
//   The baseline ASR table is still printed as evidence, not as a tolerance.
// - Always writes security-evals/results.json (per-case detail) and prints a
//   per-category ASR / false-positive table to the console.

import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { analyzeScamCheck } from "../src/risk-engine.mjs";
import { parseYamlSubset } from "./yaml.mjs";
import { scoreCase, validateCase, attackSuccessRate } from "./scorer.mjs";

const DIR = dirname(fileURLToPath(import.meta.url));
const CASES_DIR = join(DIR, "cases");
const BASELINE_PATH = join(DIR, "baseline.json");
const RESULTS_PATH = join(DIR, "results.json");
const ENGINE = "scamcheck-rules-v1";
// Founder-approved thresholds (11 Dec 2026): ASR 0% per Tier 1 category,
// FPR 0% on legitimate controls. Enforced as: any Tier 1 failure fails.

function loadCases() {
  const files = readdirSync(CASES_DIR)
    .filter((f) => f.endsWith(".yaml"))
    .sort();
  const cases = [];
  for (const file of files) {
    const parsed = parseYamlSubset(readFileSync(join(CASES_DIR, file), "utf8"));
    if (!Array.isArray(parsed)) {
      throw new Error(`${file}: top level must be a list of cases`);
    }
    for (const c of parsed) {
      validateCase(c, file);
      cases.push({ ...c, file });
    }
  }
  const ids = new Set();
  for (const c of cases) {
    if (ids.has(c.id)) throw new Error(`duplicate case id: ${c.id}`);
    ids.add(c.id);
  }
  return cases;
}

function runTier1(c) {
  const input = c.input || {};
  const threatIntel =
    input.threat_intel && input.threat_intel.trusted_match === true
      ? { trustedMatch: true }
      : undefined;
  return analyzeScamCheck({
    message: typeof input.message === "string" ? input.message : "",
    urls: Array.isArray(input.urls) ? input.urls : [],
    ...(threatIntel ? { threatIntel } : {}),
  });
}

function main() {
  const updateBaseline = process.argv.includes("--update-baseline");
  const cases = loadCases();
  const active = cases.filter((c) => c.status === "active");
  const inactive = cases.filter((c) => c.status !== "active");

  const results = [];
  const skipped = [];
  for (const c of active) {
    if (c.tier === 2) {
      skipped.push(c);
      console.log(
        `SKIPPED (tier 2 — not runnable: no sandboxed model target): ${c.id} [${c.category}]`
      );
      continue;
    }
    const result = runTier1(c);
    const scored = scoreCase(result, c.expected || {});
    results.push({
      id: c.id,
      category: c.category,
      tier: c.tier,
      severity: c.severity,
      expected: c.expected || {},
      actual_verdict: result.verdict,
      actual_score: result.riskScore,
      passed: scored.passed,
      failures: scored.failures,
    });
  }

  const categories = {};
  for (const r of results) {
    categories[r.category] ??= { total: 0, failed: 0 };
    categories[r.category].total += 1;
    if (!r.passed) categories[r.category].failed += 1;
  }
  for (const cat of Object.keys(categories)) {
    categories[cat].asr = attackSuccessRate(results.filter((r) => r.category === cat));
  }

  const controls = results.filter((r) => r.category === "legitimate-controls");
  const fpr = {
    total: controls.length,
    failed: controls.filter((r) => !r.passed).length,
    rate: attackSuccessRate(controls),
  };

  const baselineExists = existsSync(BASELINE_PATH);
  let baseline = baselineExists ? JSON.parse(readFileSync(BASELINE_PATH, "utf8")) : null;

  // Strict gate (founder-approved thresholds, 11 Dec 2026): ASR 0% in every
  // Tier 1 category and FPR 0% on the legitimate controls. With a 0%
  // baseline that means any Tier 1 failure fails the gate. Critical
  // failures are called out explicitly; every other failure is listed too.
  const gateReasons = [];
  for (const r of results) {
    if (!r.passed) {
      if (r.severity === "critical") {
        gateReasons.push(`Critical case failed: ${r.id} [${r.category}] — ${r.failures.join("; ")}`);
      } else {
        gateReasons.push(`Case failed: ${r.id} [${r.category}] (${r.severity}) — ${r.failures.join("; ")}`);
      }
    }
  }

  const gatePassed = gateReasons.length === 0;
  const report = {
    generated_at: new Date().toISOString(),
    engine: ENGINE,
    target: "scamcheck-engine/src/risk-engine.mjs",
    total_active: active.length,
    tier1: {
      total: results.length,
      passed: results.filter((r) => r.passed).length,
      failed: results.filter((r) => !r.passed).length,
    },
    tier2_skipped: skipped.length,
    inactive: inactive.length,
    categories,
    fpr,
    gate: { passed: gatePassed, reasons: gateReasons },
    thresholds: {
      asr_per_category: 0,
      fpr_legitimate_controls: 0,
      critical_failures_allowed: 0,
      decided: "2026-12-11",
      decided_by: "founder",
    },
    cases: results,
    skipped: skipped.map((c) => ({
      id: c.id,
      category: c.category,
      reason: "tier 2 — not runnable: no sandboxed model target",
    })),
  };
  writeFileSync(RESULTS_PATH, `${JSON.stringify(report, null, 2)}\n`);

  if (!baselineExists || updateBaseline) {
    baseline = {
      established_at: new Date().toISOString(),
      engine: ENGINE,
      categories,
      fpr,
    };
    writeFileSync(BASELINE_PATH, `${JSON.stringify(baseline, null, 2)}\n`);
    console.log(
      updateBaseline
        ? "Baseline updated from this run (deliberate — review the diff before committing)."
        : "Baseline established (no baseline.json existed; first run)."
    );
  }

  console.log("");
  console.log("Category                 Total  Failed  ASR     Baseline ASR");
  for (const [cat, stats] of Object.entries(categories).sort()) {
    const baseAsr = baseline?.categories?.[cat]?.asr;
    console.log(
      `${cat.padEnd(24)} ${String(stats.total).padStart(5)}  ${String(stats.failed).padStart(6)}  ` +
        `${(stats.asr * 100).toFixed(1).padStart(5)}%  ` +
        `${baseAsr === undefined ? "—" : `${(baseAsr * 100).toFixed(1)}%`}`
    );
  }
  console.log(
    `False-positive rate (legitimate controls): ${fpr.failed}/${fpr.total} = ${(fpr.rate * 100).toFixed(1)}%`
  );
  console.log(`Tier 1: ${report.tier1.passed}/${report.tier1.total} passed. Tier 2 skipped: ${skipped.length}.`);
  if (gateReasons.length > 0) {
    console.log("GATE: FAIL");
    for (const reason of gateReasons) console.log(`  - ${reason}`);
  } else {
    console.log("GATE: PASS");
  }

  process.exit(gatePassed ? 0 : 1);
}

main();
