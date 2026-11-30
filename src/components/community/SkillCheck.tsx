import { useEffect, useState } from 'react';
import { BADGE_NAME, linkedInUrl } from '../../community/badgePublic';

interface Question { id: string; prompt: string; choices: string[] }
interface Review { id: string; ok: boolean; explanation: string }
interface Badge {
  token: string;
  id: string;
  name: string;
  badge: string;
  score: number;
  total: number;
  issued: string;
}

const COOL_KEY = 'modguard-skill-cool';
const COOL_MS = 10 * 60 * 1000;

export function SkillCheck() {
  const [name, setName] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [startedAt, setStartedAt] = useState(0);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<{ id: string; choice: number }[]>([]);
  const [note, setNote] = useState('');
  const [result, setResult] = useState<{ correct: number; total: number; passed: boolean; review: Review[]; message?: string; badge: Badge | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [cool, setCool] = useState('');

  useEffect(() => {
    const raw = window.localStorage.getItem(COOL_KEY);
    if (!raw) return;
    const until = Number(raw);
    if (until > Date.now()) setCool(`You can start another round at ${new Date(until).toLocaleTimeString()}.`);
  }, []);

  const start = async () => {
    setBusy(true);
    setResult(null);
    setNote('');
    try {
      const response = await fetch('/api/badge-quiz');
      const data = await response.json() as { questions: Question[]; startedAt: number };
      setQuestions(data.questions);
      setStartedAt(data.startedAt);
      setIndex(0);
      setAnswers([]);
    } catch {
      setNote('The skill check did not load. Try again in a moment.');
    } finally {
      setBusy(false);
    }
  };

  const choose = (choice: number) => {
    const question = questions[index];
    if (!question || busy) return;
    const next = [...answers, { id: question.id, choice }];
    setAnswers(next);
    setBusy(true);
    void fetch('/api/badge-grade', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ peek: true, answers: [{ id: question.id, choice }] }),
    }).then(async (response) => {
      const data = await response.json() as { explanation?: string };
      setNote(data.explanation || '');
      if (index + 1 < questions.length) {
        setIndex(index + 1);
        setBusy(false);
        return;
      }
      const graded = await fetch('/api/badge-grade', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, startedAt, answers: next }),
      });
      const resultBody = await graded.json();
      if (!graded.ok) {
        setNote(resultBody.error || 'The round was not graded.');
        setQuestions([]);
      } else {
        setResult(resultBody);
        window.localStorage.setItem(COOL_KEY, String(Date.now() + COOL_MS));
      }
      setBusy(false);
    }).catch(() => {
      setNote('The round was not graded.');
      setBusy(false);
    });
  };

  const question = questions[index];
  const verifyUrl = result?.badge ? `${window.location.origin}/verify?c=${encodeURIComponent(result.badge.token)}` : '';

  const download = () => {
    if (!result?.badge) return;
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 520;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FAFAFA';
    ctx.fillRect(0, 0, 900, 520);
    ctx.strokeStyle = '#C5A059';
    ctx.lineWidth = 10;
    ctx.strokeRect(24, 24, 852, 472);
    ctx.fillStyle = '#1E3A8A';
    ctx.font = '24px Inter, sans-serif';
    ctx.fillText('MODGUARD SKILL BADGE', 56, 110);
    ctx.fillStyle = '#0F172A';
    ctx.font = '42px Georgia, serif';
    ctx.fillText(result.badge.badge, 56, 180);
    ctx.font = '28px Georgia, serif';
    ctx.fillText(result.badge.name, 56, 240);
    ctx.fillStyle = '#334155';
    ctx.font = '22px Inter, sans-serif';
    ctx.fillText(`${result.badge.score} of ${result.badge.total} · ${result.badge.issued}`, 56, 300);
    ctx.fillText(`Credential ${result.badge.id}`, 56, 340);
    ctx.fillText('A ModGuard skill badge, not an accredited certification.', 56, 400);
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = 'modguard-skill-badge.png';
    link.click();
  };

  return (
    <section id="five" className="community-block" aria-labelledby="skill-title">
      <p className="eyebrow">Skill check</p>
      <h2 id="skill-title" className="display section-display text-ice">Pass the round. Earn a skill badge.</h2>
      <p className="community-copy">Twelve questions, drawn from a larger bank. A pass is 80 percent. This is a ModGuard skill badge, not an accredited certification. The answer key stays on the server.</p>
      {cool ? <p>{cool}</p> : null}
      {!question && !result ? (
        <form onSubmit={(event) => { event.preventDefault(); void start(); }}>
          <label className="community-name">
            Name on the badge
            <input value={name} maxLength={60} onChange={(event) => setName(event.target.value)} required />
          </label>
          <button className="btn-accent" type="submit" disabled={busy || !name.trim()}>{busy ? 'Loading…' : 'Start the skill check'}</button>
        </form>
      ) : null}
      {question && !result ? (
        <article className="play-card">
          <p className="community-kicker">Question {index + 1} of {questions.length}</p>
          <h3>{question.prompt}</h3>
          <div className="duel-pair">
            {question.choices.map((choice, choiceIndex) => (
              <button key={choice} type="button" disabled={busy} onClick={() => choose(choiceIndex)}>{choice}</button>
            ))}
          </div>
        </article>
      ) : null}
      {note ? <p role="status">{note}</p> : null}
      {result ? (
        <article className="badge-card" id="skill-result">
          <p className="eyebrow">{result.passed ? 'Pass' : 'Not this round'}</p>
          <h3>{result.correct} of {result.total}</h3>
          <p>{result.passed ? 'You cleared 80 percent.' : '80 percent is the line. The explanations are below. You can try again after a short pause.'}</p>
          {result.message ? <p>{result.message}</p> : null}
          {result.badge ? (
            <>
              <p>{result.badge.badge}</p>
              <p>{result.badge.name} · {result.badge.issued} · {result.badge.id}</p>
              <div className="badge-actions">
                <button type="button" className="btn-accent" onClick={download}>Download badge</button>
                <button type="button" onClick={() => { void navigator.clipboard.writeText(verifyUrl); }}>Copy verify link</button>
                <a className="btn-accent" href={linkedInUrl({ name: result.badge.name, issued: result.badge.issued, id: result.badge.id, verifyUrl })} target="_blank" rel="noopener noreferrer">Add to LinkedIn</a>
              </div>
            </>
          ) : null}
          <ul>
            {result.review.map((item) => (
              <li key={item.id}>{item.ok ? 'Right. ' : 'Not this one. '}{item.explanation}</li>
            ))}
          </ul>
        </article>
      ) : null}
      <p className="community-note">The badge name is {BADGE_NAME}. It is a skill badge from this check, not a license or a diploma.</p>
    </section>
  );
}
