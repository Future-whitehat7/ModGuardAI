import { badgeBank, drawQuiz, QUIZ_SIZE } from './lib/badge-bank.mjs';

export default async () => {
  const questions = drawQuiz(badgeBank, QUIZ_SIZE);
  return new Response(JSON.stringify({
    questions,
    startedAt: Date.now(),
    minimumMs: 45000,
  }), {
    status: 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
};

export const config = { path: '/api/badge-quiz' };
