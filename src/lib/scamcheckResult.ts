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
 *   collapsed into one short list, one idea per line. A summary sentence is
 *   kept only when it adds a concrete new fact — a domain/URL, phone number,
 *   money amount, brand/name, or date the flags don't name — or is
 *   substantially non-overlapping with the flags; otherwise it is dropped.
 *   The rule is structural, not a list of phrasings: the old word-overlap
 *   heuristic failed twice on live data because the backend rewords its
 *   flags. A line that only judges the message ("is not legitimate",
 *   "designed to steal") with no concrete detail is dropped too — flags as
 *   well as summaries, because the backend returns judgment lines as
 *   flags. And a summary sentence whose only new fact is a domain already
 *   shown in Threat intelligence is dropped — the domain appears once,
 *   there. A backend step that repeats the primary action is dropped too,
 *   unless it asks for a distinct outcome (a new card, a dispute, a freeze).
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

/** Share of a sentence's content words that already appear in the flags (stem-aware). */
function coverageOf(sentence: string, flagWords: Set<string>): number {
  const words = [...contentWords(sentence)];
  if (words.length === 0) return 0;
  let covered = 0;
  for (const word of words) {
    for (const flagWord of flagWords) {
      if (wordsMatch(word, flagWord)) {
        covered += 1;
        break;
      }
    }
  }
  return covered / words.length;
}

/**
 * Restatement threshold. The old 0.5 let reworded restatements through: the
 * live Bank SMS summary scored 4/14 (0.29) against the live flags with a
 * plain prefix match, and 5/14 (0.36) with stemming — a restatement that
 * still says nothing new. 0.3 drops that class while keeping genuinely
 * non-overlapping sentences.
 */
const RESTATEMENT_COVERAGE = 0.3;

/** Generic words that can appear in a capitalized run without making it a
 *  new name — "Chase Bank" is not new when the flags already say "bank
 *  (Chase)". A run counts as a new name only when it has a non-generic
 *  word the flags don't already contain. */
const GENERIC_NAME_WORDS = new Set([
  'bank', 'account', 'company', 'team', 'support', 'service', 'services',
  'group', 'department', 'security', 'fraud', 'message', 'email', 'website',
  'site', 'link', 'card', 'phone', 'number', 'payment', 'money', 'person',
  'people', 'user', 'customer', 'member', 'agent', 'representative', 'officer',
  'staff', 'center', 'centre', 'help', 'desk',
]);

const CAPITAL_STOPWORDS = new Set([
  'the', 'this', 'that', 'these', 'those', 'a', 'an', 'and', 'but', 'or',
  'if', 'when', 'after', 'before', 'it', 'its', 'he', 'she', 'we', 'you',
  'they', 'his', 'her', 'their', 'our', 'your', 'my', 'is', 'are', 'was',
  'were', 'be', 'has', 'have', 'do', 'does', 'did', 'can', 'could', 'will',
  'would', 'should', 'may', 'might', 'not', 'no', 'one', 'in', 'on', 'at',
  'to', 'of', 'for', 'from', 'with', 'by', 'as', 'so', 'than', 'then',
]);

/**
 * Bare domains named in a sentence: from email addresses and from URLs
 * (with or without a scheme). Lowercased and deduped. A bare TLD on its
 * own (".top") is not a domain — the pattern needs a label before the dot.
 */
function extractDomains(sentence: string): string[] {
  const domains = new Set<string>();
  for (const match of sentence.matchAll(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi)) {
    domains.add(match[0].toLowerCase().split('@')[1]);
  }
  for (const match of sentence.matchAll(/(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,})(?:\/[^\s]*)?/gi)) {
    domains.add(match[1].toLowerCase());
  }
  return [...domains];
}

/** Domains a sentence names that the flags don't — bare-domain compare, so
 *  "support@chase-secure-verify.top" counts as new only when the domain
 *  itself is absent from the flags. */
function newDomains(sentence: string, flagText: string): string[] {
  const flagNorm = normalizeText(flagText);
  return extractDomains(sentence).filter((domain) => !flagNorm.includes(normalizeText(domain)));
}

/** Capitalized-word runs in a sentence, with whether each starts the
 *  sentence. */
function capitalizedNameRuns(sentence: string): { words: string[]; startsSentence: boolean }[] {
  const tokens = sentence
    .split(/\s+/)
    .map((token) => token.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '').replace(/'s$/i, ''));
  const isCapitalized = (token: string): boolean =>
    token.length >= 2 && !CAPITAL_STOPWORDS.has(token.toLowerCase())
    && (/^[A-Z][a-z]+$/.test(token) || /^[A-Z]{2,}$/.test(token));
  const runs: { words: string[]; startsSentence: boolean }[] = [];
  let run: string[] = [];
  let runStart = -1;
  tokens.forEach((token, index) => {
    if (isCapitalized(token)) {
      if (run.length === 0) runStart = index;
      run.push(token);
    } else if (run.length > 0) {
      runs.push({ words: run, startsSentence: runStart === 0 });
      run = [];
    }
  });
  if (run.length > 0) runs.push({ words: run, startsSentence: runStart === 0 });
  return runs;
}

/** The non-generic words of a capitalized run, or null when the run names
 *  nothing — "Chase Bank" names the bank; a lone "Suspicious" at the
 *  sentence start is positional, not a name. A run at the start of the
 *  sentence counts only when it is at least two words. */
function nameRunContent(entry: { words: string[]; startsSentence: boolean }): string[] | null {
  if (entry.startsSentence && entry.words.length < 2) return null;
  const content = entry.words
    .map((word) => word.toLowerCase())
    .filter((word) => !GENERIC_NAME_WORDS.has(word) && !STOPWORDS.has(word));
  return content.length > 0 ? content : null;
}

/**
 * A concrete token is a specific, checkable fact: a domain/URL, a phone
 * number, a money amount, a brand/name, or a date. Returns true when the
 * sentence carries at least one that does not appear in the flags. This is
 * a shape check, not a phrasing list — it is what lets a sentence survive
 * the coverage rule below.
 */
function hasNewConcreteToken(sentence: string, flagText: string, flagWords: Set<string>): boolean {
  return newDomains(sentence, flagText).length > 0 || hasNewNonDomainToken(sentence, flagText, flagWords);
}

/** The non-domain half of hasNewConcreteToken: a phone number, money
 *  amount, date, or brand/name the flags don't already carry. */
function hasNewNonDomainToken(sentence: string, flagText: string, flagWords: Set<string>): boolean {
  const flagNorm = normalizeText(flagText);
  const flagDigitRuns = flagText.match(/\d+/g) ?? [];

  // Phone numbers: seven or more digits, separators allowed.
  for (const match of sentence.matchAll(/\+?\d[\d\s().-]{5,}\d/g)) {
    const digits = match[0].replace(/\D/g, '');
    if (digits.length >= 7 && !flagDigitRuns.some((run) => run.includes(digits) || digits.includes(run))) return true;
  }

  // Money: $1,234.56, £50, €100, "200 dollars".
  for (const match of sentence.matchAll(/[$£€]\s?[\d,]+(?:\.\d{1,2})?/g)) {
    const amount = match[0].toLowerCase().replace(/[\s,]/g, '');
    if (!flagText.toLowerCase().replace(/[\s,]/g, '').includes(amount)) return true;
  }
  for (const match of sentence.matchAll(/\b\d[\d,]*\s?(?:dollars|usd|gbp|eur|pounds|naira)\b/gi)) {
    if (!flagNorm.includes(normalizeText(match[0]))) return true;
  }

  // Dates: 2026-12-12, 10/08, 12 Dec 2026, October 8.
  for (const match of sentence.matchAll(/\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b|\b\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{2,4}\b|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}(?:,?\s+\d{2,4})?\b/gi)) {
    if (!flagNorm.includes(normalizeText(match[0]))) return true;
  }

  // Brand / proper names: a capitalized run counts only when it has a
  // non-generic word the flags don't already contain.
  for (const entry of capitalizedNameRuns(sentence)) {
    const content = nameRunContent(entry);
    if (content === null) continue;
    const isNew = content.some(
      (word) => ![...flagWords].some((flagWord) => wordsMatch(word, flagWord)),
    );
    if (isNew) return true;
  }
  return false;
}

/**
 * Structural restatement check. A summary sentence is dropped when it adds
 * nothing the flags don't already say: its word-coverage against the flags
 * is at least RESTATEMENT_COVERAGE and it carries no concrete new fact.
 * A sentence is KEPT when it names something concrete the flags don't — a
 * domain/URL, phone number, money amount, brand/name, or date — or when its
 * coverage is below the threshold (substantially non-overlapping).
 *
 * Honest residual: a restatement paraphrased in entirely different words
 * (coverage near zero, no concrete token) still survives — the display
 * layer cannot tell a paraphrase from new information. The complete fix is
 * a structured backend response / the deterministic engine, not more
 * display-layer repair.
 */
function restatesFlags(sentence: string, flagWords: Set<string>, flagText: string): boolean {
  if (coverageOf(sentence, flagWords) < RESTATEMENT_COVERAGE) return false;
  return !hasNewConcreteToken(sentence, flagText, flagWords);
}

/**
 * Whether a line carries any concrete detail at all — a domain/URL, phone
 * number, money amount, date, quoted phrase, or capitalized brand/name.
 * Presence-only, not compared against the flags: a bare TLD (".top") is
 * not a domain, and a lone capitalized word at the sentence start is
 * positional, not a name. A false positive here only keeps a line, never
 * drops one.
 */
function hasConcreteDetail(line: string): boolean {
  if (extractDomains(line).length > 0) return true;
  for (const match of line.matchAll(/\+?\d[\d\s().-]{5,}\d/g)) {
    if (match[0].replace(/\D/g, '').length >= 7) return true;
  }
  if (/[$£€]\s?[\d,]+(?:\.\d{1,2})?/.test(line)) return true;
  if (/\b\d[\d,]*\s?(?:dollars|usd|gbp|eur|pounds|naira)\b/i.test(line)) return true;
  if (/\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b|\b\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{2,4}\b|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}(?:,?\s+\d{2,4})?\b/i.test(line)) return true;
  // Quoted phrases are specific wording from the message. A double-quoted
  // span counts; a single-quoted span counts only when it starts with a
  // capital or a digit, so an apostrophe ("sender's", "don't") doesn't.
  if (/"[^"]+"|[‘“][^’”]+[’”]|'[A-Z0-9][^']*'/.test(line)) return true;
  for (const entry of capitalizedNameRuns(line)) {
    if (nameRunContent(entry) !== null) return true;
  }
  return false;
}

/**
 * Verdict-judgment phrasings: a line that only judges the message, with no
 * mechanism and no detail. A copula + judgment ("is not legitimate",
 * "is a scam"), a bare "not genuine", an intent-to-steal construction
 * ("designed to steal"), or a seems/looks/appears judgment. A bare
 * adjective with no copula ("Suspicious domain name…") is NOT a judgment,
 * and neither is a mechanism description ("Request to verify identity via
 * an unsolicited link").
 */
const VERDICT_JUDGMENT_PATTERNS: RegExp[] = [
  /\b(is|isn't|is not|are|aren't|are not|was|wasn't|was not|were|were not)\s+(not\s+)?(a\s+)?(legitimate|genuine|real|fake|fraudulent|phishing|malicious|scam|fraud)\b/i,
  /\bnot\s+(legitimate|genuine|real)\b/i,
  /\b(designed|trying|attempting|attempts|wants|wanting|aims|aiming|intends|intending)\s+to\s+steal\b/i,
  /\b(seems|seem|looks|look|appears|appear)\s+(to\s+be\s+|like\s+)?(a\s+)?(scam|fake|fraud|fraudulent|phishing|malicious|illegitimate)\b/i,
];

/**
 * A generic line: no concrete detail AND only a verdict judgment. Applied
 * to the final spotted list — flags as well as summary sentences, because
 * the backend returns judgment lines as flags too ("The link provided is
 * not legitimate and is designed to steal your information"). The verdict
 * header already says what the message is; a line that adds no detail
 * adds nothing.
 */
function isGenericJudgmentLine(line: string): boolean {
  if (hasConcreteDetail(line)) return false;
  return VERDICT_JUDGMENT_PATTERNS.some((pattern) => pattern.test(line));
}

/** The bare host of a URL: scheme, "www.", path, query, and fragment
 *  stripped, lowercased. "http://chase-secure-verify.top/login" and
 *  "chase-secure-verify.top" are the same domain. */
function bareDomainOf(url: string): string {
  return url.toLowerCase().replace(/^[a-z][a-z0-9+.-]*:\/\//, '').replace(/^www\./, '').split(/[/:?#]/)[0];
}

/**
 * True when a sentence's only new concrete token is a domain that is
 * already shown in Threat intelligence. The domain is evidence there, with
 * its blocklist note — repeating it in "What we spotted" says it twice.
 * A sentence carrying any other new concrete token (a date, an amount,
 * another name) is kept. A sentence with no new domain at all is
 * untouched — it is governed by the other rules, not this one.
 */
function onlyNewTokenIsLinkedDomain(
  sentence: string,
  flagText: string,
  flagWords: Set<string>,
  linkDomains: Set<string>,
): boolean {
  const domains = newDomains(sentence, flagText);
  if (domains.length === 0) return false;
  if (!domains.every((domain) => linkDomains.has(domain))) return false;
  return !hasNewNonDomainToken(sentence, flagText, flagWords);
}

/**
 * Collapse a prose summary and a flag list into one short list, one idea per
 * line. Flags win over summary sentences that say the same thing — whether
 * worded identically or reworded.
 */
export function dedupePoints(summary: string, flags: string[], linkUrls: string[] = []): string[] {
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
  const flagText = kept.join(' ');
  const linkDomains = new Set(linkUrls.map((url) => bareDomainOf(url)).filter((domain) => domain.length > 0));
  for (const sentence of splitSentences(summary)) {
    if (restatesVerdict(sentence)) continue;
    if (restatesFlags(sentence, flagWords, flagText)) continue;
    if (linkDomains.size > 0 && onlyNewTokenIsLinkedDomain(sentence, flagText, flagWords, linkDomains)) continue;
    add(sentence);
  }
  // Generic judgment lines add nothing the verdict header doesn't already
  // say — drop them from the final list, flags as well as summaries.
  return kept.filter((line) => !isGenericJudgmentLine(line)).slice(0, 5);
}

/** Words that name a contact channel. A backend step repeating the primary action's channel is the same action, reworded. */
const CONTACT_WORDS = new Set([
  'number', 'card', 'phone', 'call', 'contact', 'app', 'website', 'site', 'email', 'bank', 'account',
]);

/** Words that name a distinct outcome of contacting the bank — a new card, a
 *  dispute, a freeze — rather than the contact itself. A step naming one is
 *  a different action from "call your bank", even when it shares the channel
 *  words ("bank", "card"). Matching against this set is EXACT word equality
 *  (see sameActionAsPrimary): the loose stem/prefix match must never be used
 *  here — "suspicious" shares a 4-letter prefix with "suspended" and would
 *  misfire on nearly every backend step, which mentions the suspicious
 *  message. The set already lists the inflected forms that matter
 *  (freeze/frozen, cancel/cancelled, suspend/suspended), so exact equality
 *  loses nothing. */
const DISTINCT_OBJECTS = new Set([
  'new', 'replacement', 'replace', 'reissue', 'dispute', 'freeze', 'frozen',
  'unfreeze', 'cancel', 'cancelled', 'block', 'blocked', 'report', 'refund',
  'chargeback', 'limit', 'pin', 'password', 'close', 'closed', 'suspend',
  'suspended', 'activate', 'deactivate', 'lost', 'stolen',
]);

/**
 * A step that tells the user to do what the boxed primary action already
 * tells them — same contact channel, reworded ("contact Chase directly using
 * the official phone number on the back of your card" vs "call the number on
 * your card"). Dropped only when at least two shared words name the channel,
 * so a distinct step that merely shares generic words ("Report the message
 * to Amazon through its official site") is kept. A step that asks for a
 * distinct outcome ("Ask your bank to issue a new card") is kept too — it
 * is a different action, not the same contact reworded.
 */
function sameActionAsPrimary(step: string, primaryAction: string): boolean {
  const primaryWords = contentWords(primaryAction);
  const stepWords = contentWords(step);
  // Exact equality only: wordsMatch would match "suspicious" against
  // "suspended" (stem "suspiciou" vs "suspend", shared prefix "susp" = 4),
  // so the guard fired on nearly every backend step and the contact-repeat
  // dedupe stopped working. The shared-words counting below still uses
  // wordsMatch — that part is correct, because it measures overlap with the
  // primary action, not membership in a fixed outcome set.
  for (const word of stepWords) {
    if (DISTINCT_OBJECTS.has(word)) return false;
  }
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
    spotted: dedupePoints(summary, flags, links.map((link) => link.url)),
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
