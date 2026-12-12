import { Link } from 'react-router-dom';
import { CampusKit } from '../components/community/CampusKit';
import { Fold } from '../components/community/Fold';
import { Mission } from '../components/community/Mission';
import { Play } from '../components/community/Play';
import { PromptStudio } from '../components/community/PromptStudio';
import { Readiness } from '../components/community/Readiness';
import { Resources } from '../components/community/Resources';
import { Roadmap } from '../components/community/Roadmap';
import { SectionNav } from '../components/community/SectionNav';
import { Showcase } from '../components/community/Showcase';
import { SkillCheck } from '../components/community/SkillCheck';
import { BadgeTiers } from '../components/community/BadgeTiers';
import { OnboardingPath } from '../components/community/OnboardingPath';
import { WaysToContribute } from '../components/community/WaysToContribute';
import { Welcome } from '../components/community/Welcome';

export function Community() {
  return (
    <article className="page-wrap community-page mx-auto w-full max-w-6xl px-4 sm:px-6">
      <p className="eyebrow">Community</p>
      <h1 className="display section-display mt-4 text-ice">The ModGuard community.</h1>
      <p className="community-copy">Practice the checks, use the free tools, and contribute work the team can review.</p>
      <ul className="benefit-chips">
        <li>Practice scam checks</li>
        <li>Free public tools</li>
        <li>Credit on a confirmed build</li>
      </ul>
      <section className="glass mt-6 p-5 sm:p-7">
        <p className="eyebrow">Recommended first step</p>
        <h2 className="display mt-2 text-3xl text-ice">Phishing & deepfake defence drill</h2>
        <p className="mt-3 max-w-2xl text-frost">Five invented scenarios. Spot warning signs, choose the safest first move, and review the reasoning. No real messages or uploads.</p>
        <Link className="btn-accent mt-5" to="/defence-drill">Start the drill</Link>
      </section>
      <Welcome />
      <BadgeTiers />
      <WaysToContribute />
      <OnboardingPath />
      <SectionNav />
      <Fold title="Take the skill check" summary="Twelve questions. A pass is 80 percent and can earn the Member badge.">
        <SkillCheck />
      </Fold>
      <Fold title="Play today's check" summary="Pick a difficulty, beat the clock, and read why the answer was right.">
        <Play />
      </Fold>
      <Fold title="Write a prompt you can reuse" summary="Pick a role and a goal. Copy a defensive prompt. Nothing is sent.">
        <PromptStudio />
      </Fold>
      <Fold title="Use public tools" summary="Check a link, a domain, or an image, then report it to the right office.">
        <Resources />
      </Fold>
      <Fold title="Read builds and ship yours" summary="See the license and the upstream. Submit a build you can share.">
        <Showcase />
      </Fold>
      <Fold title="See why the example matters" summary="Labeling a sample is the check that protects the next person.">
        <Mission />
      </Fold>
      <Fold title="Run a night with your club" summary="Download the kit. No chapter is listed until one is confirmed.">
        <CampusKit />
      </Fold>
      <Fold title="Check a leader once" summary="Impersonation Check is available. Ongoing monitoring is not on sale.">
        <Readiness />
      </Fold>
      <Fold title="Join the list" summary="Leave your name and email. We write when there is something new to try.">
        <Roadmap />
      </Fold>
    </article>
  );
}
