export function Welcome() {
  return (
    <section id="welcome" className="welcome" aria-labelledby="welcome-title">
      <p className="eyebrow">Welcome</p>
      <h2 id="welcome-title" className="display section-display text-ice">A place to protect people, and to get better at it.</h2>
      <p className="community-copy">
        ModGuard exists so fewer people are caught by scams, deepfakes, and impersonation.
        The community is how that work spreads: members practice, teach, and build tools other people can use.
      </p>
      <ul className="welcome-points">
        <li>
          <strong>What members do</strong>
          <span>Learn the tells, share a sourced warning, teach someone close to you, or improve a public tool.</span>
        </li>
        <li>
          <strong>Who is welcome</strong>
          <span>Students, parents, staff, builders, and security people. You do not need a title to start.</span>
        </li>
        <li>
          <strong>How credit works</strong>
          <span>The Member badge follows the skill check. Higher badges follow a contribution the team reviews.</span>
        </li>
      </ul>
    </section>
  );
}
