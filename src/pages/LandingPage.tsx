import { Link } from 'react-router-dom';
import { useDailyFeed } from '../components/daily/useDailyFeed';

const fbi = 'https://www.fbi.gov/news/press-releases/cryptocurrency-and-ai-scams-bilk-americans-of-billions';
const ftc = 'https://www.ftc.gov/news-events/news/press-releases/2026/10/ftc-issues-annual-report-congress-agencys-actions-protect-older-adults';

const VERIFY_WAITLIST = 'mailto:samuel.Fagbamigbe@modguardai.org?subject=Verify%20waitlist';

const stats = [
  { value: 'Nearly $21B', label: '2025 IC3 reported losses', href: fbi, source: 'FBI, 6 April 2026' },
  { value: 'About $3B', label: '2025 fraud losses reported by adults 60 and over', href: ftc, source: 'FTC, 19 October 2026' },
  { value: '22,364', label: '2025 AI-related IC3 complaints', href: fbi, source: 'FBI, 6 April 2026' },
];

/** Verbatim sample from the ScamCheck tool. Shown as a static example, never a live result. */
const BANK_SMS_SAMPLE =
  'CHASE ALERT: Your account has been temporarily locked due to unusual activity. Verify your identity within 24 hours to avoid permanent suspension: http://chase-secure-verify.top/login';

const sampleFlags = [
  { label: 'Urgent account action', quote: 'Verify your identity within 24 hours' },
  { label: 'Credential request', quote: 'Verify your identity' },
  { label: 'Lookalike link', quote: 'chase-secure-verify.top' },
];

const verifySteps = [
  {
    title: 'A change arrives',
    copy: 'Flagged before anyone acts.',
  },
  {
    title: 'Verify out-of-band',
    copy: 'Payment held. Confirm through a channel already on file — call the number you already trust, never the one in the email — and record who confirmed.',
  },
  {
    title: 'Release',
    copy: 'Payment moves only then, with a permanent record. No verification, no payment. The rule has no exceptions.',
  },
];

export const LandingPage = () => {
  const { feed, ready } = useDailyFeed();
  const headlines = (feed?.news ?? []).slice(0, 4);
  const kev = feed?.stats.find((stat) => /known exploited/i.test(stat.label)) ?? null;
  return (
    <div className="home">
      <section className="hero mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="hero-layout">
          <div className="hero-copy">
            <img className="hero-mark" src="/brand/modguard-mark-512.png" alt="" />
            <p className="eyebrow">AI safety studio</p>
            <h1 className="display hero-display text-ice">
              A scam can wear your name.
            </h1>
            <div className="hero-rule" aria-hidden="true" />
            <p className="hero-lede">
              Check the message before you pay. Check the account before it asks as you.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link className="btn-accent" to="/scamcheck">Check a message — free, no account</Link>
              <Link className="btn-ghost" to="/impersonation-check">Impersonation Check, $199</Link>
            </div>
          </div>
          <div className="hero-emblem" aria-hidden="true">
            <img src="/brand/modguard-mark-512.png" alt="" />
          </div>
        </div>
      </section>

      <section className="page-section" aria-labelledby="products-title">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <p className="eyebrow">What does it do?</p>
          <h2 id="products-title" className="display section-display mt-4 text-ice">Three doors, each with a job</h2>
          <div className="section-rule" aria-hidden="true" />
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <article className="glass plate">
              <p className="eyebrow">The product</p>
              <h3 className="display mt-3 text-3xl text-ice">Verify</h3>
              <p className="mt-3 leading-relaxed text-frost">Supplier bank-detail changes are verified through a trusted channel before any payment moves. For businesses of 1–50 people.</p>
              <p className="tier-price">$99 / month</p>
              <a className="offer-link" href="#verify">See how Verify works</a>
              <a className="offer-link" href={VERIFY_WAITLIST}>Join the waitlist</a>
            </article>
            <article className="glass plate">
              <p className="eyebrow">The front door</p>
              <h3 className="display mt-3 text-3xl text-ice">ScamCheck</h3>
              <p className="mt-3 leading-relaxed text-frost">A message, link or request checked in seconds, with an honest, evidence-based answer. No account, no noise.</p>
              <p className="tier-price">Free</p>
              <Link className="offer-link" to="/scamcheck">Check a message — free, no account</Link>
            </article>
            <article className="glass plate">
              <p className="eyebrow">The intelligence</p>
              <h3 className="display mt-3 text-3xl text-ice">Signal</h3>
              <p className="mt-3 leading-relaxed text-frost">Public cybersecurity and AI reporting. Every item links to its source.</p>
              <p className="tier-price">Free to read</p>
              <Link className="offer-link" to="/daily">Open ModGuard Daily</Link>
            </article>
          </div>
        </div>
      </section>

      <section className="page-section" id="verify" aria-labelledby="verify-title">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <p className="eyebrow">How it works</p>
          <h2 id="verify-title" className="display section-display mt-4 text-ice">You can&rsquo;t pay until you verify.</h2>
          <div className="section-rule" aria-hidden="true" />
          <ol className="verify-steps">
            {verifySteps.map((step, index) => (
              <li key={step.title}>
                <span className="verify-step-num" aria-hidden="true">{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
              </li>
            ))}
          </ol>
          <p className="tier-price mt-8">$99 / month</p>
          <a className="offer-link" href="#pricing">See what it costs</a>
          <a className="offer-link" href={VERIFY_WAITLIST}>Join the waitlist</a>
        </div>
      </section>

      <section className="page-section" aria-labelledby="scamcheck-title">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <p className="eyebrow">ScamCheck</p>
          <h2 id="scamcheck-title" className="display section-display mt-4 text-ice">A message checked in seconds.</h2>
          <div className="section-rule" aria-hidden="true" />
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-frost">
            Paste a message, link, call, screenshot, or a card statement. The verdict shows here.
          </p>
          <div className="sample-card mt-8">
            <p className="sample-note">Sample result — example only, not a live check</p>
            <p className="sample-message">{BANK_SMS_SAMPLE}</p>
            <div className="sample-verdict">
              <p className="sample-verdict-name">Suspicious</p>
              <ul className="sample-flags">
                {sampleFlags.map((flag) => (
                  <li key={flag.label}>
                    <strong>{flag.label}</strong> — &lsquo;{flag.quote}&rsquo;
                  </li>
                ))}
              </ul>
              <p className="sample-next">Do not reply, pay, or open the link. Review the check on ScamCheck before you act.</p>
            </div>
          </div>
          <div className="mt-8">
            <Link className="btn-accent" to="/scamcheck">Check a message — free, no account</Link>
          </div>
        </div>
      </section>

      <section className="page-section" aria-labelledby="trust-title">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <p className="eyebrow">Why trust it?</p>
          <h2 id="trust-title" className="display section-display mt-4 text-ice">The scale of the problem</h2>
          <div className="section-rule" aria-hidden="true" />
          <ul className="stat-row">
            {stats.map((stat) => (
              <li key={stat.value}>
                <a href={stat.href}>
                  <span className="stat-value">{stat.value}</span>
                  <span className="stat-label">{stat.label}</span>
                  <span className="stat-source">{stat.source}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-8 max-w-3xl text-lg leading-relaxed text-frost">
            The FBI&rsquo;s 6 April 2026 release of the 2025 IC3 report records{' '}
            <a href={fbi}>nearly $21 billion in reported losses</a>
            {' '}and{' '}
            <a href={fbi}>22,364 artificial-intelligence complaints</a>
            . The FTC&rsquo;s 19 October 2026 report to Congress says adults 60 and over reported{' '}
            <a href={ftc}>about $3 billion in fraud losses for 2025</a>
            .
          </p>
        </div>
      </section>

      <section className="page-section" id="pricing" aria-labelledby="pricing-title">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <p className="eyebrow">What does it cost?</p>
          <h2 id="pricing-title" className="display section-display mt-4 text-ice">What it costs</h2>
          <div className="section-rule" aria-hidden="true" />
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <article className="glass plate">
              <h3 className="display text-3xl text-ice">Verify</h3>
              <p className="tier-price">$99 / month</p>
              <a className="offer-link" href="#verify">See how Verify works</a>
              <a className="offer-link" href={VERIFY_WAITLIST}>Join the waitlist</a>
            </article>
            <article className="glass plate">
              <h3 className="display text-3xl text-ice">ScamCheck</h3>
              <p className="tier-price">Free</p>
              <p className="mt-3 leading-relaxed text-frost">A message, link or request checked in seconds, with an honest, evidence-based answer. No account, no noise.</p>
              <Link className="offer-link" to="/scamcheck">Check a message — free, no account</Link>
            </article>
            <article className="glass plate">
              <h3 className="display text-3xl text-ice">Impersonation Check</h3>
              <p className="tier-price">$199 one-time</p>
              <p className="mt-3 leading-relaxed text-frost">We read the accounts and ads you submit. We do not search every platform, and we do not remove accounts.</p>
              <Link className="offer-link" to="/impersonation-check">Start the $199 check</Link>
            </article>
          </div>
        </div>
      </section>

      <section className="page-section" aria-labelledby="latest-title">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <p className="eyebrow">Latest</p>
          <h2 id="latest-title" className="display section-display mt-4 text-ice">The day&rsquo;s cybersecurity and AI reporting</h2>
          <div className="section-rule" aria-hidden="true" />
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-frost">
            Public headlines only. Each card names its source and opens the original.
          </p>
          {!ready ? <p className="daily-note">Loading the public feed.</p> : null}
          {ready && kev ? (
            <p className="latest-kev">
              <a href={kev.url}>
                <span>{kev.value.toLocaleString('en-US')}</span> Known exploited vulnerabilities
                <small>{kev.source}</small>
              </a>
            </p>
          ) : null}
          {ready && headlines.length > 0 ? (
            <ul className="daily-list">
              {headlines.map((item) => (
                <li key={item.url}>
                  <a href={item.url}>
                    {item.title}
                    <span>{item.source}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          {ready && headlines.length === 0 ? <p className="daily-note">The public feed is not available right now.</p> : null}
          <div className="mt-8">
            <Link className="btn-ghost" to="/daily">Open the day&rsquo;s reporting</Link>
          </div>
        </div>
      </section>
    </div>
  );
};
