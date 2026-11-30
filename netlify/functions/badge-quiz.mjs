import { randomBytes } from 'node:crypto';
import { badgeBank, drawQuiz, MIN_MS, QUIZ_SIZE } from './lib/badge-bank.mjs';
import { signSession, signingKeyFromEnv } from './lib/badge-token.mjs';

const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };

export default async () => {
  const questions = drawQuiz(badgeBank, QUIZ_SIZE);
  const key = signingKeyFromEnv(process.env.BADGE_SIGNING_KEY);
  if (!key) {
    return new Response(JSON.stringify({
      questions,
      session: null,
      practice: true,
      minimumMs: MIN_MS,
    }), { status: 200, headers });
  }
  const session = signSession({
    questionIds: questions.map((item) => item.id),
    startedAt: Date.now(),
    nonce: randomBytes(16).toString('base64url'),
  }, key);
  return new Response(JSON.stringify({
    questions,
    session,
    practice: false,
    minimumMs: MIN_MS,
  }), { status: 200, headers });
};

export const config = { path: '/api/badge-quiz' };
