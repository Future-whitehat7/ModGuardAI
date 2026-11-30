import { badgeBank, gradeAnswers, MIN_MS } from './lib/badge-bank.mjs';
import { BADGE_NAME, signCredential, signingKeyFromEnv } from './lib/badge-token.mjs';

const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };

export default async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'POST only' }), { status: 405, headers });
  }
  let body;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'The answers did not parse.' }), { status: 400, headers });
  }
  if (body?.peek && Array.isArray(body.answers) && body.answers.length === 1) {
    const result = gradeAnswers(badgeBank, body.answers);
    const item = result.review[0];
    return new Response(JSON.stringify(item || { ok: false, explanation: 'That question is not in this round.' }), { status: 200, headers });
  }
  const name = String(body?.name || '').trim().slice(0, 60);
  const answers = Array.isArray(body?.answers) ? body.answers.slice(0, 20) : [];
  const startedAt = Number(body?.startedAt);
  const elapsed = Date.now() - startedAt;
  if (!name) {
    return new Response(JSON.stringify({ error: 'Add the name you want on the badge.' }), { status: 400, headers });
  }
  if (!Number.isFinite(startedAt) || elapsed < MIN_MS) {
    return new Response(JSON.stringify({
      error: 'That round was too fast to grade. Take the time to read each one, then submit again.',
    }), { status: 400, headers });
  }
  const result = gradeAnswers(badgeBank, answers);
  const key = signingKeyFromEnv(process.env.BADGE_SIGNING_KEY);
  if (!result.passed) {
    return new Response(JSON.stringify({ ...result, badge: null }), { status: 200, headers });
  }
  if (!key) {
    return new Response(JSON.stringify({
      ...result,
      badge: null,
      message: 'Badges are temporarily unavailable.',
    }), { status: 200, headers });
  }
  const issued = new Date().toISOString().slice(0, 10);
  const signed = signCredential({
    name,
    badge: BADGE_NAME,
    score: result.correct,
    total: result.total,
    issued,
  }, key);
  return new Response(JSON.stringify({
    ...result,
    badge: { ...signed, name, badge: BADGE_NAME, score: result.correct, total: result.total, issued },
  }), { status: 200, headers });
};

export const config = { path: '/api/badge-grade' };
