import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { countCorrectFlags, scenarios, totalFlags } from '../lib/defenceDrill';

export function DefenceDrill() {
  const [index, setIndex] = useState(0);
  const [selectedFlags, setSelectedFlags] = useState<string[]>([]);
  const [selectedAction, setSelectedAction] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState<{ correctFlags: number; totalFlags: number; actionCorrect: number }[]>([]);
  const [finished, setFinished] = useState(false);

  const scenario = scenarios[index];
  const currentFlagScore = useMemo(() => {
    if (!scenario) return 0;
    return countCorrectFlags(scenario, selectedFlags);
  }, [scenario, selectedFlags]);

  if (finished) {
    const correctFlags = results.reduce((sum, item) => sum + item.correctFlags, 0);
    const totalFlagCount = results.reduce((sum, item) => sum + item.totalFlags, 0);
    const correctActions = results.reduce((sum, item) => sum + item.actionCorrect, 0);
    return (
      <main className="page-wrap mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
        <p className="eyebrow">Defence drill · complete</p>
        <h1 className="display section-display mt-4 text-ice">Your recognition score.</h1>
        <section className="glass mt-8 p-6 sm:p-8" aria-live="polite">
          <p className="eyebrow">Flags correctly spotted</p>
          <p className="display mt-2 text-6xl text-ice">{correctFlags} <span className="text-3xl">of {totalFlagCount}</span></p>
          <p className="mt-4 text-frost">You selected the safe first action in {correctActions} of {scenarios.length} scenarios.</p>
          <p className="mt-5 text-sm text-frost">This is a training score, not a safety rating, certification, or measure of real-world detection ability.</p>
          <button className="btn-accent mt-6" type="button" onClick={() => { setIndex(0); setSelectedFlags([]); setSelectedAction(null); setChecked(false); setResults([]); setFinished(false); }}>Run the drill again</button>
        </section>
        <Link className="offer-link mt-6 inline-flex" to="/community">Back to Community</Link>
      </main>
    );
  }

  if (!scenario) return null;

  const submitAnswer = () => {
    if (selectedAction === null || checked) return;
    setChecked(true);
    const correct = countCorrectFlags(scenario, selectedFlags);
    setResults((previous) => [...previous, {
      correctFlags: correct,
      totalFlags: totalFlags(scenario),
      actionCorrect: selectedAction === scenario.correctAction ? 1 : 0,
    }]);
  };

  const next = () => {
    if (index === scenarios.length - 1) {
      setFinished(true);
      return;
    }
    setIndex((value) => value + 1);
    setSelectedFlags([]);
    setSelectedAction(null);
    setChecked(false);
  };

  return (
    <main className="page-wrap mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
      <p className="eyebrow">ModGuardAI learning · synthetic training only</p>
      <h1 className="display section-display mt-4 text-ice">Phishing & deepfake defence drill.</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-frost">Slow down. Check independently. Verify through a trusted channel. These invented scenarios teach recognition and safer first actions. They do not test or detect real messages, voices or videos.</p>

      <div className="mt-8 flex items-center justify-between gap-4">
        <p className="eyebrow">{scenario.type}</p>
        <p className="text-sm text-frost">Scenario {index + 1} / {scenarios.length}</p>
      </div>
      <div className="progress-track mt-2" aria-label={`Progress: ${index + 1} of ${scenarios.length}`}><span style={{ width: `${((index + 1) / scenarios.length) * 100}%` }} /></div>

      <section className="glass mt-6 p-5 sm:p-8">
        <p className="eyebrow">{scenario.prompt}</p>
        <h2 className="display mt-2 text-3xl text-ice">{scenario.title}</h2>
        <blockquote className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-slate-900">{scenario.detail}</blockquote>

        {!checked ? (
          <>
            <fieldset className="mt-7">
              <legend className="text-lg font-semibold text-ice">Which warning signs do you spot?</legend>
              <p className="hint">Select every flag present. You will see the explanation after you choose your first action.</p>
              <div className="mt-3 grid gap-2">
                {scenario.flags.map((flag) => (
                  <label className="choice" key={flag.id}>
                    <input type="checkbox" checked={selectedFlags.includes(flag.id)} onChange={(event) => setSelectedFlags((previous) => event.target.checked ? [...previous, flag.id] : previous.filter((id) => id !== flag.id))} />
                    <span>{flag.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-7">
              <legend className="text-lg font-semibold text-ice">What would you do first?</legend>
              <div className="mt-3 grid gap-2">
                {scenario.actions.map((action, actionIndex) => (
                  <label className="choice" key={action}>
                    <input type="radio" name={`action-${scenario.id}`} checked={selectedAction === actionIndex} onChange={() => setSelectedAction(actionIndex)} />
                    <span>{action}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <button className="btn-accent mt-7" type="button" disabled={selectedAction === null} onClick={submitAnswer}>Check my answer</button>
          </>
        ) : (
          <div className="mt-7" aria-live="polite">
            <p className="eyebrow">Feedback</p>
            <h3 className="display mt-2 text-3xl text-ice">{selectedAction === scenario.correctAction ? 'Correct first move.' : 'Pause and verify first.'}</h3>
            <p className="mt-3 text-frost">{scenario.explanation}</p>
            <p className="mt-5 font-semibold text-ice">Flags you spotted: {currentFlagScore} of {totalFlags(scenario)}</p>
            <p className="mt-2 text-sm text-frost">Key flags in this scenario:</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-frost">
              {scenario.flags.filter((flag) => flag.isFlag).map((flag) => <li key={flag.id}>{flag.label}{selectedFlags.includes(flag.id) ? ' ✓ spotted' : ' · missed'}</li>)}
              {scenario.flags.filter((flag) => !flag.isFlag && selectedFlags.includes(flag.id)).map((flag) => <li key={flag.id}>{flag.label} · not a warning sign by itself</li>)}
            </ul>
            <h4 className="mt-5 font-semibold text-ice">Safer next steps</h4>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-frost">
              {scenario.nextSteps.map((step) => <li key={step}>{step}</li>)}
            </ol>
            <button className="btn-accent mt-7" type="button" onClick={next}>{index === scenarios.length - 1 ? 'See my score' : 'Next scenario'}</button>
          </div>
        )}
      </section>
      <p className="mt-5 text-xs leading-relaxed text-frost">Never enter passwords, one-time codes, payment details or personal customer messages in a training drill. This drill uses invented examples only. It does not access blocklists or analyze uploaded content.</p>
    </main>
  );
}
