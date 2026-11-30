import { CONTRIBUTION_CARDS, START_THIS_WEEK } from '../../community/contributions';
import { CommunityForm } from './CommunityForm';

const contributionTypes = [
  'Reported a real scam, personal details removed',
  'Shared a verified warning with a source',
  'Added a resource',
  'Repo pull request or issue',
  'Real or AI card, or scam card, with a license or source',
  'Teaching session, reported by the member, not verified',
  'Referred a member who joined',
  'Merged repo contribution',
  'Tool or prompt pack',
  'Campus or local chapter session',
];

export function WaysToContribute() {
  return (
    <section id="contribute" className="contribute" aria-labelledby="contribute-title">
      <p className="eyebrow">2027</p>
      <h2 id="contribute-title" className="display section-display text-ice">Ways to contribute</h2>
      <p className="community-copy">
        Pick work that will still matter as voice clones, deepfakes, and agent tools get easier to misuse.
        None of these cards is a count of people. A contribution is listed only after the team reviews it.
      </p>
      <div className="contribute-grid">
        {CONTRIBUTION_CARDS.map((card) => (
          <article key={card.title} className="contribute-card">
            <h3>{card.title}</h3>
            <p className="meta-chips">
              <span>{card.time}</span>
              <span>{card.tag}</span>
            </p>
            <p>{card.impact}</p>
            <a className="card-action" href={card.href}>{card.action}</a>
          </article>
        ))}
      </div>
      <div className="start-week" id="start-week">
        <h3>Start this week</h3>
        <ol className="start-strip">
          {START_THIS_WEEK.map((item, index) => (
            <li key={item.title}>
              <span className="start-num">{index + 1}</span>
              <div>
                <a className="card-action" href={item.href}>{item.title}</a>
                <p>{item.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <CommunityForm
        id="contribution-form"
        formName="community-contribution"
        title="Submit a contribution"
        lede="The ModGuard team reads each note and issues Contributor, Guardian, and Builder badges by hand. Do not include another person’s name, phone number, account, or address. A teaching session is reported by you. We do not claim we verified it."
        fields={[
          { name: 'name', label: 'Name' },
          { name: 'email', label: 'Email', type: 'email' },
          { name: 'tier', label: 'Badge you are asking for', options: ['Contributor', 'Guardian', 'Builder'] },
          { name: 'contribution', label: 'Contribution type', options: contributionTypes },
          { name: 'proof', label: 'Link or short proof' },
          { name: 'description', label: 'What you did', type: 'textarea' },
          { name: 'consent', label: 'I agree the team may review this and reply by email.', type: 'checkbox', required: true },
        ]}
      />
    </section>
  );
}
