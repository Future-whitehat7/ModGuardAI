import test from "node:test";
import assert from "node:assert/strict";
import { buildViewModel, EXAMPLES, VERDICT_CLASS } from "../preview/app.mjs";

const VERDICTS = new Set(Object.keys(VERDICT_CLASS));

test("every example produces one of the five verdicts, with no confidence percentage", () => {
  for (const example of EXAMPLES) {
    const view = buildViewModel({ message: example.message, url: example.url });
    assert.ok(VERDICTS.has(view.verdict), `${example.label}: ${view.verdict}`);
    assert.equal(view.confidence, null, "confidence must stay null — never a fabricated percentage");
    assert.ok(view.summary.length > 0);
    assert.ok(view.steps.length >= 2);
    assert.ok(view.limitations.length > 0);
  }
});

test("legitimate example is not labelled a scam and is never called safe", () => {
  const view = buildViewModel({ message: EXAMPLES[0].message, url: EXAMPLES[0].url });
  assert.equal(view.verdict, "No known threat detected");
  assert.match(view.summary, /not a guarantee of safety/i);
});

test("credential + urgency example is High risk or Suspicious, with evidence shown", () => {
  const view = buildViewModel({ message: EXAMPLES[1].message });
  assert.ok(["High risk", "Suspicious"].includes(view.verdict));
  assert.ok(view.findings.some((f) => f.id === "credential_request"));
  assert.ok(view.findings.some((f) => f.id === "urgent_account_action"));
  assert.ok(view.findings.every((f) => f.message && f.advice));
});

test("gift-card payment example now scores (plural form)", () => {
  const view = buildViewModel({ message: EXAMPLES[2].message });
  assert.ok(view.findings.some((f) => f.id === "payment_pressure"));
  assert.notEqual(view.verdict, "No known threat detected");
});

test("brand lookalike example shows the link finding and a next step", () => {
  const view = buildViewModel({ message: EXAMPLES[4].message, url: EXAMPLES[4].url });
  assert.ok(view.urls[0].findings.some((f) => f.id === "brand_lookalike"));
  assert.ok(view.steps.some((s) => /verify the sender/i.test(s)));
});

test("unusual TLD alone never produces Confirmed malicious", () => {
  const view = buildViewModel({ message: EXAMPLES[6].message, url: EXAMPLES[6].url });
  assert.notEqual(view.verdict, "Confirmed malicious");
});

test("investment-guarantee example is detected", () => {
  const view = buildViewModel({ message: EXAMPLES[7].message });
  assert.ok(view.findings.some((f) => f.id === "investment_guarantee"));
  assert.notEqual(view.verdict, "No known threat detected");
});

test("fake-support remote-access example is detected", () => {
  const view = buildViewModel({ message: EXAMPLES[8].message });
  assert.ok(view.findings.some((f) => f.id === "remote_access"));
  assert.notEqual(view.verdict, "No known threat detected");
});

test("empty input is Insufficient evidence or No known threat, never Confirmed", () => {
  const view = buildViewModel({ message: "", url: "" });
  assert.notEqual(view.verdict, "Confirmed malicious");
  assert.ok(["Insufficient evidence", "No known threat detected"].includes(view.verdict));
});
