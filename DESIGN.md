# ModGuardAI Design System

Status: Proposed. This document establishes the shared visual and interaction direction for future ModGuardAI work. It does not authorize a redesign, route change, production deployment, analytics change, or modification of ScamCheck's separate Vercel application.

## 1. Design intent

ModGuardAI is one recognizable digital trust and intelligence brand with distinct product experiences.

Brand promise: ModGuardAI helps people understand digital threats, verify information and make safer decisions in an AI-driven world.

Product philosophy: DISCOVER → UNDERSTAND → DECIDE → IMPLEMENT → VERIFY → MEASURE → IMPROVE.

The interface should communicate clarity, credibility, calm competence, and useful action. It must not use fear, false urgency, fabricated proof, or exaggerated security claims to create engagement.

## 2. Shared brand foundation

### Core palette

Use semantic tokens. Do not scatter raw color values through components.

| Token | Value | Role |
| --- | --- | --- |
| Pearl | `#F6F6F3` | Primary light canvas |
| Ink | `#0F172A` | Primary text and dark surfaces |
| Deep blue | `#1E3A8A` | Primary brand action |
| Interactive blue | `#1F5BFF` | Focus, links, active interaction |
| Muted gold | `#C5A059` | Restrained premium accent |
| Soft gold | `#C6B48A` | Secondary accent |
| Warm border | `#E6E6E1` | Dividers and quiet boundaries |
| Warm border strong | `#E4E2DC` | Inputs and defined surfaces |

Use white for elevated surfaces where contrast and hierarchy require it. Gold is an accent, never the primary action color or a substitute for accessible contrast. Do not use color alone to communicate risk or status.

### Typography

- Display: Instrument Serif. Use selectively for brand expression, editorial headlines, and moments that benefit from a human, editorial voice.
- Interface and body: Inter Tight. Use for navigation, controls, body copy, labels, and dense product information.
- Technical: JetBrains Mono. Use for IDs, timestamps, code, technical metadata, and compact data labels.
- Keep line lengths readable. Use sentence case by default. Avoid decorative all-caps tracking in routine interface labels.

### Shape, surfaces, and depth

- Use warm, quiet surfaces with clear boundaries and generous spacing.
- Use restrained frosted or translucent navigation only where it improves context and hierarchy.
- Prefer one clear surface per information group. Avoid nested cards and ornamental glass effects.
- Use consistent radii and spacing tokens. Preserve the existing rounded-panel visual language where it serves the task.
- Shadows should clarify elevation, not simulate luxury through excessive blur.

### Brand assets

Use the official assets in `public/brand/`: `lockup-horizontal-ink.png`, `lockup-horizontal-white.png`, `modguard-mark-192.png`, and `modguard-mark-512.png`. Do not redraw, distort, recolor, or substitute the logo without an approved asset change.

## 3. Experience architecture

All experiences share the brand foundation, typography, accessibility rules, and interaction grammar. Each product lane has its own information architecture and visual emphasis.

### A. ModGuardAI public website

Audience: business leaders, creators, partners, educators, and people evaluating the company.

Purpose: explain the unified mission, establish credibility through verifiable evidence, and route visitors to the right product or action.

Direction:
- Editorial, calm, and confident.
- Lead with the user problem and a clear next step, not a wall of product claims.
- Make the distinction between ScamCheck and Signal immediately understandable.
- Use real product imagery, real source references, and confirmed evidence only.
- Keep navigation compact and prioritize the two product moments: immediate checking and ongoing intelligence.

### B. ScamCheck

Audience: people evaluating a suspicious message, link, or screenshot.

Purpose: help a person understand a specific suspicious item and choose a sensible next action.

Direction:
- Immediate, focused, reassuring, and plain-spoken.
- Prioritize the input task, result, explanation, and next action.
- Separate the verdict from supporting signals and uncertainty.
- Explain what was checked, what was not checked, and relevant limitations.
- Use clear text labels with any color or icon. Never rely on red/green alone.
- Avoid celebratory gamification around threats or language that implies guaranteed protection.

Governance:
- ScamCheck production is a separate Vercel application at `scamcheck.modguardai.org`. This document does not authorize changes to that application.
- The isolated ScamCheck Engine v1 prototype is not production detection. Never present prototype results as production accuracy or performance.
- Do not add unsupported accuracy, coverage, feed, privacy, retention, or protection claims to the interface.

### C. ModGuardAI Signal

Audience: founders, operators, security-aware professionals, educators, and decision-makers who need ongoing intelligence.

Purpose: turn emerging technology, cybersecurity research, and AI opportunities into trusted, practical action.

Direction:
- Editorial and research-led, with the precision of a professional intelligence workspace.
- Organize around what changed, why it matters, who is affected, and what action is appropriate.
- Make source, publication date, last-reviewed date, confidence, and uncertainty easy to inspect.
- Distinguish facts, analysis, recommendations, and unverified reports.
- Use filters and structured metadata to support scanning without turning every item into a dashboard tile.
- Signal remains independent of ScamCheck detection systems, feeds, verdicts, and backend.
- D7 licensing rule (Signal): no source enters commercial Signal use without verified commercial-use, redistribution, attribution and API terms. Unclear terms mean exclusion. This includes no OpenPhish, no Phishing Army, no Google Safe Browsing for commercial use, and no URLhaus community API in Signal; every new source's terms must be checked before adding.

### D. Enterprise experience

Audience: executives, security, risk, compliance, and operations teams.

Purpose: support oversight, prioritization, and accountable decisions.

Direction:
- Dense enough for professional work, never dense for its own sake.
- Use strong hierarchy, tables, filters, timelines, and evidence panels where they fit the task.
- Make ownership, status, source, time, and next action explicit.
- Separate summary metrics from underlying evidence. Every metric needs a definition, time window, and source.
- Do not imply real-time monitoring, integrations, or enterprise controls unless implemented and verified.

### E. Creator experience

Audience: creators, publishers, community managers, and brand teams.

Purpose: make digital trust concepts understandable and actionable in publishing workflows.

Direction:
- Accessible, visual, and practical.
- Use concise explanations, examples, and shareable outputs where they serve the user.
- Preserve the same evidence and uncertainty standards as enterprise experiences.
- Avoid shame, fear-based messaging, or claims that a badge guarantees authenticity.

### F. Mobile experience (cross-product)

Mobile is a first-class experience, not a compressed desktop layout.

- Design around one primary task per screen, clear reading order, and thumb-reachable actions.
- Keep critical status, verdict, source, and next-step information visible without relying on hover.
- Use progressive disclosure for secondary evidence and advanced controls, while keeping the essential explanation available.
- Prefer single-column flows for forms, review steps, and decision tasks. Use horizontal scrolling only for genuinely tabular data with a clear affordance.
- Preserve content order and task completion when navigation collapses. Do not hide essential product actions in hover-only menus.
- Respect safe areas, dynamic text sizing, orientation changes, and platform conventions.
- Test real touch targets, keyboard access where applicable, text zoom, and narrow viewport reflow.
- Do not add mobile-only feature claims or alter product behavior by viewport size.

## 4. Interaction system

### Actions

- One visually dominant primary action per view or task.
- Secondary actions should remain visibly secondary.
- Buttons, links, and fields need clear hover, focus-visible, disabled, loading, success, and error states.
- Do not use a control that looks interactive unless it performs the stated action.
- Confirm consequential actions and make recovery paths clear.

### Information and status

- Pair status colors with text labels and, where useful, icons.
- Show dates and source context for time-sensitive information.
- Explain unknown, unavailable, and not-checked states rather than silently implying success.
- Empty states should explain what is absent and the next useful step.
- Error messages should state what happened, what remains safe, and how to recover.

### Motion

- Motion should clarify cause and effect, state change, or hierarchy.
- Prefer short, restrained transitions. Never animate essential information into view in a way that delays access.
- Respect `prefers-reduced-motion`. All essential content and functionality must remain available without animation.
- Avoid continuous decorative motion and motion that makes risk states feel playful.

## 5. Accessibility and responsive behavior

- Target WCAG 2.2 AA for new and materially revised interfaces.
- Maintain sufficient text and non-text contrast. Test actual rendered combinations.
- Provide visible keyboard focus, logical tab order, semantic headings, labels, and accessible names.
- Support keyboard operation for all interactive controls.
- Do not communicate meaning through color, shape, position, or sound alone.
- Reflow content for narrow screens without horizontal page scrolling.
- Test at minimum narrow mobile, large mobile, tablet, laptop, and wide desktop widths.
- Tables and data views need deliberate small-screen behavior, such as responsive columns or a clearly labelled horizontal scroll region.

## 6. Content and trust rules

- Never invent customer counts, testimonials, partner logos, accuracy rates, detection coverage, uptime, savings, or case-study outcomes.
- Do not turn a prototype, test fixture, synthetic example, or internal experiment into a public product claim.
- Distinguish verified facts from estimates, analysis, hypotheses, and unknowns.
- Explain the limits of a result. Avoid absolute language such as “guaranteed safe” or “100% protected.”
- Do not create false scarcity, artificial urgency, or fear-based conversion patterns.
- Collect only information needed for the stated task. Explain data handling accurately and only when verified.
- A trust badge indicates only the specific checks and evidence behind it. It is not a universal authenticity guarantee.

## 7. Design tokens and implementation

The current repository already uses Instrument Serif, Inter Tight, and JetBrains Mono, and includes a Tailwind theme and shared CSS. Extend those foundations rather than introducing a second typography or color system.

Implementation rules:
- Define semantic CSS variables for color, typography, spacing, radii, borders, shadows, and motion.
- Reference tokens from components. Avoid one-off hard-coded values unless documented as a deliberate exception.
- Keep component APIs and accessible states consistent across product lanes.
- Prefer existing dependencies and patterns. Do not add a design framework or runtime dependency solely to satisfy this document.
- Keep product-specific styles scoped. Shared tokens do not require identical layouts.
- Preserve existing routes, data flows, forms, analytics behavior, and product functionality during visual work unless a separate change explicitly authorizes otherwise.

## 8. Reference audit and extraction rules

The following references were reviewed as design analyses, not adopted as templates. Their design systems describe their own brands. ModGuardAI borrows transferable principles only.

### Apple: hierarchy, whitespace, and product focus

Observed reference patterns:
- Content is ordered by importance, with deliberate alignment and grouping.
- Negative space, separators, and containers clarify relationships.
- Progressive disclosure reduces the initial choice burden.
- Product imagery carries the story while interface chrome stays restrained.

ModGuardAI application:
- Marketing: use a clear editorial hierarchy and generous spacing around the primary proposition.
- ScamCheck: make the suspicious item, verdict, explanation, and next action the visual sequence.
- Mobile: keep the primary task prominent and reveal secondary detail progressively.

Do not copy Apple's Action Blue, SF Pro typography, product photography, or proprietary visual identity. Keep ModGuardAI's existing palette and fonts.

### Linear: precision, navigation, and information density

Observed reference patterns:
- Compact, predictable navigation supports frequent movement between work areas.
- Strong typographic hierarchy and restrained surfaces make dense product information scannable.
- A limited accent color signals focus and active states.
- Product UI and real workflow context carry more weight than decorative effects.

ModGuardAI application:
- Signal: use consistent navigation, filters, source metadata, and scannable research rows.
- Enterprise: support dense tables and operational views with clear grouping, alignment, and status.
- Shared shell: maintain consistent navigation behavior while allowing product-specific information architecture.

Do not copy Linear's near-black canvas, lavender accent, custom typefaces, or signature component styling.

### Stripe: data presentation and trust communication

Observed reference patterns:
- Technical and financial concepts are explained through structured hierarchy and examples.
- Numerical information benefits from consistent alignment and tabular figures.
- Complex systems are made legible through diagrams, product examples, and carefully staged detail.
- Visual polish supports clarity rather than replacing evidence.

ModGuardAI application:
- Enterprise: define every metric, its time window, data source, and limitations.
- ScamCheck: present signals and evidence separately from the overall verdict.
- Signal: make source, date, confidence, and practical implications easy to compare.

Do not copy Stripe's purple gradients, proprietary Sohne font, color palette, or distinctive visual motifs. Use ModGuardAI tokens and verified product evidence.

### Intercom: guided next steps and conversational clarity

Observed reference patterns:
- Product-led explanations use approachable language and concrete examples.
- A clear next action helps people move from understanding to completion.
- Screenshots and interface examples explain functionality better than abstract claims.
- Surface hierarchy and restrained accent use keep attention on the task.

ModGuardAI application:
- ScamCheck: explain what the result means and give a safe, concrete next step.
- Creator experience: use short explanations, examples, and optional guidance without shame or fear.
- Marketing: make the path from product explanation to the relevant action obvious.

Do not copy Intercom's Fin Orange, Saans typeface, proprietary assets, or distinctive brand expression.

### Reference collection quality and licensing

The canonical collection is [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md), not an unnamed fork. Its README lists 84 DESIGN.md analyses and the repository is MIT licensed. The MIT licence applies to the repository's licensed contents and does not transfer ownership of referenced companies' trademarks, proprietary fonts, photographs, logos, or other brand assets.

A third-party audit published 24 November 2026 reports 0 lint errors across 84 files, but 0 files with no warnings, 1,655 warnings, 201 WCAG AA contrast findings across 49 files, and 716 orphaned color tokens across 70 files. These figures are from that named audit and tool version, not a ModGuardAI test. Treat the collection as inspiration requiring independent review, not production-ready specifications.

### Hallmark's role

The user's Future-whitehat7/hallmark-design- repository is a fork of Nutlope/hallmark. Its README describes 50 themes, page structures derived from the requested job, a browser-based review workflow, responsive checks at eight widths, and redesign/audit commands intended to preserve existing content and wiring. It is MIT licensed.

Use Hallmark as an optional design review and anti-generic-pattern aid:
- Prefer audit-only review before any redesign.
- Use responsive and visual checks as prompts for human review.
- Preserve existing content, routes, handlers, forms, analytics, and product behavior.
- Treat automated lint as heuristic feedback. It does not establish WCAG conformance, usability, security, or functional correctness.
- Do not automatically accept theme selection where it conflicts with ModGuardAI's locked tokens or product needs.
- Do not install the skill, run a redesign, add dependencies, or modify any product as part of this documentation proposal. Tool adoption and implementation require separate authorization.

### Authority order

1. ModGuardAI product requirements, evidence register, and explicit founder decisions.
2. This ModGuardAI DESIGN.md for shared brand and experience rules.
3. Accessibility standards and platform conventions.
4. Selected principles from the named design references.
5. Hallmark suggestions and automated lint findings.

A reference or tool recommendation never overrides a verified product constraint, accessibility requirement, or founder decision.


## 9. Review checklist

Before approving a new page or substantial redesign, confirm:

1. Does the experience clearly belong to ModGuardAI?
2. Is the target audience and primary task obvious?
3. Does the layout fit the product lane rather than reuse a generic template?
4. Are all claims, metrics, sources, and images supported?
5. Are uncertainty and product limitations visible where relevant?
6. Are keyboard focus, contrast, labels, reduced motion, and responsive states checked?
7. Do all visible controls work as described?
8. Are existing routes, forms, analytics, and data flows preserved?
9. Has the design been reviewed at narrow and wide viewport sizes?
10. Are any exceptions to this system documented with a reason?

## 10. Scope and change control

This document is a design standard, not implementation authorization. It does not approve:
- A redesign or deployment of the live website.
- Changes to ScamCheck production or its Vercel backend.
- Signal routes, navigation, feeds, or production deployment.
- Analytics changes, new tracking, or data collection.
- New dependencies, paid services, external APIs, or integrations.

Future design changes should update this document through a reviewed pull request. The founder retains merge authority. Production deployment requires its own explicit authorization.
