import { ONBOARDING_STEPS } from '../../community/onboarding';
import { Trust } from './Trust';

export function OnboardingPath() {
  return (
    <section id="onboarding" className="onboarding" aria-labelledby="onboarding-title">
      <h2 id="onboarding-title" className="display text-3xl text-ice">Four steps. Then your name is on the work.</h2>
      <ol className="onboard-steps">
        {ONBOARDING_STEPS.map((step) => (
          <li key={step.n}>
            <span className="onboard-num">{step.n}</span>
            <h3>{step.title}</h3>
            <p className="onboard-time">{step.time}</p>
            <ol className="onboard-do">
              {step.instructions.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
            <a className="btn-accent" href={step.href}>{step.action}</a>
            {step.n === 1 ? (
              <details className="onboard-note">
                <summary>How your work is used</summary>
                <Trust />
              </details>
            ) : null}
            {step.n === 4 ? (
              <details className="onboard-note">
                <summary>Founding Contributor</summary>
                <p>A title when your name is added, credit next to the work, and a say in what ships. No salary or equity yet.</p>
              </details>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
