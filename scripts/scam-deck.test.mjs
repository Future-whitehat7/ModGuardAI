import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import test from 'node:test';
import { scamStories, storyForDay } from '../src/community/scamStories.ts';

test('the scam deck covers regions and picks today from the date', () => {
  assert.equal(scamStories.length >= 15, true);
  const regions = scamStories.map((story) => story.region).join(' | ');
  for (const name of ['United States', 'United Kingdom', 'Canada', 'Singapore', 'New Zealand']) {
    assert.equal(regions.includes(name), true, name);
  }
  const today = storyForDay('2026-11-30');
  assert.equal(today.index, 30 % scamStories.length);
  assert.equal(today.story, scamStories[today.index]);
  assert.equal(storyForDay('2026-11-30').story.id, storyForDay('2026-12-30').story.id);
  const next = (today.index + 1) % scamStories.length;
  const prev = (today.index - 1 + scamStories.length) % scamStories.length;
  assert.notEqual(scamStories[next].id, today.story.id);
  assert.notEqual(scamStories[prev].id, today.story.id);
  for (const story of scamStories) {
    assert.equal(story.flags.length >= 3 && story.flags.length <= 4, true);
    assert.equal(story.title.length > 8 && story.title.length < 48, true, story.title);
    assert.equal(story.title === story.summary, false);
    assert.equal(story.code.length >= 2, true);
    assert.equal(story.sourceUrl.startsWith('https://'), true);
    assert.equal(story.summary.includes('@'), false);
  }
});

test('every arcade image is a small webp with a credit', () => {
  const credits = JSON.parse(readFileSync('public/community/arcade/credits.json', 'utf8'));
  assert.equal(credits.length >= 12, true);
  const files = readdirSync('public/community/arcade').filter((name) => name.endsWith('.webp'));
  assert.equal(files.length, credits.length);
  for (const credit of credits) {
    const path = `public${credit.file}`;
    assert.equal(statSync(path).size < 150 * 1024, true, credit.file);
    assert.equal(['Public domain', 'CC0', 'CC BY 4.0'].includes(credit.license), true, credit.license);
    assert.equal(credit.source.startsWith('https://commons.wikimedia.org/'), true);
    assert.equal(credit.author.length > 0, true);
  }
});
