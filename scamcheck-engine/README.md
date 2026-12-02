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

## Isolated preview (development only)

`index.html` at this directory's root is a standalone preview of the engine.
Serve this directory — not the repository root — as the project root, for
example:

```bash
cd scamcheck-engine
python3 -m http.server 8137
```

Then open http://127.0.0.1:8137/ . The preview imports
`src/risk-engine.mjs` directly in the browser; it makes no network requests,
sends nothing to any external service, stores nothing, and never fetches a
submitted URL. It is not connected to the production domain, production API
routes, or any deployment settings. Do not merge or deploy it to production
from this preview.

## Brand alignment

The preview follows the original ModGuardAI design system from the main
site (`src/index.css`, `tailwind.config.js`, main): pearl `#F6F6F3`,
ink `#0F172A`, deep blue `#1E3A8A`, interactive `#1F5BFF`, champagne gold
`#C5A059`, soft gold `#C6B48A`, warm borders, white glass panels, Instrument
Serif headlines, Inter Tight body, JetBrains Mono labels, and a sparing dark
threat-band contrast section. The official logo in `brand/` is copied
unchanged from `public/brand/` on main — never recreated. The only external
dependency is the Google Fonts stylesheet for the same three families the
main site self-hosts via @fontsource; Georgia / system fallbacks apply
without it.

## Engine fix in this preview

`payment_pressure` in `src/risk-engine.mjs` matched singular "gift card"
only, so "Send the payment using gift cards today." scored 0 and the
existing test "detects payment pressure" failed (7 of 8 tests passing
before the fix). The pattern now matches `gift cards?`. No other detection
logic was changed.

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
