import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { DailyHub } from '../components/daily/DailyHub';
import { PromptGenerator } from '../components/daily/PromptGenerator';
import { SocialBuzz } from '../components/daily/SocialBuzz';
import { SponsorDaily } from '../components/daily/SponsorDaily';
import { useDailyFeed } from '../components/daily/useDailyFeed';

/** Secondary content, closed until the user asks for it. */
function Disclosure({ id, closedLabel, openLabel, children }: { id: string; closedLabel: string; openLabel: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" className="daily-disclosure" aria-expanded={open} aria-controls={id} onClick={() => setOpen((value) => !value)}>
        {open ? openLabel : closedLabel}
      </button>
      {open ? <div id={id}>{children}</div> : null}
    </div>
  );
}

export function Daily() {
  const { feed, ready } = useDailyFeed();
  return (
    <article className="page-wrap mx-auto w-full max-w-6xl px-4 sm:px-6">
      <img className="daily-mark" src="/brand/modguard-mark-96.png" alt="" />
      <p className="eyebrow">Signal · ModGuard Daily</p>
      <h1 className="display section-display mt-4 text-ice">The public record.</h1>
      <p className="hero-lede">
        Cybersecurity and AI news. Every card links to the original. The reporting below isn’t written by ModGuard.
      </p>
      <section className="daily-block" aria-labelledby="daily-news">
        <span className="daily-rule" aria-hidden="true" />
        <h2 id="daily-news" className="display text-4xl text-ice">Latest reporting</h2>
        {!ready ? <p className="daily-note">Loading the feed.</p> : null}
        {ready && feed && feed.news.length === 0 ? <p className="daily-note">The feed is not available right now.</p> : null}
        {ready && feed && feed.news.length > 0 ? (
          <DailyHub items={feed.news} stats={feed.stats} asOf={feed.asOf} showList />
        ) : null}
      </section>
      <section className="daily-block" aria-labelledby="daily-buzz">
        <span className="daily-rule" aria-hidden="true" />
        <h2 id="daily-buzz" className="display text-4xl text-ice">What people are saying</h2>
        {ready && feed && feed.posts.length > 0 ? (
          <Disclosure id="daily-buzz-posts" closedLabel={`Show the posts (${feed.posts.length})`} openLabel="Hide posts">
            <SocialBuzz posts={feed.posts} />
            <p className="daily-note">End of the posts.</p>
          </Disclosure>
        ) : null}
        {ready && feed && feed.posts.length === 0 ? <p className="daily-note">Posts are not available right now.</p> : null}
      </section>
      <section className="daily-block" aria-labelledby="daily-prompt">
        <span className="daily-rule" aria-hidden="true" />
        <h2 id="daily-prompt" className="display text-4xl text-ice">Make a prompt</h2>
        <p className="daily-note">Pick a preset, add context, copy. Nothing here is sent to a model.</p>
        <PromptGenerator />
      </section>
      <section className="daily-block" aria-labelledby="daily-sponsor">
        <span className="daily-rule" aria-hidden="true" />
        <h2 id="daily-sponsor" className="display text-4xl text-ice">Sponsor</h2>
        <p className="daily-note">Placements are labeled. None yet.</p>
        <Disclosure id="daily-sponsor-placements" closedLabel="See them" openLabel="Hide them">
          <SponsorDaily />
        </Disclosure>
      </section>
      <footer className="daily-finish">
        <p>That's the whole page.</p>
        <p className="daily-note">Next: <Link to="/scamcheck">Check a message in ScamCheck</Link></p>
      </footer>
    </article>
  );
}
