import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { tokenFromPaste } from '../src/community/badgePaste.ts';

test('a bare verify page asks for a link and a pasted url yields its token', () => {
  assert.equal(tokenFromPaste(''), '');
  assert.equal(tokenFromPaste('  abc.def  '), 'abc.def');
  assert.equal(tokenFromPaste('https://preview.example/verify?c=tok-1'), 'tok-1');
  assert.equal(tokenFromPaste('https://preview.example/verify?c=a%2Eb'), 'a.b');
  assert.equal(tokenFromPaste('https://preview.example/verify'), '');
  const page = readFileSync('src/pages/VerifyBadge.tsx', 'utf8');
  const cert = readFileSync('src/components/community/Certificate.tsx', 'utf8');
  assert.equal(page.includes("setState('empty')"), true);
  assert.equal(page.includes('Check a ModGuard badge') || cert.includes('Check a ModGuard badge'), true);
  assert.equal(cert.includes('Open a badge link, or paste one here to check it.'), true);
  assert.equal(cert.includes('Not verified'), true);
  assert.equal(page.includes("setState('invalid')"), true);
});
