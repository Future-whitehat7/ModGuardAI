import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  CLEAR_LABEL,
  CheckFailure,
  GENERIC_ACTION,
  INCOMPLETE_HEADING,
  dedupePoints,
  failureFromStatus,
  normalizeMessageResult,
  normalizeStatementResult,
  primaryActionFor,
  serviceFailure,
} from '../src/lib/scamcheckResult.ts';

/** The exact shape Samuel screenshotted: "Scam", "95% confident", summary restating the flags. */
const AMAZON_JOB = {
  verdict: 'Scam',
  scamType: 'Employment scam / Impersonation scam',
  confidence: 95,
  summary:
    "This is a scam attempting to impersonate Amazon's hiring team with a fake job offer that promises unusually high pay for minimal work. The email comes from a non-official address, and the job details are too good to be true.",
  redFlags: [
    'Unsolicited job offer from a non-official email domain (icloud.com instead of amazon.com).',
    'Impersonation of a well-known company (Amazon).',
    '"Too good to be true" compensation ($200-$600 daily plus $6,000 monthly base) for a part-time, low-effort role.',
    'Request to text a personal phone number for "full breakdown" instead of directing to an official company website or email.',
    'Sense of urgency/scarcity ("only 20 slots open").',
  ],
  nextSteps: [
    'Do not respond to the email or text the sender.',
    'Report the message to Amazon through its official site.',
  ],
  links: [{ url: 'icloud.com', listed: false }],
};

/** The Bank SMS sample from the live walkthrough of the PR #40 preview: the summary restates the impersonation and urgency flags, and the last backend step restates the boxed action. Reconstructed from the walkthrough report. */
const BANK_SMS = {
  verdict: 'Scam',
  scamType: 'Bank scam / Phishing',
  confidence: 92,
  summary:
    'This is a phishing scam attempting to trick you into giving up your bank account details by impersonating Chase Bank and creating a false sense of urgency',
  redFlags: [
    'Impersonation of Chase Bank.',
    'Creates a false sense of urgency.',
  ],
  nextSteps: [
    'Do not click the link in the message.',
    'If you are concerned about your Chase account, contact Chase directly using the official phone number on the back of your card or their official website (not from this message)',
  ],
  links: [{ url: 'chase-secure-verify.top', listed: false }],
};

/** The Bank SMS sample exactly as the live backend returns it on the PR #40 preview: four differently-worded flags. The BANK_SMS reconstruction above used two flags, which the coverage check caught (7/14) — the live wording scores only 4/14, so the summary survived as a fifth spotted line. This fixture is the live path; keep it in sync with what the preview actually returns. */
const BANK_SMS_LIVE = {
  verdict: 'Scam',
  scamType: 'Fake bank SMS (phishing)',
  confidence: 92,
  summary:
    'This is a phishing scam attempting to trick you into giving up your bank account details by impersonating Chase Bank and creating a false sense of urgency',
  redFlags: [
    'Impersonation of a bank (Chase)',
    'Urgent and threatening language ("temporarily locked", "unusual activity", "24 hours", "permanent suspension")',
    'Request to click a link to "verify identity"',
    'Suspicious domain name (`.top` TLD, multiple hyphens, attempts to mimic brand)',
  ],
  nextSteps: ['Do not click the link or reply to the message', "Block the sender's number"],
  links: [{ url: 'http://chase-secure-verify.top/login', listed: false }],
};

// --- Check 1: false reassurance. An inconclusive check never becomes "safe". ---

test('check 1: a scam result shows no confidence number and no "safe" wording', () => {
  const card = normalizeMessageResult(AMAZON_JOB);
  assert.equal(card.status, 'complete');
  assert.equal(card.verdictLabel, 'Scam');
  const rendered = JSON.stringify(card);
  assert.doesNotMatch(rendered, /95%/);
  assert.doesNotMatch(rendered, /%/);
  assert.doesNotMatch(rendered, /confident/i);
  // No reassuring verdict: "does not make it safe" is honest caution, not reassurance.
  assert.doesNotMatch(rendered, /\bis safe\b/i);
  assert.doesNotMatch(rendered, /looks safe/i);
  assert.doesNotMatch(rendered, /safe to (send|pay|click|open|reply)/i);
  assert.ok(!('confidence' in card));
});

test('check 1: a suspicious result is never reassuring and always names what could not be verified', () => {
  const card = normalizeMessageResult({
    verdict: 'Suspicious',
    scamType: 'Investment scam',
    confidence: 62,
    summary: 'This message promises guaranteed returns.',
    redFlags: ['Guaranteed returns promised.'],
    nextSteps: ['Do not send money.'],
  });
  assert.equal(card.status, 'complete');
  assert.equal(card.verdictLabel, 'Suspicious');
  assert.doesNotMatch(JSON.stringify(card), /\bis safe\b/i);
  assert.doesNotMatch(JSON.stringify(card), /looks safe/i);
  assert.ok(card.notVerified.length > 0);
  assert.ok(card.primaryAction.length > 0);
});

test('check 1: a genuinely clean, completed check may say "No obvious indicators detected"', () => {
  const card = normalizeMessageResult({
    verdict: 'Safe',
    scamType: '',
    confidence: 12,
    summary: 'No suspicious patterns found.',
    redFlags: [],
    nextSteps: ['Stay cautious with links from unknown senders.'],
  });
  assert.equal(card.status, 'complete');
  assert.equal(card.verdictLabel, CLEAR_LABEL);
  assert.equal(card.verdictTone, 'clear');
  assert.doesNotMatch(JSON.stringify(card), /%/);
});

test('check 1: incomplete or unparseable responses never become a verdict', () => {
  for (const bad of [null, undefined, {}, { verdict: 'Safe' }, { verdict: 'Scam' }, { verdict: 'Mystery', summary: 'x' }, { verdict: 95 }, 'Safe']) {
    assert.deepEqual(normalizeMessageResult(bad), { status: 'incomplete' });
    assert.deepEqual(normalizeStatementResult(bad), { status: 'incomplete' });
  }
  assert.equal(INCOMPLETE_HEADING, 'We couldn’t complete this check.');
});

// --- Check 2: data handling. Sensitive values are never rendered as links. ---

test('check 2: a URL inside a result stays plain text — no link, no href anywhere in the card', () => {
  const card = normalizeMessageResult({
    verdict: 'Suspicious',
    scamType: 'Phishing',
    summary: 'Check this link: http://chase-secure-verify.top/login',
    redFlags: ['Lookalike link: chase-secure-verify.top'],
    nextSteps: [],
    links: [{ url: 'chase-secure-verify.top', listed: false }],
  });
  assert.equal(card.status, 'complete');
  const rendered = JSON.stringify(card);
  assert.match(rendered, /chase-secure-verify\.top/);
  assert.doesNotMatch(rendered, /href/i);
  assert.doesNotMatch(rendered, /<a\b/i);
  for (const link of card.links) {
    assert.deepEqual(Object.keys(link).sort(), ['note', 'url']);
    assert.match(link.note, /does not make it safe/);
  }
  assert.doesNotMatch(rendered, /%/);
});

// Upstream retention is a separate UNRESOLVED check (see docs/scamcheck-result-release-gate.md).
// Nothing in code or copy may claim it. It is not asserted here because there is nothing to assert.

// --- Check 3: read-only behaviour. A result recommends; it never acts. ---

test('check 3: no action in a card contains a link, a phone number to call, or a send', () => {
  const card = normalizeMessageResult(AMAZON_JOB);
  assert.equal(card.status, 'complete');
  for (const action of [card.primaryAction, ...card.nextSteps]) {
    assert.doesNotMatch(action, /https?:\/\//);
    assert.doesNotMatch(action, /mailto:/i);
    assert.doesNotMatch(action, /tel:/i);
  }
  assert.doesNotMatch(JSON.stringify(card), /mailto:/i);
  assert.doesNotMatch(JSON.stringify(card), /tel:/i);
});

test('check 3: the result rendering itself opens nothing — no anchors, no navigation, no fetch', () => {
  const source = readFileSync(new URL('../src/components/scamcheck/ScamChecker.tsx', import.meta.url), 'utf8');
  const start = source.indexOf('function MessageVerdict');
  const end = source.indexOf('function StatementCheck');
  assert.ok(start > 0 && end > start, 'result render region found');
  const region = source.slice(start, end);
  assert.doesNotMatch(region, /<a[\s>]/);
  assert.doesNotMatch(region, /window\.open/);
  assert.doesNotMatch(region, /window\.location/);
  assert.doesNotMatch(region, /fetch\(/);
});

// --- Check 4: service failure. Timeout, rate limit, malformed response → "We couldn't complete this check." ---

test('check 4: rate limits and server errors are service failures; input errors are not', () => {
  assert.equal(failureFromStatus(429, 'Too many requests').service, true);
  assert.equal(failureFromStatus(500, 'Server error').service, true);
  assert.equal(failureFromStatus(502, 'Bad gateway').service, true);
  assert.equal(failureFromStatus(503, 'Unavailable').service, true);
  assert.equal(failureFromStatus(400, 'Paste something to check.').service, false);
  assert.equal(failureFromStatus(404, 'Not found').service, false);
  assert.equal(serviceFailure().service, true);
  assert.equal(serviceFailure().message, INCOMPLETE_HEADING);
  assert.ok(new CheckFailure('x', true) instanceof Error);
});

// --- Card behaviour: dedupe, primary action, links, next steps. ---

test('dedupe: a summary sentence that restates a flag appears once, as the flag', () => {
  const spotted = dedupePoints(
    "This is a scam attempting to impersonate Amazon's hiring team with a fake job offer.",
    [
      'Impersonation of a well-known company (Amazon).',
      'Unsolicited job offer from a non-official email domain (icloud.com instead of amazon.com).',
    ],
  );
  assert.equal(spotted.length, 2);
  assert.ok(spotted.some((line) => line.includes('Impersonation of a well-known company')));
  assert.ok(spotted.some((line) => line.includes('icloud.com instead of amazon.com')));
});

test('dedupe: duplicate flags collapse to one line', () => {
  const spotted = dedupePoints('', [
    'Urgent account action.',
    'Urgent account action.',
    'Credential request.',
  ]);
  assert.deepEqual(spotted, ['Urgent account action', 'Credential request']);
});

test('primary action: one concrete independent action, from the category', () => {
  assert.equal(
    primaryActionFor('Bank scam', 'Your Chase account is locked.'),
    'Open your bank’s app, or call the number on your card.',
  );
  assert.match(primaryActionFor('Employment scam / Impersonation scam', 'Fake job offer.'), /official careers page/);
  assert.match(primaryActionFor('Investment scam', 'Guaranteed daily returns.'), /Don’t send money or crypto/);
  assert.match(primaryActionFor('Delivery scam', 'Your parcel is held.'), /carrier’s official site/);
  assert.equal(primaryActionFor('Unknown', 'Something odd.'), GENERIC_ACTION);
});

test('links: a listed link is named generically — never by source', () => {
  const card = normalizeMessageResult({
    verdict: 'Scam',
    scamType: 'Phishing',
    summary: 'A link was checked.',
    redFlags: ['Lookalike link.'],
    nextSteps: [],
    links: [
      // The backend still reports a source, but the card must not surface it:
      // the live sources are the paused OpenPhish/Phishing Army feeds.
      { url: 'evil.example', listed: true, source: 'Phishing Army' },
      { url: 'icloud.com', listed: false },
    ],
  });
  assert.equal(card.status, 'complete');
  assert.equal(card.links[0].note, 'On a phishing blocklist.');
  assert.doesNotMatch(JSON.stringify(card), /Phishing Army|OpenPhish/i);
  assert.match(card.links[1].note, /does not make it safe/);
});

test('next steps: a backend step that repeats the primary action is dropped', () => {
  const card = normalizeMessageResult({
    verdict: 'Scam',
    scamType: 'Bank scam',
    summary: 'Your account is locked.',
    redFlags: ['Urgent account action.'],
    nextSteps: ['Open your bank’s app, or call the number on your card.', 'Do not click the link.'],
  });
  assert.equal(card.status, 'complete');
  assert.equal(card.nextSteps.length, 1);
  assert.match(card.nextSteps[0], /Do not click the link/);
});

test('polish: the Bank SMS card shows each spotted item and each next step once', () => {
  const card = normalizeMessageResult(BANK_SMS);
  assert.equal(card.status, 'complete');
  assert.equal(card.primaryAction, 'Open your bank’s app, or call the number on your card.');
  // The summary sentence restates the two flags — it must not appear as a third spotted line.
  assert.deepEqual(card.spotted, ['Impersonation of Chase Bank', 'Creates a false sense of urgency']);
  // The long last step restates the boxed action — it must not appear again.
  assert.deepEqual(card.nextSteps, ['Do not click the link in the message']);
  assert.doesNotMatch(JSON.stringify(card), /%/);
});

test('polish: the live Bank SMS response — four live flags — shows no summary sentence', () => {
  const card = normalizeMessageResult(BANK_SMS_LIVE);
  assert.equal(card.status, 'complete');
  // The summary opens "This is a phishing scam …" — a verdict restatement, not a fifth spotted item.
  assert.deepEqual(card.spotted, [
    'Impersonation of a bank (Chase)',
    'Urgent and threatening language ("temporarily locked", "unusual activity", "24 hours", "permanent suspension")',
    'Request to click a link to "verify identity"',
    'Suspicious domain name (`.top` TLD, multiple hyphens, attempts to mimic brand)',
  ]);
  assert.doesNotMatch(JSON.stringify(card), /phishing scam attempting to trick/);
  assert.doesNotMatch(JSON.stringify(card), /%/);
});

test('dedupe: "This is a … scam" in prose form is a verdict restatement, not a spotted line', () => {
  const spotted = dedupePoints(
    'This is an investment scam promising guaranteed returns.',
    ['Guaranteed returns promised.'],
  );
  assert.deepEqual(spotted, ['Guaranteed returns promised']);
});

test('dedupe: a summary sentence restating two flags in different words is dropped', () => {
  const spotted = dedupePoints(
    'This is a phishing scam attempting to trick you into giving up your bank account details by impersonating Chase Bank and creating a false sense of urgency',
    ['Impersonation of Chase Bank.', 'Creates a false sense of urgency.'],
  );
  assert.deepEqual(spotted, ['Impersonation of Chase Bank', 'Creates a false sense of urgency']);
});

test('dedupe: a summary sentence with a fact the flags do not have is kept', () => {
  const spotted = dedupePoints(
    'The sender address is support@chase-secure-verify.top, which is not the bank’s domain.',
    ['Impersonation of Chase Bank.'],
  );
  assert.ok(spotted.some((line) => line.includes('support@chase-secure-verify.top')));
});

test('dedupe: the second live wording — "This message is a phishing scam attempting to steal …" — drops against the four live flags', () => {
  // Observed in the 00:02 re-check: the backend reworded the summary between runs.
  // restatesVerdict catches the "This message is a … phishing" opening, and the
  // structural rule is the backstop: coverage 5/14 (0.36) is above the 0.3
  // threshold and the sentence carries no concrete token the flags lack.
  const spotted = dedupePoints(
    'This message is a phishing scam attempting to steal your bank account details by impersonating Chase Bank and creating a false sense of urgency',
    BANK_SMS_LIVE.redFlags,
  );
  assert.deepEqual(spotted, [
    'Impersonation of a bank (Chase)',
    'Urgent and threatening language ("temporarily locked", "unusual activity", "24 hours", "permanent suspension")',
    'Request to click a link to "verify identity"',
    'Suspicious domain name (`.top` TLD, multiple hyphens, attempts to mimic brand)',
  ]);
});

test('dedupe: a low-coverage abstract restatement with no new concrete token is dropped', () => {
  // Coverage 2/6 (0.33) — below the old 0.5 threshold, so the old rule kept
  // it; above the new 0.3 threshold, so the structural rule drops it. It
  // matches no verdict pattern and names no domain, phone, amount, brand,
  // or date the flags lack. This is the class the old rule could never catch.
  const spotted = dedupePoints(
    'The note threatens to lock your account if you do not act quickly.',
    BANK_SMS_LIVE.redFlags,
  );
  assert.deepEqual(spotted, [
    'Impersonation of a bank (Chase)',
    'Urgent and threatening language ("temporarily locked", "unusual activity", "24 hours", "permanent suspension")',
    'Request to click a link to "verify identity"',
    'Suspicious domain name (`.top` TLD, multiple hyphens, attempts to mimic brand)',
  ]);
});

test('dedupe: a generic judgment line drops whether it arrives as a summary or as a flag', () => {
  const GENERIC = 'The link provided is not legitimate and is designed to steal your information';
  // As a summary sentence against the four live flags: coverage is 1/6,
  // below the 0.3 threshold, so the structural rule alone would keep it —
  // the generic-line filter is what drops it.
  assert.deepEqual(dedupePoints(GENERIC, BANK_SMS_LIVE.redFlags), [
    'Impersonation of a bank (Chase)',
    'Urgent and threatening language ("temporarily locked", "unusual activity", "24 hours", "permanent suspension")',
    'Request to click a link to "verify identity"',
    'Suspicious domain name (`.top` TLD, multiple hyphens, attempts to mimic brand)',
  ]);
  // As a flag: the rule never touched flags before; now it does.
  assert.deepEqual(dedupePoints('', [...BANK_SMS_LIVE.redFlags, `${GENERIC}.`]), [
    'Impersonation of a bank (Chase)',
    'Urgent and threatening language ("temporarily locked", "unusual activity", "24 hours", "permanent suspension")',
    'Request to click a link to "verify identity"',
    'Suspicious domain name (`.top` TLD, multiple hyphens, attempts to mimic brand)',
  ]);
});

test('dedupe: the four live flags survive the generic-line filter', () => {
  // Each real flag has either concrete detail or a mechanism, never a bare
  // judgment: "Chase" is a brand, the urgency line quotes the message, and
  // the other two describe a mechanism with no copula-judgment.
  assert.deepEqual(dedupePoints('', BANK_SMS_LIVE.redFlags), [
    'Impersonation of a bank (Chase)',
    'Urgent and threatening language ("temporarily locked", "unusual activity", "24 hours", "permanent suspension")',
    'Request to click a link to "verify identity"',
    'Suspicious domain name (`.top` TLD, multiple hyphens, attempts to mimic brand)',
  ]);
});

test('dedupe: "This message is a scam" drops even when it arrives as a flag', () => {
  const spotted = dedupePoints('', ['Impersonation of a bank (Chase)', 'This message is a scam']);
  assert.deepEqual(spotted, ['Impersonation of a bank (Chase)']);
});

test('threat intelligence: a summary sentence whose only new fact is a linked domain drops — the domain lives in Threat intelligence', () => {
  const spotted = dedupePoints(
    'The link goes to chase-secure-verify.top, which is not the real bank site.',
    ['Impersonation of a bank (Chase)'],
    ['http://chase-secure-verify.top/login'],
  );
  assert.deepEqual(spotted, ['Impersonation of a bank (Chase)']);
  // Without the links, the same sentence is kept — the rule only fires
  // when the domain is already shown in Threat intelligence.
  const withoutLinks = dedupePoints(
    'The link goes to chase-secure-verify.top, which is not the real bank site.',
    ['Impersonation of a bank (Chase)'],
  );
  assert.ok(withoutLinks.some((line) => line.includes('chase-secure-verify.top')));
});

test('threat intelligence: a summary naming only a linked domain drops end to end', () => {
  const card = normalizeMessageResult({
    verdict: 'Scam',
    scamType: 'Fake bank SMS (phishing)',
    summary: 'The link goes to chase-secure-verify.top, which is not the real bank site.',
    redFlags: ['Impersonation of a bank (Chase)', 'Urgent and threatening language'],
    nextSteps: ['Do not click the link.'],
    links: [{ url: 'http://chase-secure-verify.top/login', listed: false }],
  });
  assert.equal(card.status, 'complete');
  assert.ok(!card.spotted.some((line) => line.includes('chase-secure-verify.top')));
  assert.ok(card.links.some((link) => link.url.includes('chase-secure-verify.top')));
});

test('threat intelligence: a sentence naming a linked domain AND another new fact is kept', () => {
  const card = normalizeMessageResult({
    verdict: 'Scam',
    scamType: 'Fake bank SMS (phishing)',
    summary: 'The link goes to chase-secure-verify.top and asks for $500 by 12 Dec 2026.',
    redFlags: ['Impersonation of a bank (Chase)', 'Urgent and threatening language'],
    nextSteps: ['Do not click the link.'],
    links: [{ url: 'http://chase-secure-verify.top/login', listed: false }],
  });
  assert.equal(card.status, 'complete');
  assert.ok(card.spotted.some((line) => line.includes('chase-secure-verify.top')));
  assert.ok(card.links.some((link) => link.url.includes('chase-secure-verify.top')));
});

test('dedupe: a sentence at the coverage boundary is kept when it names a new money amount', () => {
  // Coverage 3/10 (0.30) — at the threshold — but "$500" is a concrete fact
  // the flags don't have, so the sentence stays.
  const spotted = dedupePoints(
    'The message impersonates Chase Bank and asks for a $500 gift card to unlock the account.',
    ['Impersonation of Chase Bank.'],
  );
  assert.deepEqual(spotted, [
    'Impersonation of Chase Bank',
    'The message impersonates Chase Bank and asks for a $500 gift card to unlock the account',
  ]);
});

test('dedupe: a sentence at the coverage boundary is kept when it names a new brand', () => {
  // Coverage 5/11 (0.45), but "Wells Fargo" is a brand the flags don't name.
  // "Chase Bank" in the same sentence is not new — the flags already say it.
  const spotted = dedupePoints(
    'The message impersonates Chase Bank, claims Wells Fargo flagged the transfer, and creates urgency.',
    ['Impersonation of Chase Bank.', 'Creates a false sense of urgency.'],
  );
  assert.deepEqual(spotted, [
    'Impersonation of Chase Bank',
    'Creates a false sense of urgency',
    'The message impersonates Chase Bank, claims Wells Fargo flagged the transfer, and creates urgency',
  ]);
});

test('dedupe: a sentence at the coverage boundary is kept when it names a new phone number', () => {
  // Coverage 3/10 (0.30), but the phone number is a concrete fact the flags
  // don't have. The number is shown as evidence from the user's own message,
  // in plain text — never as an instruction to call it.
  const spotted = dedupePoints(
    'The message impersonates Chase Bank and tells you to call 555-014-7789 to verify.',
    ['Impersonation of Chase Bank.'],
  );
  assert.deepEqual(spotted, [
    'Impersonation of Chase Bank',
    'The message impersonates Chase Bank and tells you to call 555-014-7789 to verify',
  ]);
});

test('next steps: a distinct step that shares generic words with the primary action is kept', () => {
  const card = normalizeMessageResult({
    verdict: 'Scam',
    scamType: 'Employment scam / Impersonation scam',
    summary: 'Fake job offer.',
    redFlags: ['Impersonation of a well-known company (Amazon).'],
    nextSteps: ['Report the message to Amazon through its official site.'],
  });
  assert.equal(card.status, 'complete');
  assert.ok(card.nextSteps.some((step) => step.includes('Report the message')));
});

test('next steps: a step asking for a distinct outcome is kept even when it shares the bank/card channel words', () => {
  // Documented over-drop, now fixed: "Ask your bank to issue a new card"
  // used to drop because it shares "bank" + "card" with the boxed action.
  // A new card (or a freeze) is a different action from "call your bank".
  // Each step is checked in its own card: two near-identical steps in one
  // card collapse against each other, which is correct dedupe, not the bug.
  const newCard = normalizeMessageResult({
    verdict: 'Scam',
    scamType: 'Bank scam',
    summary: 'Your account is locked.',
    redFlags: ['Urgent account action.'],
    nextSteps: ['Ask your bank to issue a new card', 'Do not click the link.'],
  });
  assert.equal(newCard.status, 'complete');
  assert.ok(newCard.nextSteps.some((step) => step.includes('issue a new card')));
  assert.ok(newCard.nextSteps.some((step) => step.includes('Do not click the link')));

  const freeze = normalizeMessageResult({
    verdict: 'Scam',
    scamType: 'Bank scam',
    summary: 'Your account is locked.',
    redFlags: ['Urgent account action.'],
    nextSteps: ['Ask your bank to freeze your card', 'Do not click the link.'],
  });
  assert.equal(freeze.status, 'complete');
  assert.ok(freeze.nextSteps.some((step) => step.includes('freeze your card')));
  assert.ok(freeze.nextSteps.some((step) => step.includes('Do not click the link')));
});

test('next steps: a step that only repeats the contact instruction, with no distinct outcome, is still dropped', () => {
  const card = normalizeMessageResult({
    verdict: 'Scam',
    scamType: 'Bank scam',
    summary: 'Your account is locked.',
    redFlags: ['Urgent account action.'],
    nextSteps: ['Contact your bank on the number on your card to check your account', 'Do not click the link.'],
  });
  assert.equal(card.status, 'complete');
  assert.deepEqual(card.nextSteps, ['Do not click the link']);
});

test('next steps: the live Bank SMS contact-repeat step drops against the boxed bank action', () => {
  // Regression caught by the live PR #41 preview check: this step survived
  // next to "Open your bank's app, or call the number on your card." — the
  // exact repeat PR #40's polish fix 2 had removed. Root cause: the
  // DISTINCT_OBJECTS guard used wordsMatch, and "suspicious" (in "from the
  // suspicious message") shares a 4-letter stem prefix with "suspended"
  // ("suspiciou" vs "suspend"), so the guard fired and the step was kept.
  // The guard now uses exact equality, so "suspicious" no longer matches
  // any distinct outcome and the repeat drops.
  const card = normalizeMessageResult({
    verdict: 'Scam',
    scamType: 'Bank scam',
    summary: 'Your account is locked.',
    redFlags: ['Urgent account action.'],
    nextSteps: [
      'If you are concerned about your Chase account, contact Chase directly using the official phone number on your bank card or their official website (do not use any contact information from the suspicious message)',
      'Do not click the link.',
    ],
  });
  assert.equal(card.status, 'complete');
  assert.deepEqual(card.nextSteps, ['Do not click the link']);
});

test('next steps: "suspicious" alone never counts as a distinct outcome', () => {
  // The same false positive in miniature: a step that repeats the primary
  // action and only mentions the suspicious message must drop — "suspicious"
  // is not a distinct outcome, and must not trip the DISTINCT_OBJECTS guard.
  const card = normalizeMessageResult({
    verdict: 'Scam',
    scamType: 'Bank scam',
    summary: 'Your account is locked.',
    redFlags: ['Urgent account action.'],
    nextSteps: ['Contact your bank on the number on your card — ignore the suspicious message', 'Do not click the link.'],
  });
  assert.equal(card.status, 'complete');
  assert.deepEqual(card.nextSteps, ['Do not click the link']);
});

test('next steps: distinct-outcome keeps still pass after the exact-equality guard fix', () => {
  // Each step is checked in its own card: two near-identical steps in one
  // card collapse against each other, which is correct dedupe, not the bug.
  const newCard = normalizeMessageResult({
    verdict: 'Scam',
    scamType: 'Bank scam',
    summary: 'Your account is locked.',
    redFlags: ['Urgent account action.'],
    nextSteps: ['Ask your bank to issue a new card', 'Do not click the link.'],
  });
  assert.equal(newCard.status, 'complete');
  assert.ok(newCard.nextSteps.some((step) => step.includes('issue a new card')));

  const freeze = normalizeMessageResult({
    verdict: 'Scam',
    scamType: 'Bank scam',
    summary: 'Your account is locked.',
    redFlags: ['Urgent account action.'],
    nextSteps: ['Ask your bank to freeze your card', 'Do not click the link.'],
  });
  assert.equal(freeze.status, 'complete');
  assert.ok(freeze.nextSteps.some((step) => step.includes('freeze your card')));

  const report = normalizeMessageResult({
    verdict: 'Scam',
    scamType: 'Employment scam / Impersonation scam',
    summary: 'Fake job offer.',
    redFlags: ['Impersonation of a well-known company (Amazon).'],
    nextSteps: ['Report the message to Amazon through its official site.'],
  });
  assert.equal(report.status, 'complete');
  assert.ok(report.nextSteps.some((step) => step.includes('Report the message')));
});

test('disclaimer: "guidance, not a guarantee" is a card footer, never an unverified item', () => {
  const source = readFileSync(new URL('../src/components/scamcheck/ScamChecker.tsx', import.meta.url), 'utf8');
  const verdictStart = source.indexOf('function MessageVerdict');
  const verdictEnd = source.indexOf('function IncompleteCheck');
  assert.ok(verdictStart > 0 && verdictEnd > verdictStart);
  const verdictBody = source.slice(verdictStart, verdictEnd);
  assert.doesNotMatch(verdictBody, /guidance, not a guarantee/);
  assert.doesNotMatch(verdictBody, /check-fine/);
  const flat = source.replace(/\s+/g, ' ');
  assert.match(flat, /Check another message <\/button> <p className="check-fine">ScamCheck gives guidance, not a guarantee\.<\/p>/);
  assert.match(flat, /Check another statement <\/button> <p className="check-fine">ScamCheck gives guidance, not a guarantee\.<\/p>/);
});

test('card styling: a suspicious URL wraps at "/" or "-" — never split mid-word', () => {
  const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  const rule = css.match(/\.check-result code \{[^}]*\}/);
  assert.ok(rule, 'check-result code rule found');
  assert.doesNotMatch(rule[0], /word-break:\s*break-all/);
  assert.match(rule[0], /overflow-wrap:\s*break-word/);
});

test('threat intelligence: the Bank SMS link lives in its own section, never in "What we spotted"', () => {
  const card = normalizeMessageResult(BANK_SMS_LIVE);
  assert.equal(card.status, 'complete');
  assert.equal(card.links.length, 1);
  assert.equal(card.links[0].url, 'http://chase-secure-verify.top/login');
  assert.equal(card.links[0].note, 'Not on a phishing blocklist — that does not make it safe.');
  // The link appears exactly once: in links, never as a spotted line.
  assert.ok(!card.spotted.some((line) => line.includes('chase-secure-verify')));

  // Render placement: the links list is in Threat intelligence, after
  // "What we couldn't verify" — and "What we spotted" holds only flag lines.
  const source = readFileSync(new URL('../src/components/scamcheck/ScamChecker.tsx', import.meta.url), 'utf8');
  const verdictStart = source.indexOf('function MessageVerdict');
  const verdictEnd = source.indexOf('function IncompleteCheck');
  assert.ok(verdictStart > 0 && verdictEnd > verdictStart);
  const verdictBody = source.slice(verdictStart, verdictEnd);
  assert.ok(verdictBody.indexOf('What we spotted') < verdictBody.indexOf('What we couldn’t verify'));
  assert.ok(verdictBody.indexOf('What we couldn’t verify') < verdictBody.indexOf('Threat intelligence'));
  const spottedBlock = verdictBody.slice(verdictBody.indexOf('What we spotted'), verdictBody.indexOf('What we couldn’t verify'));
  assert.doesNotMatch(spottedBlock, /check-links/);
  assert.doesNotMatch(spottedBlock, /link\.url/);
  const tiBlock = verdictBody.slice(verdictBody.indexOf('Threat intelligence'));
  assert.match(tiBlock, /check-links/);
  assert.match(tiBlock, /link\.url/);
  assert.match(tiBlock, /No links in this message to check\./);
});

test('threat intelligence: a message with no links says so honestly', () => {
  const card = normalizeMessageResult({
    verdict: 'Suspicious',
    scamType: 'Phishing',
    summary: 'This message asks for a gift card.',
    redFlags: ['Asks for payment by gift card.'],
    nextSteps: ['Do not send money.'],
  });
  assert.equal(card.status, 'complete');
  assert.deepEqual(card.links, []);
});

test('statement result: flagged charges get a bank action; a clean statement gets no action; malformed is incomplete', () => {
  const flagged = normalizeStatementResult({
    verdict: 'Suspicious',
    summary: 'Two charges look odd.',
    charges: [
      { merchant: 'XQZ*DGTLSRV 8833 HK', amount: '89.99', date: '10/08', flag: 'Unknown', reason: 'Unknown merchant, first seen.' },
      { merchant: 'NETFLIX.COM', amount: '15.49', date: '10/02', flag: 'Normal', reason: 'Known subscription.' },
    ],
    nextSteps: [],
  });
  assert.equal(flagged.status, 'complete');
  assert.match(flagged.primaryAction, /Call your bank on the number on your card/);
  assert.ok(flagged.spotted.some((line) => line.includes('XQZ*DGTLSRV')));
  assert.ok(flagged.notVerified.some((line) => line.includes('Only your bank can confirm fraud')));

  const clean = normalizeStatementResult({
    verdict: 'Safe',
    summary: 'Nothing unusual.',
    charges: [{ merchant: 'NETFLIX.COM', amount: '15.49', flag: 'Normal', reason: 'Known subscription.' }],
    nextSteps: [],
  });
  assert.equal(clean.status, 'complete');
  assert.equal(clean.verdictLabel, CLEAR_LABEL);
  assert.match(clean.primaryAction, /No action needed/);

  assert.deepEqual(normalizeStatementResult({ verdict: 'Suspicious', charges: [{ merchant: '', amount: '' }] }), { status: 'incomplete' });
});
