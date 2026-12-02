# Analytics — Umami Cloud (free Hobby tier)

Installed 2 Dec 2026 (PR: Umami analytics, founder review required before merge).
Website ID `47c13dec-a49e-4450-96a6-803a739d1263`, script hosted at
`https://cloud.umami.is/script.js`. One website, 100,000 events/month,
6 months retention, $0. No cookies, no raw IP addresses stored. Umami's
default anonymous session identifier is derived from IP, browser info and a
rotating salt — privacy-conscious, not fully anonymous.

## What is tracked

| Event | Meaning | Wired to |
| --- | --- | --- |
| `pilot_cta_click` | Interest in the research pilot | Not yet — no pilot CTA exists on the site. Add `data-umami-event="pilot_cta_click"` to the CTA when it is built. |
| `pilot_application_start` | Recruitment intent | Not yet — no application form exists. Add the attribute to the form's first step when built. |
| `pilot_application_submit` | Completed application | Not yet — add the attribute to the application submit button when built. |
| `contact_click` | Interest in contacting ModGuardAI | Sponsor inquiry submit button (`sponsor-inquiry`) and partnership form submit button (`community-partner`). |

Pageviews, UTM campaign parameters, referrer, entry page, device and
country are recorded by Umami automatically — no code needed for campaign
attribution. Use UTM tags on outreach links
(`utm_source=linkedin&utm_medium=social&utm_campaign=pilot-recruitment`).

## Privacy rules (enforced in `src/lib/analytics.ts`)

- Only the four events above are ever sent; anything else is dropped.
- The only payload field is `placement`, a short fixed label (e.g.
  `sponsor-inquiry`). Names, emails, message text, URLs and free text are
  never sent — `cleanPlacement` rejects them.
- Participant names and contact details live in the separate recruitment
  register, never in analytics.
- If Umami is blocked or has not loaded, tracking silently does nothing;
  the site never breaks because analytics is missing.
- Repeat fires of the same event from the same element within 2 seconds
  (double-clicks) are dropped.

## Verification (after the PR preview deploys)

1. Open the Netlify deploy preview for the PR.
2. In the Umami dashboard, confirm a pageview appears for the preview
   within a minute. Confirm no console errors.
3. Click "Send inquiry" on the sponsor page preview only as far as the
   click — do not submit a real inquiry. Confirm `contact_click` appears
   in Umami with `placement: sponsor-inquiry`.
4. In the browser network tab, confirm the Umami request carries only the
   event name and placement — no personal data.
5. Pilot events will report zero until the recruitment CTA and application
   form exist. That is correct, not a fault.
