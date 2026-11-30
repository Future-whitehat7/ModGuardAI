import { badgeBank, boundAnswers, MAX_MS, MIN_MS } from './lib/badge-bank.mjs';
import { BADGE_NAME, readSession, signCredential, signingKeyFromEnv } from './lib/badge-token.mjs';

const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };

function json(body, status) {
  return new Response(JSON.stringify(body), { status, headers });
}

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'The answers did not parse.' }, 400);
  }
  if (body && Object.prototype.hasOwnProperty.call(body, 'peek')) {
    return json({ error: 'Answer checks happen when you submit the round.' }, 400);
  }
  const key = signingKeyFromEnv(process.env.BADGE_SIGNING_KEY);
  if (!key) {
    return json({ badge: null, message: 'Badges are temporarily unavailable.' }, 200);
  }
  const session = readSession(body?.session, key);
  if (!session.valid) {
    return json({ error: 'That round could not be confirmed. Start again.' }, 400);
  }
  const elapsed = Date.now() - session.payload.startedAt;
  if (elapsed < MIN_MS) {
    return json({
      error: 'That round was too fast to grade. Take the time to read each one, then submit again.',
    }, 400);
  }
  if (elapsed > MAX_MS) {
    return json({ error: 'This round has expired. Start a new one.' }, 400);
  }
  const name = String(body?.name || '').trim().slice(0, 60);
  if (!name) return json({ error: 'Add the name you want on the badge.' }, 400);
  const bound = boundAnswers(badgeBank, session.payload.questionIds, body?.answers);
  if (!bound.ok) return json({ error: bound.error }, 400);
  const result = bound.result;
  if (!result.passed) return json({ ...result, badge: null }, 200);
  const issued = new Date().toISOString().slice(0, 10);
  const signed = signCredential({
    name,
    badge: BADGE_NAME,
    tier: 'Member',
    contribution: 'Skill check',
    review: 'signed-check',
    score: result.correct,
    total: result.total,
    issued,
  }, key);
  return json({
    ...result,
    badge: {
      ...signed,
      name,
      badge: BADGE_NAME,
      tier: 'Member',
      contribution: 'Skill check',
      review: 'signed-check',
      score: result.correct,
      total: result.total,
      issued,
    },
  }, 200);
};

export const config = { path: '/api/badge-grade' };
