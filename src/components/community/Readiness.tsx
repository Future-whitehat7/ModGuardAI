import { Link } from 'react-router-dom';

export function Readiness() {
  return (
    <section id="readiness" className="community-block" aria-labelledby="readiness-title">
      <p className="eyebrow">For leaders</p>
      <h2 id="readiness-title" className="display section-display text-ice">One check, for one leader.</h2>
      <div className="community-split">
        <article>
          <p className="community-kicker">Available now</p>
          <h3>Impersonation Check</h3>
          <p>A one-time check of a person across the public places a copy would show up. $199, paid on the existing page.</p>
          <Link className="btn-accent" to="/impersonation-check">Open Impersonation Check</Link>
        </article>
      </div>
    </section>
  );
}
