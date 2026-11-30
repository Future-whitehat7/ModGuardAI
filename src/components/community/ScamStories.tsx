import { useEffect, useState } from 'react';
import { scamStories, storyForDay } from '../../community/scamStories';

export function ScamStories() {
  const day = new Date().toISOString().slice(0, 10);
  const start = storyForDay(day).index;
  const [index, setIndex] = useState(start);
  const [drag, setDrag] = useState<number | null>(null);
  const story = scamStories[index];
  const todayLabel = new Date(`${day}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

  const move = (delta: number) => {
    setIndex((current) => (current + delta + scamStories.length) % scamStories.length);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) return;
      if (event.key === 'ArrowRight') move(1);
      if (event.key === 'ArrowLeft') move(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <article
      className="play-card scam-card"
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
      <p className="scam-meta">
        <span className="scam-code">{story.code}</span>
        <span>{story.region}</span>
        <span>{story.type}</span>
        {index === start ? <span>Today · {todayLabel}</span> : null}
      </p>
      <h3 className="scam-title">{story.title}</h3>
      <p className="scam-body">{story.summary}</p>
      <p className="scam-label">Red flags</p>
      <ul className="scam-flags">
        {story.flags.map((flag) => <li key={flag}>{flag}</li>)}
      </ul>
      <p className="scam-label">What to do</p>
      <p className="scam-body">{story.action}</p>
      <p className="scam-source">Source: <a href={story.sourceUrl} target="_blank" rel="noopener noreferrer">{story.sourceName}</a></p>
      <div className="badge-actions">
        <button type="button" onClick={() => move(-1)}>Previous</button>
        <button type="button" onClick={() => move(1)}>Next</button>
      </div>
      <div className="scam-dots" role="tablist" aria-label="Scam cards">
        {scamStories.map((item, dot) => (
          <button
            key={item.id}
            type="button"
            className={dot === index ? 'on' : undefined}
            aria-label={`${item.title}${dot === start ? ', today' : ''}`}
            onClick={() => setIndex(dot)}
          />
        ))}
      </div>
    </article>
  );
}
