import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { emptyHabit, HABIT_KEY, readHabit, setStreaks, type PlayHabit } from '../../community/habits';
import { Protected } from './Protected';
import { RealOrAi } from './RealOrAi';
import { ScamDuel } from './ScamDuel';
import { ScamStories } from './ScamStories';
import { Squads } from './Squads';

const loop = ['Play daily', 'Spot scams', 'A checked find can reach Daily'];

export function Play() {
  const [habit, setHabit] = useState<PlayHabit>(emptyHabit);
  const [level, setLevel] = useState<'easy' | 'medium' | 'hard'>('easy');

  useEffect(() => {
    setHabit(readHabit(window.localStorage.getItem(HABIT_KEY)));
  }, []);

  const save = (next: PlayHabit) => {
    setHabit(next);
    window.localStorage.setItem(HABIT_KEY, JSON.stringify(next));
  };

  return (
    <section id="play" className="community-block play-hero" aria-labelledby="play-title">
      <p className="eyebrow">Play</p>
      <h2 id="play-title" className="display section-display text-ice">Three short games. Your score stays here.</h2>
      <p className="community-copy">A find reaches Daily only after ModGuard checks it. Playing does not publish a post.</p>
      <ol className="habit-loop">
        {loop.map((step, index) => (
          <li key={step}>
            <span>{index + 1}</span>
            {step}
          </li>
        ))}
      </ol>
      <Link className="text-accent" to="/daily">Open ModGuard Daily</Link>
      <p className="habit-toggle">
        <label className="streak-switch">
          <input
            type="checkbox"
            checked={habit.streaksOn}
            onChange={(event) => save(setStreaks(habit, event.target.checked))}
          />
          Streaks
        </label>
        <span className="badge-fine">{habit.streaksOn ? `Streak freeze: ${habit.freezes} available.` : 'Visits are not scored.'}</span>
      </p>
      <div className="preset-row" role="group" aria-label="Difficulty">
        {(['easy', 'medium', 'hard'] as const).map((item) => (
          <button key={item} type="button" className={level === item ? 'on' : undefined} onClick={() => setLevel(item)}>
            {item[0].toUpperCase()}{item.slice(1)}
          </button>
        ))}
      </div>
      <div className="play-grid">
        <ScamStories />
        <ScamDuel habit={habit} onHabit={save} level={level} />
        <RealOrAi habit={habit} onHabit={save} level={level} />
        <Squads />
        <Protected />
      </div>
    </section>
  );
}
