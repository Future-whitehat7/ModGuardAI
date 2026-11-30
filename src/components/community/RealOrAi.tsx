import { useEffect, useState } from 'react';
import { arcadeRemaining, markArcade, type PlayHabit } from '../../community/habits';
import { Burst } from './Burst';
import { ShareActions } from './ShareActions';

interface CreditCard {
  file: string;
  kind: 'real' | 'ai';
  title: string;
  author: string;
  license: string;
  source: string;
}

const tells: Record<string, string> = {
  '/community/arcade/ai-2.webp': 'The cereal box text is not a real word, and the raised hand blends into the package.',
  '/community/arcade/ai-3.webp': 'The icing and sprinkles are unusually smooth and even, with no kitchen around them.',
  '/community/arcade/ai-6.webp': 'The glowing flames repeat, and the fog looks painted rather than photographed.',
};

export function RealOrAi({
  habit,
  onHabit,
  level,
}: {
  habit: PlayHabit;
  onHabit: (next: PlayHabit) => void;
  level: 'easy' | 'medium' | 'hard';
}) {
  const day = new Date().toISOString().slice(0, 10);
  const [cards, setCards] = useState<CreditCard[]>([]);
  useEffect(() => {
    void fetch('/community/arcade/credits.json').then(async (response) => {
      if (!response.ok) return;
      setCards(await response.json() as CreditCard[]);
    }).catch(() => setCards([]));
  }, []);
  const limit = level === 'hard' ? cards.length : level === 'medium' ? Math.min(8, cards.length) : Math.min(4, cards.length);
  const deck = cards.slice(0, limit);
  const remaining = arcadeRemaining(habit, day);
  const [skipped, setSkipped] = useState(0);
  const [note, setNote] = useState('');
  const [burst, setBurst] = useState(false);
  const [shown, setShown] = useState<CreditCard | null>(null);
  const played = habit.arcadeDay === day ? habit.arcadePlayed : 0;
  const index = played + skipped;
  const card = deck[index];
  const loading = cards.length === 0;
  const finished = !loading && (remaining === 0 || index >= deck.length);

  const guess = (kind: 'real' | 'ai') => {
    if (!card || finished || shown) return;
    const hit = kind === card.kind;
    onHabit(markArcade(habit, day, hit));
    setBurst(hit);
    setShown(card);
    const why = tells[card.file] || (card.kind === 'ai'
      ? 'Wikimedia lists this file as AI-generated. Look for broken text, repeated shapes, or lighting that does not match the scene.'
      : 'Wikimedia lists this file as a photograph. The credit and license are on the credits page.');
    setNote(`${hit ? 'Yes.' : 'Not this time.'} ${why} ${card.author}. ${card.license}.`);
  };
  const picture = shown ?? card;

  const correct = habit.arcadeDay === day ? habit.arcadeCorrect : 0;

  return (
    <article className="play-card" id="real-or-ai">
      <p className="community-kicker">Real or AI?</p>
      <h3>Tap the picture. Keep the skill score.</h3>
      <p>Content note: photographs and AI images from Wikimedia Commons. Nothing graphic. <a href="/community/arcade/CREDITS.md">Image credits</a>. Audio round coming soon.</p>
      {loading ? <p>Loading the pictures.</p> : null}
      {picture && (shown || !finished) ? (
        <figure>
          <Burst active={burst} />
          <img src={picture.file} alt="" />
          {shown ? (
            <button type="button" onClick={() => { setShown(null); setNote(''); setBurst(false); }}>Next picture</button>
          ) : (
            <>
              <div className="duel-pair">
                <button type="button" onClick={() => guess('real')}>Real</button>
                <button type="button" onClick={() => guess('ai')}>AI-made</button>
              </div>
              <button type="button" className="skip-round" onClick={() => { setSkipped((value) => value + 1); setNote('Skipped. It does not count.'); }}>
                Skip this card
              </button>
            </>
          )}
        </figure>
      ) : (
        <div className="badge-card" id="arcade-score">
          <p className="eyebrow">Your score</p>
          <h3>{correct} of {played}</h3>
          <p>Today’s round is done. The score is the skill, not a visit.</p>
          <ShareActions
            headline="I spotted it"
            detail={`${correct} of ${played} on Real or AI at ${level}, on this browser`}
            lines={['Real or AI', `${correct} of ${played}`, 'On this browser']}
            filename="modguard-real-or-ai.png"
          />
        </div>
      )}
      {note ? <p role="status">{note}</p> : null}
      <p className="badge-fine">On this browser. There is no global leaderboard.</p>
    </article>
  );
}
