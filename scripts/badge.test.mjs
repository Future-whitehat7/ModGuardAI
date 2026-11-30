import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import test from 'node:test';
import { badgeBank, drawQuiz, gradeAnswers, PASS_RATIO, QUIZ_SIZE } from '../netlify/functions/lib/badge-bank.mjs';
import { BADGE_NAME, PUBLIC_KEY_PEM, readCredential, signCredential, signingKeyFromEnv } from '../netlify/functions/lib/badge-token.mjs';

test('the skill bank is large enough and a draw hides the answer', () => {
  assert.equal(badgeBank.length >= 30, true);
  assert.equal(PASS_RATIO, 0.8);
  const quiz = drawQuiz(badgeBank, QUIZ_SIZE, () => 0.5);
  assert.equal(quiz.length, 12);
  assert.equal('answer' in quiz[0], false);
  assert.equal(new Set(quiz.map((item) => item.id)).size, 12);
});

test('grading passes at 80 percent and fails below it', () => {
  const picked = badgeBank.slice(0, 12);
  const perfect = gradeAnswers(badgeBank, picked.map((item) => ({ id: item.id, choice: item.answer })));
  assert.equal(perfect.passed, true);
  assert.equal(perfect.correct, 12);
  const mixed = picked.map((item, index) => ({ id: item.id, choice: index < 9 ? item.answer : (item.answer === 0 ? 1 : 0) }));
  const almost = gradeAnswers(badgeBank, mixed);
  assert.equal(almost.correct, 9);
  assert.equal(almost.passed, false);
  assert.equal(almost.review[0].explanation.length > 10, true);
});

test('a signature verifies with the matching public key and fails when the body changes', () => {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const pem = publicKey.export({ type: 'spki', format: 'pem' });
  const signed = signCredential({
    name: 'Ada',
    badge: BADGE_NAME,
    score: 12,
    total: 12,
    issued: '2026-11-30',
  }, privateKey);
  const read = readCredential(signed.token, pem);
  assert.equal(read.valid, true);
  assert.equal(read.payload.name, 'Ada');
  assert.equal(read.payload.id, signed.id);
  const [body, signature] = signed.token.split('.');
  const flipped = `${body.slice(0, -1)}${body.endsWith('A') ? 'B' : 'A'}.${signature}`;
  assert.equal(readCredential(flipped, pem).valid, false);
  assert.equal(readCredential(signed.token, PUBLIC_KEY_PEM).valid, false);
});

test('a missing signing key is a clear stop, not a crash', () => {
  assert.equal(signingKeyFromEnv(''), null);
  assert.equal(signingKeyFromEnv('bm90LWEta2V5'), null);
  assert.equal(PUBLIC_KEY_PEM.includes('BEGIN PUBLIC KEY'), true);
});
