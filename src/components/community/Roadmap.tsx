import { CommunityForm } from './CommunityForm';

export function Roadmap() {
  return (
    <section id="next" className="community-block" aria-labelledby="next-title">
      <p className="eyebrow">Updates</p>
      <h2 id="next-title" className="display section-display text-ice">Join the list.</h2>
      <p className="community-copy">Leave your name and email. We write when there is something new to try.</p>
      <CommunityForm
        id="waitlist-form"
        formName="community-waitlist"
        title="Join the list"
        lede="Leave your name and email. We write when there is something new to try."
        fields={[
          { name: 'name', label: 'Name' },
          { name: 'email', label: 'Email', type: 'email' },
        ]}
      />
    </section>
  );
}
