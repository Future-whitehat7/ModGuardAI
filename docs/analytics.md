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
| `pilot_cta_click` | Interest in the research pilot | Not yet — no pilot CTA exists on the site. Add `data-mg-event="pilot_cta_click"` to the CTA when it is built. |
| `pilot_application_start` | Recruitment intent | Not yet — no application form exists. Add the attribute to the form's first step when built. |
| `pilot_application_submit` | Completed application | Not yet — add the attribute to the application submit button when built. |
| `contact_click` | Interest in contacting ModGuardAI | Sponsor inquiry submit button (`sponsor-inquiry`) and partnership form submit button (`community-partner`). |

Pageviews, UTM campaign parameters, referrer, entry page, device and
country are recorded by Umami automatically — no code needed for campaign
attribution. Use UTM tags on outreach links
(`utm_source=linkedin&utm_medium=social&utm_campaign=pilot-recruitment`).

## Automatic collection — privacy assessment

Custom events are only half the privacy review. Umami also collects the
following automatically with every pageview, and each was assessed:

- **Page URL.** The full URL, including path and query string. The site
  puts no auth tokens, session IDs or personal data in URLs, and no page
  accepts personal data as a query parameter. Residual risk: if a visitor
  arrives via a link whose query string contains personal data (for
  example a shared link with `?email=`), that value would be recorded.
  We do not create such links; outreach links carry UTM tags only.
- **Referrer.** The previous page's URL. From our channels (LinkedIn,
  email, search) this is a public page. It could in principle reveal a
  private referring page if a visitor came from one; no such referrers
  are expected for this site.
- **UTM parameters.** Campaign tags we add ourselves; non-personal by
  construction.
- **Device (browser, OS, screen) and country (derived from IP, coarse).**
  Aggregate, non-identifying. No raw IP addresses are stored.
- **Session identifier.** Derived from IP, browser info and a rotating
  salt. Privacy-conscious, not fully anonymous (see header).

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
- **One record per click.** Events use project-specific `data-mg-event` /
  `data-mg-placement` attributes, not Umami's native `data-umami-event`.
  The first version used `data-umami-event`, which Umami's script also
  auto-tracks natively — every click was recorded twice, once without
  placement and once with. The rename (PR #26 correction, 2 Dec 2026)
  makes our listener the only recorder. A regression test in
  `scripts/analytics.test.mjs` proves a `data-umami-event` element fires
  nothing and a `data-mg-event` click fires exactly once.

## Verification (after the PR preview deploys)

1. Open the Netlify deploy preview for the PR.
2. In the Umami dashboard, confirm a pageview appears for the preview
   within a minute. Confirm no console errors.
3. Click "Send inquiry" on the sponsor page preview only as far as the
   click — do not submit a real inquiry. Confirm `contact_click` appears
   in Umami with `placement: sponsor-inquiry`, and that it appears
   **exactly once** (the duplicate-recording fix: one click, one event).
4. In the browser network tab, confirm the Umami request carries only the
   event name and placement — no personal data.
5. Pilot events will report zero until the recruitment CTA and application
   form exist. That is correct, not a fault.
