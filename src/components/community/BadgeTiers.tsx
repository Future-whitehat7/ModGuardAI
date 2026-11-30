const tiers = [
  {
    name: 'Member',
    tone: 'navy',
    chip: 'Automatic',
    earns: 'Join the list and pass the skill check. This is the only badge issued automatically.',
    href: '#five',
    action: 'Take the skill check',
  },
  {
    name: 'Contributor',
    tone: 'cosmic',
    chip: 'Reviewed by the team',
    earns: 'One reviewed contribution: a redacted scam report, a sourced warning, a resource, a repo issue or pull request, or a Real or AI or scam card with a license or source.',
    href: '#contribution-form',
    action: 'Submit a contribution',
  },
  {
    name: 'Guardian',
    tone: 'gold',
    chip: 'Reviewed by the team',
    earns: 'Three or more reviewed contributions, including at least one teaching session or one person you referred who joins. A teaching session is labeled as reported by you.',
    href: '#contribution-form',
    action: 'Ask for Guardian',
  },
  {
    name: 'Builder',
    tone: 'deep',
    chip: 'Reviewed by the team',
    earns: 'A merged change in a public repo, a tool or prompt pack the team can use, or a campus or local session you ran.',
    href: '#showcase',
    action: 'See the builds',
  },
];

export function BadgeTiers() {
  return (
    <section id="badges" className="badge-tiers" aria-labelledby="badges-title">
      <p className="eyebrow">Badges</p>
      <h2 id="badges-title" className="display section-display text-ice">Credit follows the work.</h2>
      <p className="community-copy">
        The skill check opens the door. It is not the whole badge.
        Higher badges are issued by hand after a person reviews the contribution.
        This is a ModGuard skill badge, not an accredited certification.
      </p>
      <ol className="tier-list">
        {tiers.map((tier) => (
          <li key={tier.name}>
            <div className="tier-head">
              <span className={`tier-mark ${tier.tone}`}>
                <img src="/brand/modguard-mark-512.png" alt="" width={28} height={28} />
              </span>
              <span className="tier-chip">{tier.chip}</span>
            </div>
            <h3>{tier.name}</h3>
            <p>{tier.earns}</p>
            <a className="card-action" href={tier.href}>{tier.action}</a>
          </li>
        ))}
      </ol>
    </section>
  );
}
