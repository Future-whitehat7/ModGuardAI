import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { detailsShouldOpen } from '../src/community/fold.ts';
import { CHANNEL_WAITLIST_COPY, COMMUNITY_CHANNEL_URL, channelHref } from '../src/community/channel.ts';
import { AUTHORIZED_TESTING, SHOWCASE_REPOS } from '../src/community/showcase.ts';

test('a closed section opens for its own deep link and not for an empty hash', () => {
  assert.equal(detailsShouldOpen('', false), false);
  assert.equal(detailsShouldOpen('#prompts', true), true);
  assert.equal(detailsShouldOpen('resources', false), false);
});

test('the safety-prompt task is gone and the chat link stays a placeholder', () => {
  const samples = readFileSync('src/community/samples.ts', 'utf8');
  const five = readFileSync('src/components/community/FiveMinute.tsx', 'utf8');
  const founding = readFileSync('src/components/community/Founding.tsx', 'utf8');
  assert.equal(samples.includes('Write one safety prompt'), false);
  assert.equal(five.includes('safety prompt'), false);
  assert.equal(founding.includes('safety prompt'), false);
  assert.equal(COMMUNITY_CHANNEL_URL, null);
  assert.equal(channelHref(null), '#waitlist-form');
  assert.equal(CHANNEL_WAITLIST_COPY.includes('Slack'), false);
  assert.equal(CHANNEL_WAITLIST_COPY.includes('WhatsApp'), false);
  assert.equal(CHANNEL_WAITLIST_COPY.includes('Telegram'), false);
});

test('showcase cards name a license and an upstream, and pentest cards carry the warning', () => {
  assert.equal(SHOWCASE_REPOS.length, 8);
  for (const repo of SHOWCASE_REPOS) {
    assert.equal(repo.url.startsWith('https://github.com/Future-whitehat7/'), true);
    assert.equal(repo.parent.includes('/'), true);
    assert.equal(repo.license.length > 0, true);
    assert.equal('stars' in repo, false);
    if (repo.authorizedOnly) assert.equal(AUTHORIZED_TESTING.includes('written permission'), true);
  }
  assert.equal(SHOWCASE_REPOS.find((repo) => repo.name === 'Ai-Cybersecurity-plugin')?.license, 'No license file');
  assert.equal(SHOWCASE_REPOS.find((repo) => repo.name === 'pentestAgent')?.parent, 'vxcontrol/pentagi');
});
