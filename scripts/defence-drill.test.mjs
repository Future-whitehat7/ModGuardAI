// Defence drill scoring tests. Follows the existing suite pattern
// (node:test, --experimental-strip-types, imports pure data from src).
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  countCorrectFlags,
  scenarios,
  totalFlags,
  totalFlagsAll,
} from '../src/lib/defenceDrill.ts';

test('the drill has five scenarios with 23 true flags', () => {
  assert.equal(scenarios.length, 5);
  assert.equal(totalFlagsAll(scenarios), 23);
  assert.deepEqual(
    scenarios.map((scenario) => totalFlags(scenario)),
    [5, 4, 5, 5, 4],
  );
});

test('distractors are never counted as flags', () => {
  for (const scenario of scenarios) {
    const allIds = scenario.flags.map((flag) => flag.id);
    assert.equal(countCorrectFlags(scenario, allIds), totalFlags(scenario));
    const distractorIds = scenario.flags
      .filter((flag) => !flag.isFlag)
      .map((flag) => flag.id);
    assert.equal(distractorIds.length, 1);
    assert.equal(countCorrectFlags(scenario, distractorIds), 0);
  }
});

test('selecting nothing scores zero and every safe action is in range', () => {
  for (const scenario of scenarios) {
    assert.equal(countCorrectFlags(scenario, []), 0);
    assert.equal(scenario.actions.length, 4);
    assert.equal(
      scenario.correctAction >= 0 && scenario.correctAction < scenario.actions.length,
      true,
    );
  }
});

test('scenario 5 teaches the trusted-channel check', () => {
  const breach = scenarios.find((scenario) => scenario.id === 'breach-followup');
  assert.equal(breach?.title, 'The breach follow-up');
  assert.equal(totalFlags(breach), 4);
  assert.equal(breach?.detail.includes('https://short.example/x7q'), true);
  assert.equal(breach?.explanation.includes('The safest check is to verify through a channel you already trust.'), true);
  assert.equal(
    breach?.actions[breach.correctAction].includes('trusted channel'),
    true,
  );
  assert.equal(
    breach?.explanation.includes('more dangerous, not more trustworthy'),
    true,
  );
});
