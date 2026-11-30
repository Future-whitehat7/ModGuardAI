import { useEffect, useState } from 'react';
import { readBoard, type CommunityBoard } from '../community/board';
import { emptyProgress, PROGRESS_KEY, readProgress, recordTask, type Progress } from '../community/progress';
import { CampusKit } from '../components/community/CampusKit';
import { Career } from '../components/community/Career';
import { CommunityForm } from '../components/community/CommunityForm';
import { Fold } from '../components/community/Fold';
import { JoinChannel } from '../components/community/JoinChannel';
import { Showcase } from '../components/community/Showcase';
import { FiveMinute } from '../components/community/FiveMinute';
import { Founding } from '../components/community/Founding';
import { Hackathons } from '../components/community/Hackathons';
import { Mission } from '../components/community/Mission';
import { Partnerships } from '../components/community/Partnerships';
import { Play } from '../components/community/Play';
import { PromptStudio } from '../components/community/PromptStudio';
import { Resources } from '../components/community/Resources';
import { PlayerPath } from '../components/community/PlayerPath';
import { Readiness } from '../components/community/Readiness';
import { Roadmap } from '../components/community/Roadmap';
import { Rewards } from '../components/community/Rewards';
import { SectionNav } from '../components/community/SectionNav';
import { Sponsorship } from '../components/community/Sponsorship';
import { Trust } from '../components/community/Trust';

const emptyBoard: CommunityBoard = { contributors: [], shipped: [], hackathons: [] };

export function Community() {
  const [board, setBoard] = useState<CommunityBoard>(emptyBoard);
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [now] = useState(() => Date.now());
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setProgress(readProgress(window.localStorage.getItem(PROGRESS_KEY)));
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

  const onDone = (taskId: string, displayName: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setProgress((current) => {
      const next = { ...recordTask(current, taskId, today), displayName: displayName || current.displayName };
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      setAnimate(true);
      return next;
    });
  };

  return (
    <article className="page-wrap community-page mx-auto w-full max-w-6xl px-4 sm:px-6">
      <p className="eyebrow">Community</p>
      <h1 className="display section-display mt-4 text-ice">The ModGuard community.</h1>
      <p className="community-copy">Practice a scam check, study public tools, and read real builds. A community chat is opening soon.</p>
      <JoinChannel placement="hero" />
      <SectionNav />
      <Fold title="Your path" summary="Start with one example, then a build, then a public name.">
        <PlayerPath progress={progress} animate={animate} />
      </Fold>
      <Fold title="Founding Contributor" summary="Shape what ships while the community is still early.">
        <Founding board={board} />
      </Fold>
      <Fold title="Start in 5 minutes" summary="Label one practice example and leave with a card.">
        <FiveMinute progress={progress} onDone={onDone} />
      </Fold>
      <Fold title="How your work is used" summary="You keep the credit, and you can leave with your record.">
        <Trust />
      </Fold>
      <Fold title="Play" summary="A daily scam duel, a real-or-AI round, and a squad you can start.">
        <Play />
      </Fold>
      <Fold title="Prompt generator" summary="Build a defensive prompt in this browser and copy it anywhere.">
        <PromptStudio />
      </Fold>
      <Fold title="Public security tools" summary="Free checks, lookups, and official places to report a scam.">
        <Resources />
      </Fold>
      <Fold title="Build and showcase" summary="Public GitHub repos you can read, with the license and the upstream.">
        <Showcase />
      </Fold>
      <Fold title="I'm in" summary="Leave your name if you want a note when the chat opens.">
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
      <Fold title="Vibe Code Sprints" summary="Pick 24, 48, or 72 hours and tell us what you want to ship.">
        <Hackathons board={board} now={now} />
      </Fold>
      <Fold title="The work is the mission" summary="A labeled sample is the safety check, not an errand.">
        <Mission />
      </Fold>
      <Fold title="Start a chapter" summary="Run the campus kit with your own club. No chapter is listed yet.">
        <CampusKit />
      </Fold>
      <Fold title="Rewards" summary="Credit and a record of work that actually shipped.">
        <Rewards />
      </Fold>
      <Fold title="Career path" summary="From a real contribution toward a letter about that work.">
        <Career />
      </Fold>
      <Fold title="For leaders" summary="The one-time check is live. Ongoing monitoring is coming soon.">
        <Readiness />
      </Fold>
      <Fold title="Sponsor the community" summary="Three tiers. Pricing is on request.">
        <Sponsorship />
      </Fold>
      <Fold title="Partnerships" summary="Tell us the work you want to try together.">
        <Partnerships />
      </Fold>
      <Fold title="Get updates" summary="Community chat opening soon. Join the list to get the invite.">
        <Roadmap />
      </Fold>
      <JoinChannel placement="end" />
    </article>
  );
}
