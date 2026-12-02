# ScamCheck Engine v1

An isolated, dependency-free prototype for explainable scam-risk analysis.

## Safety boundary

- This package is separate from the existing production application.
- It does not modify the live Vercel deployment.
- It does not fetch submitted URLs or make network requests.
- It does not connect to external threat feeds or paid AI services.
- Tests use synthetic examples only.

## Run

Requires Node.js 20 or newer.

```bash
cd scamcheck-engine
npm test
npm run check
```

## Verdicts

- Confirmed malicious: reserved for a future trusted threat-intelligence match.
- High risk: score of 70 or more.
- Suspicious: score from 40 to 69.
- Insufficient evidence: score from 15 to 39.
- No known threat detected: score below 15. This is not a safety guarantee.

## API

```js
import { analyzeScamCheck } from "./src/risk-engine.mjs";

const result = analyzeScamCheck({
  message: "Urgent. Send your verification code.",
  urls: ["https://example.com/login"]
});
```

The result contains a verdict, risk score, evidence findings, URL analysis, engine version, and limitations.

## Known limitations

This is a deterministic rules prototype, not an AI classifier. The built-in brand-domain list is intentionally small and requires security review before production use. URL parsing and heuristics do not establish domain ownership or reputation. Trusted threat intelligence is not connected. Do not present the score as a probability.
