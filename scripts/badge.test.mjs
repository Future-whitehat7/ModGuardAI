import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import test from 'node:test';
import grade from '../netlify/functions/badge-grade.mjs';
import quiz from '../netlify/functions/badge-quiz.mjs';
import { badgeBank, boundAnswers, drawQuiz, gradeAnswers, PASS_RATIO, QUIZ_SIZE } from '../netlify/functions/lib/badge-bank.mjs';
import { BADGE_NAME, PUBLIC_KEY_PEM, readCredential, signCredential, signSession, signingKeyFromEnv } from '../netlify/functions/lib/badge-token.mjs';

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

function pemFrom(privateKey) {
  return Buffer.from(privateKey.export({ type: 'pkcs8', format: 'pem' })).toString('base64');
}

async function postGrade(body) {
  const response = await grade(new Request('https://modguard.test/api/badge-grade', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }));
  return { status: response.status, body: await response.json() };
}

test('a round is bound to a signed session and peek cannot reveal the key', async () => {
  const previous = process.env.BADGE_SIGNING_KEY;
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const other = generateKeyPairSync('ed25519');
  const publicPem = publicKey.export({ type: 'spki', format: 'pem' });
  process.env.BADGE_SIGNING_KEY = pemFrom(privateKey);
  try {
    const key = signingKeyFromEnv(process.env.BADGE_SIGNING_KEY);
    const ids = badgeBank.slice(0, QUIZ_SIZE).map((item) => item.id);
    const correct = ids.map((id) => {
      const item = badgeBank.find((question) => question.id === id);
      return { id, choice: item.answer };
    });
    const peek = await postGrade({ peek: true, answers: [{ id: ids[0], choice: 0 }] });
    assert.equal(peek.status, 400);
    assert.equal(JSON.stringify(peek.body).includes(badgeBank[0].explanation), false);
    assert.equal(peek.body.ok, undefined);

    const opened = await quiz();
    const openedBody = await opened.json();
    assert.equal(typeof openedBody.session, 'string');
    assert.equal('answer' in openedBody.questions[0], false);
    assert.equal('startedAt' in openedBody, false);

    const fresh = signSession({ questionIds: ids, startedAt: Date.now(), nonce: 'fresh' }, key);
    const tooFast = await postGrade({
      name: 'ModGuard Test',
      session: fresh,
      startedAt: Date.now() - 120000,
      answers: correct,
    });
    assert.equal(tooFast.status, 400);
    assert.equal(tooFast.body.badge, undefined);
    assert.match(tooFast.body.error, /too fast/);

    const expired = signSession({ questionIds: ids, startedAt: Date.now() - (31 * 60 * 1000), nonce: 'old' }, key);
    const tooOld = await postGrade({ name: 'ModGuard Test', session: expired, answers: correct });
    assert.equal(tooOld.status, 400);
    assert.match(tooOld.body.error, /expired/);

    const ready = signSession({ questionIds: ids, startedAt: Date.now() - 46000, nonce: 'ready' }, key);
    const duplicates = await postGrade({
      name: 'ModGuard Test',
      session: ready,
      answers: Array.from({ length: 10 }, () => ({ id: ids[0], choice: badgeBank[0].answer })),
    });
    assert.equal(duplicates.status, 400);
    assert.equal(duplicates.body.badge, undefined);
    assert.equal(JSON.stringify(duplicates.body).includes(badgeBank[0].explanation), false);
    const repeated = boundAnswers(badgeBank, ids, Array.from({ length: 12 }, () => correct[0]));
    assert.equal(repeated.ok, false);

    const foreign = signSession({ questionIds: ids, startedAt: Date.now() - 46000, nonce: 'foreign' }, other.privateKey);
    const foreignGrade = await postGrade({ name: 'ModGuard Test', session: foreign, answers: correct });
    assert.equal(foreignGrade.status, 400);
    const [sessionBody, sessionMac] = ready.split('.');
    const flipped = `${sessionBody}.${sessionMac[0] === 'A' ? 'B' : 'A'}${sessionMac.slice(1)}`;
    const tampered = await postGrade({ name: 'ModGuard Test', session: flipped, answers: correct });
    assert.equal(tampered.status, 400);

    const passed = await postGrade({ name: 'ModGuard Test', session: ready, answers: correct });
    assert.equal(passed.status, 200);
    assert.equal(passed.body.passed, true);
    assert.equal(passed.body.review.length, 12);
    assert.equal(typeof passed.body.review[0].correctChoice, 'string');
    const verified = readCredential(passed.body.badge.token, publicPem);
    assert.equal(verified.valid, true);
    assert.equal(verified.payload.name, 'ModGuard Test');
    assert.equal(verified.payload.badge, BADGE_NAME);
    assert.equal(verified.payload.score, 12);
    assert.equal(readCredential(ready, publicPem).valid, false);

    delete process.env.BADGE_SIGNING_KEY;
    const practice = await quiz();
    const practiceBody = await practice.json();
    assert.equal(practiceBody.session, null);
    assert.equal(practiceBody.practice, true);
    const unavailable = await postGrade({ name: 'ModGuard Test', session: ready, answers: correct });
    assert.equal(unavailable.status, 200);
    assert.equal(unavailable.body.badge, null);
    assert.equal(unavailable.body.message, 'Badges are temporarily unavailable.');
    assert.equal(unavailable.body.review, undefined);
  } finally {
    if (previous === undefined) delete process.env.BADGE_SIGNING_KEY;
    else process.env.BADGE_SIGNING_KEY = previous;
  }
});
