import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { readCredential } from '../netlify/functions/lib/badge-token.mjs';
import { reviewNote } from '../src/community/reviewNote.ts';

test('a hand-issued contributor credential verifies and a reported action stays labeled', () => {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const publicPem = publicKey.export({ type: 'spki', format: 'pem' });
  const env = {
    ...process.env,
    BADGE_SIGNING_KEY: Buffer.from(privateKey.export({ type: 'pkcs8', format: 'pem' })).toString('base64'),
  };
  const issued = spawnSync(process.execPath, [
    'scripts/issue-badge.mjs',
    '--name', 'ModGuard Test',
    '--tier', 'Contributor',
    '--contribution', 'Added a resource',
    '--origin', 'https://preview.example',
  ], { env, encoding: 'utf8' });
  assert.equal(issued.status, 0, issued.stderr);
  const verifyLine = issued.stdout.split('\n').find((line) => line.startsWith('verify: '));
  const token = decodeURIComponent(verifyLine.slice('verify: https://preview.example/verify?c='.length));
  const read = readCredential(token, publicPem);
  assert.equal(read.valid, true);
  assert.equal(read.payload.tier, 'Contributor');
  assert.equal(read.payload.contribution, 'Added a resource');
  assert.equal(read.payload.review, 'team-review');
  assert.equal(issued.stdout.includes('linkedin: https://www.linkedin.com/profile/add?'), true);

  const reported = spawnSync(process.execPath, [
    'scripts/issue-badge.mjs',
    '--name', 'ModGuard Test',
    '--tier', 'Guardian',
    '--contribution', 'Teaching session',
    '--reported', 'yes',
    '--origin', 'https://preview.example',
  ], { env, encoding: 'utf8' });
  const reportedToken = decodeURIComponent(reported.stdout.split('\n').find((line) => line.startsWith('verify: ')).slice('verify: https://preview.example/verify?c='.length));
  const reportedRead = readCredential(reportedToken, publicPem);
  assert.equal(reportedRead.payload.review, 'reported-by-member');
  assert.equal(reviewNote('reported-by-member').includes('not verified'), true);
  assert.equal(reviewNote('team-review').includes('Reviewed'), true);

  const missing = spawnSync(process.execPath, [
    'scripts/issue-badge.mjs',
    '--name', 'Ada',
    '--tier', 'Contributor',
    '--contribution', 'Added a resource',
  ], { env: { ...process.env, BADGE_SIGNING_KEY: '' }, encoding: 'utf8' });
  assert.equal(missing.status, 1);
  assert.equal(missing.stdout.includes('verify:'), false);
});

test('the contribution form is a static Netlify form with a consent box', () => {
  const html = readFileSync('index.html', 'utf8');
  const form = html.slice(html.indexOf('name="community-contribution"'), html.indexOf('name="community-join"'));
  assert.equal(form.includes('data-netlify="true"'), true);
  assert.equal(form.includes('netlify-honeypot="bot-field"'), true);
  for (const field of ['name', 'email', 'tier', 'contribution', 'proof', 'description', 'consent', 'bot-field']) {
    assert.equal(form.includes(`name="${field}"`), true, field);
  }
  const page = readFileSync('src/components/community/WaysToContribute.tsx', 'utf8');
  assert.equal(page.includes('personal details'), true);
  assert.equal(page.includes('not verified'), true);
  assert.equal(page.includes('formName="community-contribution"'), true);
});
