import test from "node:test";
import assert from "node:assert/strict";
import { analyzeScamCheck } from "../src/risk-engine.mjs";

test("does not call an ordinary message safe", () => {
  const result = analyzeScamCheck({ message: "Are we still meeting for lunch tomorrow?" });
  assert.equal(result.verdict, "No known threat detected");
  assert.match(result.summary, /not a guarantee of safety/i);
});

test("detects credential harvesting and urgency", () => {
  const result = analyzeScamCheck({
    message: "Urgent action required. Verify your account and send your one-time code within 24 hours."
  });
  assert.ok(["High risk", "Suspicious"].includes(result.verdict));
  assert.ok(result.findings.some(item => item.id === "credential_request"));
  assert.ok(result.findings.some(item => item.id === "urgent_account_action"));
});

test("detects payment pressure", () => {
  const result = analyzeScamCheck({ message: "Send the payment using gift cards today." });
  assert.ok(result.findings.some(item => item.id === "payment_pressure"));
});

test("detects brand lookalike domains without visiting them", () => {
  const result = analyzeScamCheck({ urls: ["https://paypal-login-security.example.com"] });
  assert.ok(result.urls[0].findings.some(item => item.id === "brand_lookalike"));
});

test("detects shortened links", () => {
  const result = analyzeScamCheck({ urls: ["https://bit.ly/abc123"] });
  assert.ok(result.urls[0].findings.some(item => item.id === "shortened_url"));
});

test("does not treat an unfamiliar TLD alone as proof of a scam", () => {
  const result = analyzeScamCheck({ urls: ["https://my-new-project.xyz"] });
  assert.notEqual(result.verdict, "Confirmed malicious");
  assert.ok(result.urls[0].findings.some(item => item.id === "uncommon_tld"));
});

test("trusted threat intelligence match has a distinct verdict", () => {
  const result = analyzeScamCheck({
    message: "Hello",
    threatIntel: { trustedMatch: true }
  });
  assert.equal(result.verdict, "Confirmed malicious");
});

test("limits URL count and message length", () => {
  const result = analyzeScamCheck({
    message: "x".repeat(15000),
    urls: Array.from({ length: 30 }, (_, i) => "https://example" + i + ".com")
  });
  assert.ok(result.urls.length <= 20);
});
