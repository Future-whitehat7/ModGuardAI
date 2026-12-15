// Privacy-first event tracking for ModGuardAI, via Umami Cloud (free Hobby tier).
//
// Rules, agreed with the founder (2 Dec 2026):
// - Only the five events below are ever sent. Anything else is dropped.
// - No personal data travels with an event: the only payload field allowed is
//   `placement`, a short fixed label naming where on the site the action
//   happened. Names, emails, message text, URLs and free-text values never do.
// - If Umami is blocked (ad-blocker) or has not loaded, tracking silently
//   does nothing. The site never breaks because analytics is missing.
// - Campaign attribution needs no code: Umami records UTM parameters,
//   referrer and entry page from the URL automatically.
// - Events are wired by `data-mg-event` attributes, so adding a pilot CTA
//   later only means adding the attribute — no tracking code changes.
//   The attributes are deliberately NOT named `data-umami-event`: Umami's
//   script natively auto-tracks clicks on `data-umami-event` elements, so
//   using that name alongside our own listener recorded every click twice
//   (once without placement, once with). Project-specific `data-mg-*`
//   attributes are invisible to Umami's native tracker, so each click is
//   recorded exactly once, by our listener, with placement.
// - Pilot events are defined here but no element on the site carries them
//   yet (there is no pilot CTA or application form in production). They will
//   correctly report zero until the recruitment CTA exists.

export const TRACKED_EVENTS = [
  'pilot_cta_click',
  'pilot_application_start',
  'pilot_application_submit',
  'contact_click',
  'verify_waitlist_click',
] as const;

export type TrackedEvent = (typeof TRACKED_EVENTS)[number];

const TRACKED = new Set<string>(TRACKED_EVENTS);

/** Double-click guard window: repeat fires of the same event within 2s are dropped. */
const DEDUPE_WINDOW_MS = 2000;

declare global {
  interface Window {
    umami?: {
      track: (event: string, data?: Record<string, string>) => void;
    };
    __modguardAnalyticsInstalled?: boolean;
  }
}

export function isTrackedEvent(value: string | null | undefined): value is TrackedEvent {
  return typeof value === 'string' && TRACKED.has(value);
}

/**
 * Only a short kebab-case label may travel with an event. Anything else —
 * free text, an email, a name — is dropped rather than sent.
 */
export function cleanPlacement(value: string | null | undefined): string | undefined {
  if (typeof value !== 'string') return undefined;
  const cleaned = value.trim();
  if (cleaned.length === 0 || cleaned.length > 40) return undefined;
  return /^[a-z0-9][a-z0-9-]*$/.test(cleaned) ? cleaned : undefined;
}

/** Sends one allowlisted event. Returns false when nothing was sent. */
export function trackEvent(name: string, placement?: string | null): boolean {
  if (!isTrackedEvent(name)) return false;
  if (typeof window === 'undefined') return false;
  const track = window.umami?.track;
  if (typeof track !== 'function') return false;
  const data = cleanPlacement(placement);
  track.call(window.umami, name, data ? { placement: data } : undefined);
  return true;
}

const recentFires = new Map<string, number>();

/** True the first time a key fires, false for repeats inside the dedupe window. */
export function shouldFire(key: string, now = Date.now()): boolean {
  const last = recentFires.get(key);
  if (last !== undefined && now - last < DEDUPE_WINDOW_MS) return false;
  recentFires.set(key, now);
  return true;
}

/**
 * Installs one delegated click listener for the whole page. Safe to call
 * more than once (React StrictMode double-effects included): the second call
 * is a no-op. Elements opt in with `data-mg-event="<event>"` and an
 * optional `data-mg-placement="<label>"`. The `data-mg-*` names are
 * deliberate: Umami natively auto-tracks `data-umami-event` elements, which
 * would record each click a second time without placement.
 */
export function initAnalytics(): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (window.__modguardAnalyticsInstalled) return;
  window.__modguardAnalyticsInstalled = true;
  document.addEventListener('click', (event) => {
    const target = (event.target as HTMLElement | null)?.closest?.('[data-mg-event]');
    if (!target) return;
    const name = target.getAttribute('data-mg-event');
    if (!isTrackedEvent(name)) return;
    const placement = target.getAttribute('data-mg-placement') ?? '';
    const key = `${name}:${placement}:${target.tagName}`;
    if (!shouldFire(key)) return;
    trackEvent(name, placement || undefined);
  });
}
