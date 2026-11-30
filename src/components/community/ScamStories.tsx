import { useEffect, useState } from 'react';
import { scamStories, storyForDay } from '../../community/scamStories';

export function ScamStories() {
  const day = new Date().toISOString().slice(0, 10);
  const start = storyForDay(day).index;
  const [index, setIndex] = useState(start);
  const [drag, setDrag] = useState<number | null>(null);
  const story = scamStories[index];

  const move = (delta: number) => {
    setIndex((current) => (current + delta + scamStories.length) % scamStories.length);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') move(1);
      if (event.key === 'ArrowLeft') move(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <article
      className="play-card"
      id="scam-of-the-day"
      onTouchStart={(event) => setDrag(event.changedTouches[0].clientX)}
      onTouchEnd={(event) => {
        if (drag === null) return;
        const delta = event.changedTouches[0].clientX - drag;
        if (delta > 40) move(-1);
        if (delta < -40) move(1);
        setDrag(null);
      }}
    >
      <p className="community-kicker">{story.region} · {story.type}{index === start ? ' · Today' : ''}</p>
      <h3>{story.summary}</h3>
      <ul className="onboard-do">
        {story.flags.map((flag) => <li key={flag}>{flag}</li>)}
      </ul>
      <p>{story.action}</p>
      <p><a href={story.sourceUrl} target="_blank" rel="noopener noreferrer">{story.sourceName}</a></p>
      <div className="badge-actions">
        <button type="button" onClick={() => move(-1)}>Previous</button>
        <button type="button" onClick={() => move(1)}>Next</button>
      </div>
      <p className="badge-fine">{index + 1} of {scamStories.length}. Swipe, or use the arrow keys.</p>
    </article>
  );
}
