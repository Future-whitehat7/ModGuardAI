import { SCAMCHECK_LABEL } from '../components/marketing/site';

export const About = () => {
  return (
    <main className="page-wrap mx-auto w-full max-w-3xl px-4 sm:px-6">
      <p className="eyebrow">About</p>
      <h1 className="rise display section-display mt-4 text-ice">
        An AI safety studio
      </h1>
      <div className="rise mt-8 space-y-5 text-lg leading-relaxed text-ice/80">
        <p>
          ModGuard AI is an AI safety studio. The first live tool is ScamCheck, a free AI scam checker for messages, links, and screenshots of texts or emails.
        </p>
        <p>
          ScamCheck gives a verdict and an explanation for the message or link you paste in.
        </p>
        <p>
          ScamCheck is live and free. Impersonation Check is live for creators. Verify is coming — join the waitlist to be first. This site does not promise dates.
        </p>
      </div>
      <a href="/scamcheck" className="btn-accent mt-8 w-full sm:w-auto">
        {SCAMCHECK_LABEL}
      </a>

      <section id="contact" className="mt-16 border-t border-ice/10 pt-12">
        <p className="eyebrow">Contact</p>
        <h2 className="rise display mt-4 text-3xl text-ice">Email us</h2>
        <p className="rise mt-4 text-lg leading-relaxed text-ice/80">
          Questions, feedback, or something to report — email us.
        </p>
        <a href="mailto:samuel.Fagbamigbe@modguardai.org?subject=Contact%20ModGuardAI" className="btn-ghost mt-6 w-full sm:w-auto">
          Email ModGuardAI
        </a>
      </section>
    </main>
  );
};
