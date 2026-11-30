import assert from 'node:assert/strict';
import test from 'node:test';
import { COMMUNITY_GOALS, PROMPT_PRESETS, buildCommunityPrompt } from '../src/community/promptBuilder.ts';
import { filterResources, SECURITY_RESOURCES } from '../src/community/resources.ts';

test('a community prompt names the role and goal and skips blank details', () => {
  const prompt = buildCommunityPrompt({ role: 'soc', goal: 'incident', industry: '  ', region: 'Remote' });
  assert.equal(prompt.includes('SOC analyst'), true);
  assert.equal(prompt.includes('preserve evidence') || prompt.includes('Contain') || prompt.includes('contain'), true);
  assert.equal(prompt.includes('Industry'), false);
  assert.equal(prompt.includes('Region: Remote'), true);
  assert.equal(prompt.includes('Do not write malware'), true);
  assert.equal(prompt.includes('passwords, keys, or private customer data'), true);
});

test('presets build a prompt and the resource filter matches a name', () => {
  for (const preset of PROMPT_PRESETS) {
    const prompt = buildCommunityPrompt(preset.input);
    assert.equal(prompt.length > 80, true);
  }
  const goalIds = COMMUNITY_GOALS.map((goal) => goal.id);
  assert.equal(goalIds.includes('phishing'), true);
  assert.equal(goalIds.some((id) => id.includes('malware')), false);
  const found = filterResources('wayback', '');
  assert.equal(found.length, 1);
  assert.equal(found[0].name, 'Wayback Machine');
  assert.equal(filterResources('', 'Learn the basics').every((item) => item.category === 'Learn the basics'), true);
  assert.equal(SECURITY_RESOURCES.every((item) => item.url.startsWith('https://')), true);
});
