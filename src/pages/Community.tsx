import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { readBoard, type CommunityBoard } from '../community/board';
import { CampusKit } from '../components/community/CampusKit';
import { Career } from '../components/community/Career';
import { CommunityForm } from '../components/community/CommunityForm';
import { Fold } from '../components/community/Fold';
import { JoinChannel } from '../components/community/JoinChannel';
import { Showcase } from '../components/community/Showcase';
import { SkillCheck } from '../components/community/SkillCheck';
import { Hackathons } from '../components/community/Hackathons';
import { Mission } from '../components/community/Mission';
import { Partnerships } from '../components/community/Partnerships';
import { Play } from '../components/community/Play';
import { PromptStudio } from '../components/community/PromptStudio';
import { Resources } from '../components/community/Resources';
import { BadgeTiers } from '../components/community/BadgeTiers';
import { OnboardingPath } from '../components/community/OnboardingPath';
import { WaysToContribute } from '../components/community/WaysToContribute';
import { Welcome } from '../components/community/Welcome';
import { Readiness } from '../components/community/Readiness';
import { Roadmap } from '../components/community/Roadmap';
import { Rewards } from '../components/community/Rewards';
import { SectionNav } from '../components/community/SectionNav';
import { Sponsorship } from '../components/community/Sponsorship';

const emptyBoard: CommunityBoard = { contributors: [], shipped: [], hackathons: [] };

export function Community() {
  const [board, setBoard] = useState<CommunityBoard>(emptyBoard);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch('/community/board.json');
        if (!response.ok) return;
        setBoard(readBoard(await response.json()));
      } catch {
        setBoard(emptyBoard);
      }
    };
    void load();
  }, []);

  return (
    <article className="page-wrap community-page mx-auto w-full max-w-6xl px-4 sm:px-6">
      <p className="eyebrow">Community</p>
      <h1 className="display section-display mt-4 text-ice">The ModGuard community.</h1>
      <p className="community-copy">Join, practice, and contribute. Credit follows work the team can review.</p>
      <ul className="benefit-chips">
        <li>Practice scam checks</li>
        <li>Free public tools</li>
        <li>Credit on a confirmed build</li>
      </ul>
      <section className="glass mt-6 p-5 sm:p-7">
        <p className="eyebrow">Featured practice</p>
        <h2 className="display mt-2 text-3xl text-ice">Phishing & deepfake defence drill</h2>
        <p className="mt-3 max-w-2xl text-frost">Four invented scenarios. Spot warning signs, choose the safest first move, and review the reasoning. No real messages or uploads.</p>
        <Link className="btn-accent mt-5" to="/defence-drill">Start the drill</Link>
      </section>
      <Welcome />
      <JoinChannel placement="hero" />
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
      <Fold title="Leave your name" summary="The chat invite goes to this list when the channel opens.">
        <CommunityForm
          id="join"
          formName="community-join"
          title="I'm in"
          lede="We read every one and reply by email."
          fields={[
            { name: 'name', label: 'Name' },
            { name: 'email', label: 'Email', type: 'email' },
            { name: 'handle', label: 'Handle, if you want it public', required: false },
            { name: 'focus', label: 'What do you want to help build?', type: 'textarea' },
          ]}
        />
      </Fold>
      <Fold title="Ship inside a sprint window" summary="24, 48, or 72 hours. Tell us what you want to build.">
        <Hackathons board={board} now={now} />
      </Fold>
      <Fold title="See why the example matters" summary="Labeling a sample is the check that protects the next person.">
        <Mission />
      </Fold>
      <Fold title="Run a night with your club" summary="Download the kit. No chapter is listed until one is confirmed.">
        <CampusKit />
      </Fold>
      <Fold title="Get credit for work that ships" summary="A handle on a pattern ModGuard adopts, or a letter about the work.">
        <Rewards />
      </Fold>
      <Fold title="Turn the work into a next step" summary="A letter cites the contribution. No hire is listed until one is real.">
        <Career />
      </Fold>
      <Fold title="Check a leader once" summary="Impersonation Check is available. Ongoing monitoring is not on sale.">
        <Readiness />
      </Fold>
      <Fold title="Back the people doing the work" summary="Supporter, hackathon, or founding. Pricing is on request.">
        <Sponsorship />
      </Fold>
      <Fold title="Start a partnership" summary="Tell us the work you want to try together. A partner is listed only after both sides agree.">
        <Partnerships />
      </Fold>
      <Fold title="Get the chat invite" summary="Leave your email. We write when the channel opens.">
        <Roadmap />
      </Fold>
      <JoinChannel placement="end" />
    </article>
  );
}
