import { AUTHORIZED_TESTING, SHOWCASE_REPOS } from '../../community/showcase';

export function Showcase() {
  return (
    <section id="showcase" className="community-block" aria-labelledby="showcase-title">
      <p className="eyebrow">Build and showcase</p>
      <h2 id="showcase-title" className="display section-display text-ice">Builds you can read.</h2>
      <p className="community-copy">These cards use the public README, license, and fork record. They are not a claim that the fork author wrote the upstream code.</p>
      <ul className="resource-list">
        {SHOWCASE_REPOS.map((repo) => (
          <li key={repo.url}>
            <a href={repo.url} target="_blank" rel="noopener noreferrer">{repo.name}</a>
            <p>{repo.description}</p>
            <p>{repo.license}</p>
            <p>
              Fork of {repo.parent}, original work by {repo.authors}.{' '}
              <a href={repo.parentUrl} target="_blank" rel="noopener noreferrer">Upstream</a>
            </p>
            {repo.authorizedOnly ? <p>{AUTHORIZED_TESTING}</p> : null}
          </li>
        ))}
      </ul>
      <p className="community-note">There is no upload here yet. A merged change, a tool, or a prompt pack can be submitted for a Builder badge. Offensive practice stays inside the authorized-testing note on the card.</p>
      <p><a className="btn-accent" href="#contribution-form">Submit a contribution</a></p>
    </section>
  );
}
