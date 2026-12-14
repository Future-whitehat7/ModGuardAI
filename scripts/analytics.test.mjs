import assert from 'node:assert/strict';
import test from 'node:test';
import {
  TRACKED_EVENTS,
  cleanPlacement,
  initAnalytics,
  isTrackedEvent,
  shouldFire,
  trackEvent,
} from '../src/lib/analytics.ts';

test('only the five approved events are tracked', () => {
  assert.deepEqual([...TRACKED_EVENTS], [
    'pilot_cta_click',
    'pilot_application_start',
    'pilot_application_submit',
    'contact_click',
    'verify_waitlist_click',
  ]);
  assert.equal(isTrackedEvent('contact_click'), true);
  assert.equal(isTrackedEvent('pilot_application_submit'), true);
  assert.equal(isTrackedEvent('verify_waitlist_click'), true);
  assert.equal(isTrackedEvent('pageview'), false);
  assert.equal(isTrackedEvent('signup'), false);
  assert.equal(isTrackedEvent(''), false);
  assert.equal(isTrackedEvent(null), false);
  assert.equal(isTrackedEvent(undefined), false);
});

test('placement only accepts a short kebab-case label, never free text', () => {
  assert.equal(cleanPlacement('sponsor-inquiry'), 'sponsor-inquiry');
  assert.equal(cleanPlacement('community-partner'), 'community-partner');
  assert.equal(cleanPlacement('John Doe'), undefined);
  assert.equal(cleanPlacement('samuel@modguardai.org'), undefined);
  assert.equal(cleanPlacement(''), undefined);
  assert.equal(cleanPlacement(null), undefined);
  assert.equal(cleanPlacement(undefined), undefined);
  assert.equal(cleanPlacement('a'.repeat(41)), undefined);
});

test('trackEvent does nothing when Umami has not loaded', () => {
  const before = globalThis.window;
  // @ts-expect-error test setup: no window in Node.
  delete globalThis.window;
  assert.equal(trackEvent('contact_click', 'sponsor-inquiry'), false);
  assert.equal(trackEvent('not-an-event'), false);
  if (before !== undefined) globalThis.window = before;
});

test('trackEvent sends only the event name and placement when Umami is present', () => {
  const seen = [];
  globalThis.window = {
    umami: { track: (event, data) => seen.push([event, data]) },
  };
  try {
    assert.equal(trackEvent('contact_click', 'sponsor-inquiry'), true);
    assert.deepEqual(seen, [['contact_click', { placement: 'sponsor-inquiry' }]]);
    assert.equal(trackEvent('contact_click'), true);
    assert.deepEqual(seen[1], ['contact_click', undefined]);
    // Unapproved event names never reach Umami.
    assert.equal(trackEvent('pageview'), false);
    assert.equal(seen.length, 2);
  } finally {
    // @ts-expect-error test teardown: restore Node's no-window state.
    delete globalThis.window;
  }
});

test('verify_waitlist_click sends with its placement, placement only', () => {
  const seen = [];
  globalThis.window = {
    umami: { track: (event, data) => seen.push([event, data]) },
  };
  try {
    // The three "Join the waitlist" links on the home page use these placements.
    assert.equal(cleanPlacement('home-verify-door'), 'home-verify-door');
    assert.equal(cleanPlacement('home-verify-section'), 'home-verify-section');
    assert.equal(cleanPlacement('home-pricing'), 'home-pricing');
    assert.equal(trackEvent('verify_waitlist_click', 'home-verify-door'), true);
    assert.deepEqual(seen, [['verify_waitlist_click', { placement: 'home-verify-door' }]]);
    assert.equal(trackEvent('verify_waitlist_click', 'home-pricing'), true);
    assert.deepEqual(seen[1], ['verify_waitlist_click', { placement: 'home-pricing' }]);
  } finally {
    // @ts-expect-error test teardown: restore Node's no-window state.
    delete globalThis.window;
  }
});

test('shouldFire drops repeat fires inside the dedupe window', () => {
  assert.equal(shouldFire('contact_click:sponsor-inquiry:BUTTON', 1_000), true);
  assert.equal(shouldFire('contact_click:sponsor-inquiry:BUTTON', 1_500), false);
  assert.equal(shouldFire('contact_click:sponsor-inquiry:BUTTON', 3_000), true);
  assert.equal(shouldFire('contact_click:community-partner:BUTTON', 3_100), true);
});

test('initAnalytics fires exactly once from data-mg-event and ignores data-umami-event', () => {
  // Regression test for PR #26: the first version used data-umami-event
  // attributes, which Umami's script ALSO auto-tracks natively, so one
  // click was recorded twice (once without placement, once with).
  const calls = [];
  const handlers = {};
  const mgButton = {
    tagName: 'BUTTON',
    getAttribute: (name) =>
      ({ 'data-mg-event': 'contact_click', 'data-mg-placement': 'sponsor-inquiry' })[name] ?? null,
    closest: (selector) => (selector === '[data-mg-event]' ? mgButton : null),
  };
  const umamiButton = {
    tagName: 'BUTTON',
    getAttribute: (name) =>
      ({ 'data-umami-event': 'contact_click', 'data-umami-placement': 'sponsor-inquiry' })[name] ?? null,
    closest: () => null,
  };
  globalThis.window = {
    umami: { track: (event, data) => calls.push([event, data]) },
  };
  globalThis.document = {
    addEventListener: (type, fn) => {
      handlers[type] = fn;
    },
  };
  try {
    initAnalytics();
    assert.equal(typeof handlers.click, 'function');
    handlers.click({ target: mgButton });
    handlers.click({ target: mgButton });
    handlers.click({ target: umamiButton });
    assert.deepEqual(calls, [['contact_click', { placement: 'sponsor-inquiry' }]]);
    // A second initAnalytics() call (e.g. React StrictMode) installs nothing extra.
    initAnalytics();
    handlers.click({ target: mgButton });
    assert.equal(calls.length, 1);
  } finally {
    // @ts-expect-error test teardown: restore Node's no-window state.
    delete globalThis.window;
    // @ts-expect-error test teardown: restore Node's no-document state.
    delete globalThis.document;
  }
});
