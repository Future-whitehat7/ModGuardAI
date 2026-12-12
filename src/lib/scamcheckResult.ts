/**
 * ScamCheck result card — display layer only.
 *
 * The live backend still returns an uncalibrated confidence percentage and
 * long prose. This module turns a raw upstream response into the small,
 * scannable card the UI renders. It never changes a verdict, never invents
 * data, and never shows a confidence number.
 *
 * Rules enforced here (see docs/scamcheck-result-release-gate.md):
 * - Confidence is dropped entirely. No percentage is ever surfaced.
 * - "Safe" is never shown as a word. A genuinely clean, completed check
 *   reads "No obvious indicators detected".
 * - An inconclusive or malformed response never becomes "safe". It becomes
 *   the incomplete state: "We couldn't complete this check."
 * - The same point never appears twice: the summary and the flags are
 *   collapsed into one short list, one idea per line. A summary sentence
 *   that restates the flags in different words is dropped, and a backend
 *   step that repeats the primary action is dropped too.
 * - Suspicious URLs are plain text. Nothing in a card is a link, and no
 *   card can open a link, send a report, or contact anyone.
 * - A listed link is named generically — "On a phishing blocklist." — never
 *   by source. The live backend's sources are the paused OpenPhish/Phishing
 *   Army feeds; naming one would surface a paused feed as a trust signal.
 * - Links live in their own "Threat intelligence" section, after "What we
 *   couldn't verify" — never inside "What we spotted". A link appears
 *   exactly once. A message with no links says so honestly.
 */

export type CardTone = 'scam' | 'suspicious' | 'clear';

export interface CardLink {
  url: string;
  note: string;
}

export interface MessageCard {
  status: 'complete';
  verdictLabel: string;
  verdictTone: CardTone;
  scamType: string;
  /** One concrete independent action. Shown first, above everything else. */
  primaryAction: string;
  /** What we spotted — one idea per line, no duplicates, no prose. */
  spotted: string[];
  /** What we couldn't verify — honest limits of this check. */
  notVerified: string[];
  /** Remaining backend next steps, deduped against the primary action. */
  nextSteps: string[];
  /** Links found in the message, as plain text with a neutral note. A listed
   *  link is named generically — never by source (see the header rules). */
  links: CardLink[];
}

export interface ChargeLine {
  merchant: string;
  amount: string;
  date?: string;
  flag: string;
  reason: string;
}

export interface StatementCard {
  status: 'complete';
  verdictLabel: string;
  verdictTone: CardTone;
  primaryAction: string;
  spotted: string[];
  notVerified: string[];
  nextSteps: string[];
}

export type NormalizedResult =
  | MessageCard
  | StatementCard
  | { status: 'incomplete' };

export const INCOMPLETE_HEADING = 'We couldn’t complete this check.';
export const CLEAR_LABEL = 'No obvious indicators detected';
export const GENERIC_ACTION =
  'Contact the company through a channel you already trust — not a link or number in this message.';

/** A failure from the check request. `service` means the check itself failed (not the input). */
export class CheckFailure extends Error {
  readonly service: boolean;

  constructor(message: string, service: boolean) {
    super(message);
    this.service = service;
  }
}

/** HTTP status → service failure (the check failed) vs input error (fix the input). */
export function failureFromStatus(status: number, message: string): CheckFailure {
  return new CheckFailure(message, status === 429 || status >= 500);
}

/** Network error, timeout, or unparseable response — always a service failure. */
export function serviceFailure(message: string = INCOMPLETE_HEADING): CheckFailure {
  return new CheckFailure(message, true);
}

const VERDICT_MAP: Record<string, { label: string; tone: CardTone }> = {
  scam: { label: 'Scam', tone: 'scam' },
  fraud: { label: 'Scam', tone: 'scam' },
  suspicious: { label: 'Suspicious', tone: 'suspicious' },
  safe: { label: CLEAR_LABEL, tone: 'clear' },
  clean: { label: CLEAR_LABEL, tone: 'clear' },
  'no obvious indicators detected': { label: CLEAR_LABEL, tone: 'clear' },
};

function asNonEmptyString(value: unknown): string {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : '';
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).map((item) => item.trim());
}

const STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'it', 'its', 'this', 'that', 'to', 'of', 'for',
  'from', 'with', 'on', 'in', 'and', 'or', 'you', 'your', 'they', 'them', 'their', 'at', 'by',
  'be', 'has', 'have', 'not', 'no', 'do', 'does', 'did', 'as', 'if', 'when', 'after', 'before',
  'please', 'also', 'very', 'just', 'can', 'could', 'will', 'would', 'should', 'may', 'might',
  'we', 'our', 'he', 'she', 'his', 'her', 'him', 'me', 'my', 'us', 'one', 'but', 'so', 'than',
  'then', 'there', 'here', 'into', 'about', 'over', 'under', 'between', 'through', 'during',
]);

function contentWords(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length >= 3 && !STOPWORDS.has(word));
  return new Set(words);
}

function jaccard(left: Set<string>, right: Set<string>): number {
  if (left.size === 0 || right.size === 0) return 0;
  let shared = 0;
  for (const word of left) if (right.has(word)) shared += 1;
  return shared / (left.size + right.size - shared);
}

function commonPrefixLength(left: string, right: string): number {
  let shared = 0;
  while (shared < left.length && shared < right.length && left[shared] === right[shared]) shared += 1;
  return shared;
}

/** Light stem: strip common derivational suffixes so "urgency" matches "urgent" and "attempting" matches "attempts". Exact equality and the shared-prefix check below still do most of the work; this only closes the pairs a plain prefix misses. */
function stem(word: string): string {
  let stemmed = word;
  if (stemmed.endsWith('ies') && stemmed.length > 4) stemmed = `${stemmed.slice(0, -3)}y`;
  else if (stemmed.endsWith('es') && stemmed.length > 4) stemmed = stemmed.slice(0, -2);
  else if (stemmed.endsWith('s') && stemmed.length > 4 && !stemmed.endsWith('ss')) stemmed = stemmed.slice(0, -1);
  if (stemmed.endsWith('ing') && stemmed.length > 6) stemmed = stemmed.slice(0, -3);
  else if (stemmed.endsWith('ed') && stemmed.length > 5) stemmed = stemmed.slice(0, -2);
  if (stemmed.endsWith('ency') && stemmed.length > 6) stemmed = `${stemmed.slice(0, -4)}ent`;
  else if (stemmed.endsWith('ation') && stemmed.length > 7) stemmed = stemmed.slice(0, -5);
  else if (stemmed.endsWith('tion') && stemmed.length > 6) stemmed = stemmed.slice(0, -4);
  return stemmed;
}

/** Same word, or the same stem reworded ("impersonating" / "impersonation", "creating" / "creates", "urgency" / "urgent"). */
function wordsMatch(left: string, right: string): boolean {
  if (left === right) return true;
  const leftStem = stem(left);
  const rightStem = stem(right);
  if (leftStem === rightStem) return true;
  return commonPrefixLength(leftStem, rightStem) >= 4;
}

function normalizeText(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim().replace(/\.$/, ''))
    .filter((sentence) => sentence.length > 0);
}

/** Sentences that only restate the verdict add nothing — the verdict is already the header. That includes the prose form "This is a phishing scam attempting to …", where the type word sits between "a" and "scam". */
function restatesVerdict(sentence: string): boolean {
  return /this is (a |an )?(a )?scam/i.test(sentence)
    || /this (message )?is (a |an )?([\w-]+ ){0,3}?(scam|fraud|phishing)/i.test(sentence)
    || /this is not (a )?scam/i.test(sentence)
    || /no obvious indicators/i.test(sentence)
    || /looks (safe|legitimate|genuine)/i.test(sentence)
    || /appears to be (a )?scam/i.test(sentence)
    || /nothing (unusual|suspicious|found|wrong)/i.test(sentence)
    || /no (suspicious|unusual|issues|problems|red flags)/i.test(sentence);
}

function samePoint(left: string, right: string): boolean {
  const leftNorm = normalizeText(left);
  const rightNorm = normalizeText(right);
  if (leftNorm === rightNorm) return true;
  if (leftNorm.length > 0 && rightNorm.includes(leftNorm)) return true;
  if (rightNorm.length > 0 && leftNorm.includes(rightNorm)) return true;
  return jaccard(contentWords(left), contentWords(right)) >= 0.5;
}

/**
 * A summary sentence that restates the flags adds nothing — the flags already
 * say it, in the user's own spotted list. Dropped when at least half of its
 * content words already appear in the flag list (stem-aware, so
 * "impersonating Chase Bank and creating a false sense of urgency" is caught
 * by flags saying "Impersonation of Chase Bank" and "Creates a false sense
 * of urgency"). A sentence with a genuinely new fact stays: its words are
 * mostly not in the flags.
 */
function restatesFlags(sentence: string, flagWords: Set<string>): boolean {
  const words = [...contentWords(sentence)];
  if (words.length === 0) return false;
  let covered = 0;
  for (const word of words) {
    for (const flagWord of flagWords) {
      if (wordsMatch(word, flagWord)) {
        covered += 1;
        break;
      }
    }
  }
  return covered / words.length >= 0.5;
}

/**
 * Collapse a prose summary and a flag list into one short list, one idea per
 * line. Flags win over summary sentences that say the same thing — whether
 * worded identically or reworded.
 */
export function dedupePoints(summary: string, flags: string[]): string[] {
  const kept: string[] = [];
  const add = (line: string) => {
    const clean = line.trim().replace(/\.$/, '');
    if (clean.length === 0) return;
    if (kept.some((existing) => samePoint(existing, clean))) return;
    kept.push(clean);
  };
  for (const flag of flags) add(flag);
  const flagWords = new Set<string>();
  for (const line of kept) for (const word of contentWords(line)) flagWords.add(word);
  for (const sentence of splitSentences(summary)) {
    if (restatesVerdict(sentence)) continue;
    if (restatesFlags(sentence, flagWords)) continue;
    add(sentence);
  }
  return kept.slice(0, 5);
}

/** Words that name a contact channel. A backend step repeating the primary action's channel is the same action, reworded. */
const CONTACT_WORDS = new Set([
  'number', 'card', 'phone', 'call', 'contact', 'app', 'website', 'site', 'email', 'bank', 'account',
]);

/**
 * A step that tells the user to do what the boxed primary action already
 * tells them — same contact channel, reworded ("contact Chase directly using
 * the official phone number on the back of your card" vs "call the number on
 * your card"). Dropped only when at least two shared words name the channel,
 * so a distinct step that merely shares generic words ("Report the message
 * to Amazon through its official site") is kept.
 */
function sameActionAsPrimary(step: string, primaryAction: string): boolean {
  const primaryWords = contentWords(primaryAction);
  const stepWords = contentWords(step);
  let shared = 0;
  let sharedContact = 0;
  for (const word of stepWords) {
    for (const primaryWord of primaryWords) {
      if (wordsMatch(word, primaryWord)) {
        shared += 1;
        if (CONTACT_WORDS.has(word) || CONTACT_WORDS.has(primaryWord)) sharedContact += 1;
        break;
      }
    }
  }
  return shared >= 2 && sharedContact >= 2;
}

function dedupeSteps(steps: string[], primaryAction: string): string[] {
  const kept: string[] = [];
  for (const step of steps) {
    const clean = step.trim().replace(/\.$/, '');
    if (clean.length === 0) continue;
    if (samePoint(clean, primaryAction)) continue;
    if (sameActionAsPrimary(clean, primaryAction)) continue;
    if (kept.some((existing) => samePoint(existing, clean))) continue;
    kept.push(clean);
  }
  return kept.slice(0, 3);
}

const ACTION_RULES: { pattern: RegExp; action: string }[] = [
  {
    pattern: /bank|credit card|debit card|checking account|savings account|payment|invoice|chase|paypal|venmo|cash app|zelle|wire transfer/,
    action: 'Open your bank’s app, or call the number on your card.',
  },
  {
    pattern: /job|employment|hiring|recruit|work from home|job offer/,
    action: 'Apply only on the company’s official careers page — never through a link or number in this message.',
  },
  {
    pattern: /deliver|package|parcel|tracking|shipment|usps|fedex|\bups\b|dhl/,
    action: 'Track it on the carrier’s official site or app — not through a link in this message.',
  },
  {
    pattern: /crypto|investment|trading|bitcoin|usdt|guaranteed return|daily return/,
    action: 'Don’t send money or crypto. Check the offer on the company’s official site first.',
  },
];

/** One concrete independent action for a result, from its category — never invented about the message. */
export function primaryActionFor(scamType: string, summary: string): string {
  const haystack = `${scamType} ${summary}`.toLowerCase();
  for (const rule of ACTION_RULES) {
    if (rule.pattern.test(haystack)) return rule.action;
  }
  return GENERIC_ACTION;
}

function cardLinks(links: unknown): CardLink[] {
  if (!Array.isArray(links)) return [];
  const out: CardLink[] = [];
  for (const item of links) {
    if (typeof item !== 'object' || item === null) continue;
    const record = item as { url?: unknown; listed?: unknown };
    const url = asNonEmptyString(record.url);
    if (url.length === 0) continue;
    const listed = record.listed === true;
    // Generic on purpose: the backend's sources are the paused OpenPhish /
    // Phishing Army feeds, and naming one would surface a paused feed as a
    // trust signal. See docs/scamcheck-result-release-gate.md, check 2.
    out.push({
      url,
      note: listed
        ? 'On a phishing blocklist.'
        : 'Not on a phishing blocklist — that does not make it safe.',
    });
    if (out.length >= 3) break;
  }
  return out;
}

const MESSAGE_NOT_VERIFIED = [
  'We didn’t verify who sent this. A familiar name doesn’t prove the sender.',
  'We didn’t open any link in the message.',
];

export function normalizeMessageResult(data: unknown): MessageCard | { status: 'incomplete' } {
  if (typeof data !== 'object' || data === null) return { status: 'incomplete' };
  const record = data as Record<string, unknown>;
  const verdictKey = asNonEmptyString(record.verdict).toLowerCase();
  const verdict = VERDICT_MAP[verdictKey];
  if (!verdict) return { status: 'incomplete' };
  const summary = asNonEmptyString(record.summary);
  const flags = asStringArray(record.redFlags);
  const steps = asStringArray(record.nextSteps);
  const links = cardLinks(record.links);
  if (summary.length === 0 && flags.length === 0 && steps.length === 0 && links.length === 0) {
    return { status: 'incomplete' };
  }
  const scamType = asNonEmptyString(record.scamType);
  const primaryAction = primaryActionFor(scamType, summary);
  const notVerified = [...MESSAGE_NOT_VERIFIED];
  if (verdict.tone === 'suspicious') notVerified.push('This check can’t prove it either way.');
  if (verdict.tone === 'clear') notVerified.push('Nothing found doesn’t mean genuine. Stay cautious with links and payments.');
  return {
    status: 'complete',
    verdictLabel: verdict.label,
    verdictTone: verdict.tone,
    scamType,
    primaryAction,
    spotted: dedupePoints(summary, flags),
    notVerified,
    nextSteps: dedupeSteps(steps, primaryAction),
    links,
  };
}

const STATEMENT_NOT_VERIFIED = [
  'Only your bank can confirm fraud.',
  'We didn’t compare these charges with your own records.',
];

export function normalizeStatementResult(data: unknown): StatementCard | { status: 'incomplete' } {
  if (typeof data !== 'object' || data === null) return { status: 'incomplete' };
  const record = data as Record<string, unknown>;
  const verdictKey = asNonEmptyString(record.verdict).toLowerCase();
  const verdict = VERDICT_MAP[verdictKey];
  if (!verdict) return { status: 'incomplete' };
  const summary = asNonEmptyString(record.summary);
  const steps = asStringArray(record.nextSteps);
  const chargeLines: { line: string; rank: number }[] = [];
  const FLAG_ORDER = ['Unknown', 'Duplicate', 'Trial conversion', 'Recurring', 'Normal'];
  if (Array.isArray(record.charges)) {
    for (const item of record.charges) {
      if (typeof item !== 'object' || item === null) continue;
      const charge = item as Record<string, unknown>;
      const merchant = asNonEmptyString(charge.merchant);
      const amount = asNonEmptyString(charge.amount);
      const flag = asNonEmptyString(charge.flag);
      const reason = asNonEmptyString(charge.reason);
      const date = asNonEmptyString(charge.date);
      if (merchant.length === 0 || amount.length === 0) continue;
      const rank = FLAG_ORDER.includes(flag) ? FLAG_ORDER.indexOf(flag) : FLAG_ORDER.length;
      const line = `${flag.length > 0 ? `${flag}: ` : ''}${merchant} — ${amount}${date.length > 0 ? ` (${date})` : ''}${reason.length > 0 ? ` — ${reason}` : ''}`;
      if (!chargeLines.some((existing) => existing.line === line)) chargeLines.push({ line, rank });
    }
    chargeLines.sort((left, right) => left.rank - right.rank);
  }
  const charges = chargeLines.map((entry) => entry.line);
  if (summary.length === 0 && steps.length === 0 && charges.length === 0) {
    return { status: 'incomplete' };
  }
  const hasFlaggedCharge = charges.some((line) => !line.startsWith('Normal'));
  const primaryAction = hasFlaggedCharge
    ? 'Call your bank on the number on your card — not a number from the statement.'
    : 'No action needed. Keep the statement for your records.';
  return {
    status: 'complete',
    verdictLabel: verdict.label,
    verdictTone: verdict.tone,
    primaryAction,
    spotted: dedupePoints(summary, charges),
    notVerified: [...STATEMENT_NOT_VERIFIED],
    nextSteps: dedupeSteps(steps, primaryAction),
  };
}
