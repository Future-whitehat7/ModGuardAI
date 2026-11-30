const tiers = [
  {
    name: 'Member',
    earns: 'Join the list and pass the skill check. This is the only badge issued automatically.',
    href: '#five',
    action: 'Take the skill check',
  },
  {
    name: 'Contributor',
    earns: 'One reviewed contribution: a redacted scam report, a sourced warning, a resource, a repo issue or pull request, or a Real or AI or scam card with a license or source.',
    href: '#contribution-form',
    action: 'Submit a contribution',
  },
  {
    name: 'Guardian',
    earns: 'Three or more reviewed contributions, including at least one teaching session or one person you referred who joins. A teaching session is labeled as reported by you.',
    href: '#contribution-form',
    action: 'Ask for Guardian',
  },
  {
    name: 'Builder',
    earns: 'A merged change in a public repo, a tool or prompt pack the team can use, or a campus or local session you ran.',
    href: '#showcase',
    action: 'See the builds',
  },
];

export function BadgeTiers() {
  return (
    <section id="badges" className="badge-tiers" aria-labelledby="badges-title">
      <p className="eyebrow">Badges</p>
      <h2 id="badges-title" className="display text-ice">Credit follows the work.</h2>
      <p className="community-copy">
        The skill check opens the door. It is not the whole badge.
        Higher badges are issued by hand after a person reviews the contribution.
        This is a ModGuard skill badge, not an accredited certification.
      </p>
      <ol className="tier-list">
        {tiers.map((tier) => (
          <li key={tier.name}>
            <h3>{tier.name}</h3>
            <p>{tier.earns}</p>
            <a href={tier.href}>{tier.action}</a>
          </li>
        ))}
      </ol>
    </section>
  );
}
