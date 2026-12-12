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

11 Dec 2026, PR #40 branch `scamcheck/results-card`: `npm test` 102/102
(83 baseline + 19 new card/gate tests), `npm run build` passes. All four
checks pass. Polish commit: summary sentences restating the flags are dropped
(coverage rule), a backend step restating the boxed action is dropped
(same-channel rule), and the "guidance, not a guarantee" note moved from
inside "What we couldn't verify" to a card footer. Upstream retention
remains UNRESOLVED (see check 2).
