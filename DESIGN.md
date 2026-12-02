# ModGuardAI Design System

Status: Proposed. This document establishes the shared visual and interaction direction for future ModGuardAI work. It does not authorize a redesign, route change, production deployment, analytics change, or modification of ScamCheck's separate Vercel application.

## 1. Design intent

ModGuardAI is one recognizable digital trust and intelligence brand with distinct product experiences.

Brand promise: Understand what to trust. Know what is changing. Make better digital decisions.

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

## 8. Using design references and Hallmark

The repositories `awesome-design-md` and `hallmark-design-` are reference resources, not competing authorities.

- Use `awesome-design-md` to study individual design systems and borrow applicable principles, not another company's identity, copy, or distinctive visual signature.
- Use Hallmark selectively for layout exploration, responsive review, accessibility reminders, and checks against generic AI-generated patterns.
- This ModGuardAI `DESIGN.md` is the authority for brand tokens, product distinctions, content integrity, and approved exceptions.
- Hallmark's default preferences are not mandatory where they conflict with this document or a documented product need. For example, an eyebrow label, a gradient, or a specific layout pattern is acceptable only when it serves a clear purpose and passes accessibility and brand review.
- Hallmark's automated lint is a heuristic. A clean result does not prove usability, accessibility conformance, correctness, or production readiness. Human review and real-device checks remain necessary.
- Do not install or run a design skill in production as part of this specification. Tool installation and workflow adoption require separate review.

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
