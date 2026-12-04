import { CommunityForm } from './CommunityForm';

export function Roadmap() {
  return (
    <section id="next" className="community-block" aria-labelledby="next-title">
      <p className="eyebrow">Updates</p>
      <h2 id="next-title" className="display section-display text-ice">Ask about new tools.</h2>
      <p className="community-copy">Leave your name and email. Send us a note about new tools or integrations.</p>
      <p>
        <a className="btn-accent" href="#partner-form">Ask about an integration</a>
      </p>
      <CommunityForm
        id="waitlist-form"
        formName="community-waitlist"
        title="Ask about new tools"
        lede="Send us a note about new tools or integrations."
        fields={[
          { name: 'name', label: 'Name' },
          { name: 'email', label: 'Email', type: 'email' },
        ]}
      />
    </section>
  );
}
