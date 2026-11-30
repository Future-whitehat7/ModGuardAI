import { CommunityForm } from './CommunityForm';

export function Roadmap() {
  return (
    <section id="next" className="community-block" aria-labelledby="next-title">
      <p className="eyebrow">Updates</p>
      <h2 id="next-title" className="display section-display text-ice">Get updates when new tools launch.</h2>
      <p className="community-copy">We'll email you when something new is ready.</p>
      <p>
        <a className="btn-accent" href="#partner-form">Ask about an integration</a>
      </p>
      <CommunityForm
        id="waitlist-form"
        formName="community-waitlist"
        title="Get updates when new tools launch"
        lede="We'll email you when something new is ready."
        fields={[
          { name: 'name', label: 'Name' },
          { name: 'email', label: 'Email', type: 'email' },
        ]}
      />
    </section>
  );
}
