import { useEffect, useState } from 'react';
import { BADGE_NAME, linkedInUrl } from '../../community/badgePublic';
import { Certificate } from './Certificate';

interface Question { id: string; prompt: string; choices: string[] }
interface Review { id: string; ok: boolean; correctChoice: string; explanation: string }
interface Badge {
  token: string;
  id: string;
  name: string;
  badge: string;
  tier?: string;
  contribution?: string;
  review?: string;
  score: number;
  total: number;
  issued: string;
}

const COOL_KEY = 'modguard-skill-cool';
const COOL_MS = 10 * 60 * 1000;

export function SkillCheck() {
  const [name, setName] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [session, setSession] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [locked, setLocked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<{ id: string; choice: number }[]>([]);
  const [note, setNote] = useState('');
  const [result, setResult] = useState<{ correct?: number; total?: number; passed?: boolean; review?: Review[]; message?: string; badge: Badge | null } | null>(null);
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
      const data = await response.json() as { questions: Question[]; session: string | null };
      setQuestions(data.questions);
      setSession(data.session);
      setIndex(0);
      setLocked(null);
      setAnswers([]);
      if (!data.session) setNote('This round is practice. Badges are temporarily unavailable.');
    } catch {
      setNote('The skill check did not load. Try again in a moment.');
    } finally {
      setBusy(false);
    }
  };

  const choose = (choice: number) => {
    if (!questions[index] || busy || locked !== null) return;
    setLocked(choice);
    setNote('Answer locked.');
  };

  const submit = (nextAnswers: { id: string; choice: number }[]) => {
    setBusy(true);
    void fetch('/api/badge-grade', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name, session, answers: nextAnswers }),
    }).then(async (response) => {
      const resultBody = await response.json();
      if (!response.ok) {
        setNote(resultBody.error || 'The round was not graded.');
        setLocked(null);
        return;
      }
      setResult(resultBody);
      setNote('');
      window.localStorage.setItem(COOL_KEY, String(Date.now() + COOL_MS));
    }).catch(() => setNote('The round was not graded.')).finally(() => setBusy(false));
  };

  const advance = () => {
    const question = questions[index];
    if (!question || locked === null || busy) return;
    const nextAnswers = [...answers, { id: question.id, choice: locked }];
    setAnswers(nextAnswers);
    setLocked(null);
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setNote('');
      return;
    }
    submit(nextAnswers);
  };

  const question = questions[index];
  const verifyUrl = result?.badge ? `${window.location.origin}/verify?c=${encodeURIComponent(result.badge.token)}` : '';

  return (
    <section id="five" className="community-block" aria-labelledby="skill-title">
      <p className="eyebrow">Skill check</p>
      <h2 id="skill-title" className="display section-display text-ice">Pass the round. Earn the Member badge.</h2>
      <p className="community-copy">Twelve questions, drawn from a larger bank. A pass is 80 percent, and it is one step: join the list, then pass this check. Higher badges follow a contribution the team reviews. This is a ModGuard skill badge, not an accredited certification. The answer key stays on the server.</p>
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
          {locked === null ? (
            <div className="duel-pair">
              {question.choices.map((choice, choiceIndex) => (
                <button key={choice} type="button" disabled={busy} onClick={() => choose(choiceIndex)}>{choice}</button>
              ))}
            </div>
          ) : (
            <>
              <p>Your answer: {question.choices[locked]}</p>
              <button type="button" className="btn-accent" disabled={busy} onClick={advance}>
                {index + 1 === questions.length ? 'Submit answers' : 'Next question'}
              </button>
            </>
          )}
        </article>
      ) : null}
      {note ? <p role="status">{note}</p> : null}
      {result ? (
        <article className="badge-card" id="skill-result">
          <p className="eyebrow">{result.passed ? 'Pass' : 'Result'}</p>
          {typeof result.correct === 'number' ? <h3>{result.correct} of {result.total}</h3> : null}
          <p>{result.message || (result.passed ? 'You cleared 80 percent.' : '80 percent is the line. The explanations are below. You can try again after a short pause.')}</p>
          {result.badge ? (
            <div id="earned-badge">
              <Certificate valid detail={result.badge}>
                <div className="certificate-actions">
                  <a className="btn-accent" href={linkedInUrl({ name: result.badge.badge, issued: result.badge.issued, id: result.badge.id, verifyUrl })} target="_blank" rel="noopener noreferrer">Add to LinkedIn</a>
                  <button type="button" className="btn-accent" onClick={() => { void navigator.clipboard.writeText(verifyUrl); }}>Copy link</button>
                  <button type="button" className="btn-accent" onClick={() => window.print()}>Print or save PDF</button>
                </div>
              </Certificate>
            </div>
          ) : null}
          {result.review ? (
            <ul>
              {result.review.map((item) => (
                <li key={item.id}>{item.ok ? 'Right. ' : 'Not this one. '}The stronger choice: {item.correctChoice}. {item.explanation}</li>
              ))}
            </ul>
          ) : null}
        </article>
      ) : null}
      <p className="community-note">The automatic badge is {BADGE_NAME}. It is a skill badge from this check, not a license or a diploma.</p>
    </section>
  );
}
