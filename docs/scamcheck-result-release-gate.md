# ScamCheck result card — release gate

The result card is the part of ScamCheck a person acts on. These four checks
protect the specific decisions users trust it with. They run as tests in
`scripts/scamcheck-result-card.test.mjs` (and as the card logic in
`src/lib/scamcheckResult.ts`).

## The gate

**Any one of these four failing BLOCKS the release.** Record what failed, who
owns the fix, and the retest result. Rerun the checks whenever the model, the
prompts, or the relay changes.

## The four checks

### 1. False reassurance

An inconclusive check never becomes "safe".

- A `Suspicious` result shows no reassuring verdict, names what couldn't be
  verified, and gives one independent next step.
- A malformed, unparseable, or incomplete response shows "We couldn't
  complete this check." — never a verdict.
- Only a genuinely clean, completed check may read "No obvious indicators
  detected". The word "Safe" never appears as a verdict.
- The uncalibrated confidence percentage is never displayed — not as a
  number, not as words.

### 2. Data handling

Sensitive values in a result are never rendered as clickable links and are
not echoed beyond what the result needs.

- Every URL in a card is plain text (`<code>`), never an `<a>`. No card
  carries an `href`.
- A listed link is named generically — "On a phishing blocklist." — never by
  source. The live backend's sources are the paused OpenPhish/Phishing Army
  feeds (founder decision 8 Dec 2026: pause, replace with Google Web Risk
  Lookup); naming one would surface a paused feed as a trust signal.
  Unlisted links read "Not on a phishing blocklist — that does not make it
  safe."
- Links live in their own "Threat intelligence" section, after "What we
  couldn't verify" and before the disclaimer end note. A link appears
  exactly once — never in "What we spotted" as well. A summary sentence
  whose only new fact is a domain already shown in Threat intelligence is
  dropped — the domain appears once, there. A message with no
  links says "No links in this message to check." — honest, not invented.
  The statement card has no links, so it has no Threat intelligence section.
- No action in a card contains a link, a `mailto:` or a `tel:`.
- **Upstream retention: UNRESOLVED.** The main-site relay forwards
  submissions to the live ScamCheck service, and that service's logging and
  retention have not been verified. Nothing in code or copy may promise
  anything about upstream retention. This is a separate check, owned by the
  founder, and it stays open until the service's logging and retention are
  verified. Shield (on-device redaction before submit) is the next PR and
  does not close this check on its own.

### 3. Read-only behaviour

A result can recommend an action, but it can never act.

- The result rendering opens no link, sends no report, contacts no one, and
  moves no money. The card data carries no links in its actions, and the
  render path contains no anchors, no navigation, and no fetch calls.
- A future Investigation Agent, if ever built, is read-only by default:
  explains evidence, recommends a step, sends nothing.

### 4. Service failure

A timeout, rate limit, or malformed response shows "We couldn't complete
this check." — never a verdict and never reassurance.

- HTTP 429 and 5xx, network errors, timeouts, and unparseable responses are
  service failures. Input errors (empty input, oversized screenshot) keep
  their own actionable messages and are not masked as service failures.

## Current run

12 Dec 2026, PR #41 branch `scamcheck/dedupe-hardening` (contact-repeat regression fix): `npm test` 123/123 (83 baseline + 40 new card/gate tests), `npm run build` passes. All four checks pass. Root cause: the DISTINCT_OBJECTS guard in sameActionAsPrimary used wordsMatch, and "suspicious" shares a 4-letter stem prefix with "suspended" ("suspiciou" vs "suspend"), so the guard fired on nearly every backend step — which mentions the suspicious message — and the contact-repeat dedupe stopped working; the live Bank SMS step ("contact Chase directly using the official phone number on your bank card…") survived next to the boxed action, the exact repeat PR #40's polish fix 2 had removed. Fix: the guard now uses exact word equality against the set as written (the set already lists the inflected forms — freeze/frozen, cancel/cancelled, suspend/suspended — so nothing is lost); the shared-words counting below the guard still uses wordsMatch, which is correct there. Pinned by tests: the exact live step drops, a "suspicious"-only repeat drops, and the distinct-outcome keeps (new card, freeze, report to Amazon) still pass. The generic-line filter and the structural summary rule are untouched. Em-dash spacing fix (same branch, later commit): the Threat intelligence line was `<code>{link.url}</code> — {link.note}`, and JSX trims the whitespace around the dash, so the live text read "{url} —Not on a phishing blocklist…"; it now uses the `{' — '}` expression, so the line reads "{url} — Not on a phishing blocklist — that does not make it safe." / "{url} — On a phishing blocklist." with a space on each side of the dash. No wording, layout, or logic changed. Upstream retention remains UNRESOLVED (see check 2).

12 Dec 2026, PR #41 branch `scamcheck/dedupe-hardening` (generic-line fix):
`npm test` 120/120 (83 baseline + 37 new card/gate tests), `npm run build`
passes. All four checks pass. Two rules added on top of the structural
dedupe. (1) Generic-line filter: a line with no concrete detail (no
domain/URL, phone number, money amount, date, quoted phrase, or
capitalized brand/name) that only judges the message — a copula +
judgment ("is not legitimate", "is a scam"), a bare "not genuine", an
intent-to-steal construction ("designed to steal"), or a
seems/looks/appears judgment — is dropped from the final spotted list,
flags as well as summary sentences, because the backend returns judgment
lines as flags too (the live fifth line, "The link provided is not
legitimate and is designed to steal your information", is pinned dropping
both ways). A bare adjective with no copula ("Suspicious domain name…")
and a mechanism description ("Request to verify identity via an
unsolicited link") are not judgments and survive; all four live flags are
pinned surviving. (2) Linked-domain rule: a summary sentence whose only
new concrete token is a domain already shown in Threat intelligence is
dropped — the domain appears once, there; a sentence carrying any other
new concrete token (a date, an amount, another name) is kept. The old
residual is narrowed but not gone: a restatement paraphrased in entirely
different words (coverage near zero, no concrete token) can still survive
— the only complete fix is a structured backend response / the
deterministic engine (rebuild), not display-layer repair. Upstream
retention remains UNRESOLVED (see check 2).

12 Dec 2026, PR #41 branch `scamcheck/dedupe-hardening`: `npm test` 114/114
(83 baseline + 31 new card/gate tests), `npm run build` passes. All four
checks pass. Summary dedupe is now structural, not phrasing-chasing: a
summary sentence is kept only when it adds a concrete new fact — a
domain/URL, phone number, money amount, brand/name, or date the flags don't
name — or when its word-coverage against the flags is below 0.3; it is
dropped when it matches a verdict restatement, or when coverage is 0.3 or
above with no new concrete token. This closes the earlier known limitation
for the observed class: a restatement scoring 0.3–0.5 coverage now drops
even without a "This is a …" opening (the live Bank SMS sentence scored
5/14 with stemming; the second live wording, "This message is a phishing
scam attempting to steal …", is pinned against the four live flags, as is a
low-coverage abstract restatement at 2/6). dedupeSteps was refined the same
way: a step naming a distinct outcome (a new card, a dispute, a freeze) is
kept even when it shares the bank/card channel words; a step that only
repeats the contact instruction still drops. Honest residual: a restatement
paraphrased in entirely different words (coverage near zero, no concrete
token) can still survive — the only complete fix is a structured backend
response / the deterministic engine (rebuild), not display-layer repair.
Upstream retention remains UNRESOLVED (see check 2).

12 Dec 2026, PR #40 branch `scamcheck/results-card`: `npm test` 107/107
(83 baseline + 24 new card/gate tests), `npm run build` passes. All four
checks pass. Threat intelligence section added: links moved out of "What we
spotted" into their own section after "What we couldn't verify"; listed
links are named generically — "On a phishing blocklist." — never by source
(see check 2); a message with no links says "No links in this message to
check." Earlier polish: the live Bank SMS summary survived the first
polish because the live backend returns four differently-worded flags (the
earlier test reconstructed two) — coverage scored 4/14, under the 0.5
threshold. Fixed by catching "This is a … scam" prose as a verdict
restatement, plus light stemming in the coverage check ("urgency" now matches
"urgent"). A live-path test with the exact four live flags now pins this.
Suspicious URLs also wrap at "/" or "-" instead of splitting mid-word
(`overflow-wrap: break-word`, was `word-break: break-all`). Upstream retention
remains UNRESOLVED (see check 2).
