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

const tells: Record<string, string[]> = {
  '/community/arcade/ai-1.webp': [
    'Cabin signs mix real-looking words with odd ones, including “DOCE · CABINE”.',
    'The umbrella text runs brand names together instead of a real label.',
    'The huts, flags, and chairs repeat in a row that is too even.',
  ],
  '/community/arcade/ai-2.webp': [
    'The cereal box says “QUINO”, which is not a real product word.',
    'The raised hand blends into the box instead of gripping it.',
    'One arm is stretched while the other hand holds the cookie at an odd angle.',
  ],
  '/community/arcade/ai-3.webp': [
    'The icing is smooth in a way a real glaze is not.',
    'The sprinkles look pasted on, with no kitchen around the donut.',
    'The drip and the hole are more symmetrical than a baked ring.',
  ],
  '/community/arcade/ai-4.webp': [
    'The inside is a smooth foam with no real filling.',
    'The herbs are copies, scattered without stems.',
    'A small generator mark sits in the corner.',
  ],
  '/community/arcade/ai-5.webp': [
    'The dumplings share the same pinched top and do not sit in the broth.',
    'The foam is one even texture across the bowl.',
    'The herb sprig rests on the foam with no weight in the liquid.',
  ],
  '/community/arcade/ai-6.webp': [
    'The cyan flames repeat as the same shape.',
    'The fog and the trees look painted rather than photographed.',
    'There is no real light source for the glow.',
  ],
  '/community/arcade/ai-7.webp': [
    'The herb and cheese clumps repeat across the plate.',
    'The grill marks look drawn on.',
    'The food is stacked more evenly than a plated meal.',
  ],
  '/community/arcade/ai-8.webp': [
    'The solar panels are two identical floating rectangles.',
    'The glass towers repeat the same shape.',
    'The water, paths, and sun glare have a rendered bloom.',
  ],
  '/community/arcade/real-1.webp': [
    'The print shows dust, scratches, and a worn edge.',
    'The waves break unevenly instead of repeating.',
    'The hillside vegetation and the huts change size with distance.',
  ],
  '/community/arcade/real-2.webp': [
    'The dirt tracks fork and overlap instead of drawing one clean path.',
    'The animals are different sizes and face different ways.',
    'The church sits on a ridge with a road that follows the hill.',
  ],
  '/community/arcade/real-3.webp': [
    'The stone courses are irregular, not a repeated texture.',
    'The tower leans slightly and casts a shadow that matches the sun.',
    'The distant roofs and the slope change with perspective.',
  ],
  '/community/arcade/real-4.webp': [
    'The planks are uneven and the posts are not identical.',
    'The reflection follows the bend of the boardwalk.',
    'The sky light fades across the water instead of a single glow.',
  ],
  '/community/arcade/real-5.webp': [
    'The rocks are different shapes and sit at different depths.',
    'The path is worn into the grass rather than drawn on.',
    'The cliff face has cracks and color changes a render usually smooths.',
  ],
  '/community/arcade/real-6.webp': [
    'The stream breaks over real stones at the edge of the frame.',
    'The trail is a worn line, not a perfect curve.',
    'Snow patches and scree break up the slope.',
  ],
  '/community/arcade/real-7.webp': [
    'The tarns sit in hollows, not as identical pools.',
    'Rocks and grass change across the slope.',
    'The ridgelines overlap with ordinary photographic haze.',
  ],
  '/community/arcade/real-8.webp': [
    'The flowers are different heights and some are out of focus.',
    'The lake color changes with depth instead of one flat fill.',
    'The waterfall and the cloud shadow sit in a real mountain scene.',
  ],
};

function creditLine(card: CreditCard) {
  const title = card.title.replace(/\.(jpg|jpeg|png)$/i, '');
  const raw = card.author.replace(/^Author:\s*/i, '').trim();
  const author = /^gemini$/i.test(raw)
    ? 'Made with Google Gemini'
    : /gemini/i.test(raw)
      ? `Made with Google ${raw.replace(/^gemini/i, 'Gemini')}`
      : /perchance/i.test(raw)
        ? raw.replace(/Perchance AI/i, 'Perchance AI').replace(/^made with /i, '')
        : raw === 'AI-generated work'
          ? 'Listed as AI-generated'
          : raw;
  const maker = /perchance/i.test(raw) ? `Made with ${author}` : author;
  return `Image: ${title}, ${maker}, ${card.license}, Wikimedia Commons`;
}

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
    setNote(hit ? 'You were right' : 'You were wrong');
  };
  const picture = shown ?? card;
  const pictureTells = picture ? tells[picture.file] ?? [] : [];
  const tier = level === 'hard' ? 'Hard' : level === 'medium' ? 'Medium' : 'Easy';

  const correct = habit.arcadeDay === day ? habit.arcadeCorrect : 0;

  return (
    <article className="play-card" id="real-or-ai">
      <p className="community-kicker">Real or AI · {tier} · {correct} of {played}</p>
      <h3>Tap the picture. Keep the skill score.</h3>
      <p>Content note: photographs and AI images from Wikimedia Commons. Nothing graphic. <a href="/community/arcade/CREDITS.md">Image credits</a>. Audio round coming soon.</p>
      {loading ? <p>Loading the pictures.</p> : null}
      {picture && (shown || !finished) ? (
        <figure>
          <Burst active={burst} />
          <img src={picture.file} alt="" />
          {shown && picture ? (
            <div className="reveal-block">
              <p className="verdict-row">
                <span className={picture.kind === 'ai' ? 'verdict-chip ai' : 'verdict-chip real'}>
                  {picture.kind === 'ai' ? 'AI-generated' : 'Real photo'}
                </span>
                <span className={note === 'You were right' ? 'verdict-state right' : 'verdict-state wrong'}>{note}</span>
              </p>
              <ul className="scam-flags">
                {pictureTells.map((tell) => <li key={tell}>{tell}</li>)}
              </ul>
              <p className="credit-line">{creditLine(picture)}</p>
              <button type="button" className="btn-accent" onClick={() => { setShown(null); setNote(''); setBurst(false); }}>Next picture</button>
            </div>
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
      {note && !shown ? <p role="status">{note}</p> : null}
      <p className="badge-fine">On this browser. There is no global leaderboard.</p>
    </article>
  );
}
