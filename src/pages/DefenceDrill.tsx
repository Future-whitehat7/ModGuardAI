import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

type Scenario = {
  id: string;
  type: string;
  title: string;
  prompt: string;
  detail: string;
  flags: { id: string; label: string; isFlag: boolean }[];
  actions: string[];
  correctAction: number;
  explanation: string;
  nextSteps: string[];
};

const scenarios: Scenario[] = [
  {
    id: 'payment-text',
    type: 'Synthetic scenario 1 of 4',
    title: 'The supplier payment change',
    prompt: 'Text from an unknown number',
    detail: '“Hi, this is Dana from Northgate Supplies. Our bank details have changed. Use the attached new details for invoice 1042 today.” An attachment is included.',
    flags: [
      { id: 'unknown', label: 'The sender is an unknown number.', isFlag: true },
      { id: 'payment', label: 'It requests a change to payment details.', isFlag: true },
      { id: 'urgency', label: 'It pressures you to act today.', isFlag: true },
      { id: 'attachment', label: 'It includes an unexpected attachment.', isFlag: true },
      { id: 'verify', label: 'It has not been confirmed through a trusted channel.', isFlag: true },
      { id: 'greeting', label: 'The message starts with a polite greeting.', isFlag: false },
    ],
    actions: [
      'Open the attachment and compare the bank details.',
      'Reply to ask Dana whether the change is genuine.',
      'Do not act. Contact the supplier using the number already on file.',
      'Pay a small amount first to test the new account.',
    ],
    correctAction: 2,
    explanation: 'A payment-detail change must be verified independently. Do not use the number, link or instructions in the message.',
    nextSteps: ['Pause the payment.', 'Call the supplier using a number already on file.', 'Ask whether they sent the change and wait for confirmation.'],
  },
  {
    id: 'domain-email',
    type: 'Synthetic scenario 2 of 4',
    title: 'The account warning',
    prompt: 'Email from accounts@northgate-supplles.example',
    detail: '“Your account is locked. Enter your password and verification code at this link within 2 hours to avoid suspension.”',
    flags: [
      { id: 'domain', label: 'The sender domain contains a subtle spelling difference.', isFlag: true },
      { id: 'credentials', label: 'It asks for a password and one-time code.', isFlag: true },
      { id: 'urgency', label: 'It creates a short deadline.', isFlag: true },
      { id: 'link', label: 'It directs you to a link in the message.', isFlag: true },
      { id: 'logo', label: 'The email includes the company logo.', isFlag: false },
    ],
    actions: [
      'Open the link and check whether the page looks genuine.',
      'Do not click or enter anything. Report the email through your mail provider.',
      'Reply and ask the sender to confirm the account number.',
      'Forward it to a colleague so they can test the link.',
    ],
    correctAction: 1,
    explanation: 'A request for a password or one-time code is a critical warning. Do not follow the link or share credentials.',
    nextSteps: ['Leave the link unopened.', 'Report the message using your mail provider’s reporting option.', 'If you entered credentials, contact your IT or security lead through a known channel.'],
  },
  {
    id: 'voice-call',
    type: 'Synthetic scenario 3 of 4',
    title: 'The urgent voice call',
    prompt: 'Call transcript from someone claiming to be your finance director',
    detail: '“It’s me. I’m between meetings. We need the supplier paid to this new account in the next 20 minutes. Keep this quiet until the deal closes. Don’t call the office. You know my voice.”',
    flags: [
      { id: 'payment', label: 'It requests payment to a new account.', isFlag: true },
      { id: 'urgency', label: 'It sets an urgent deadline.', isFlag: true },
      { id: 'secrecy', label: 'It asks you to keep the request secret.', isFlag: true },
      { id: 'avoid', label: 'It tells you not to call the office.', isFlag: true },
      { id: 'voice', label: 'It uses a familiar voice as proof of identity.', isFlag: true },
      { id: 'name', label: 'The caller knows the finance director’s name.', isFlag: false },
    ],
    actions: [
      'Trust the familiar voice and process the payment.',
      'Call the number that appeared on your phone to confirm.',
      'End the call and verify with the finance director using a known number and normal approval process.',
      'Send a small test payment before the deadline.',
    ],
    correctAction: 2,
    explanation: 'A familiar voice is not identity verification. Voice cloning and caller-ID spoofing are reasons to use an independent, trusted channel.',
    nextSteps: ['Do not transfer money or change supplier details.', 'Call a previously verified number or speak in person.', 'Follow the business’s normal payment approval process.'],
  },
  {
    id: 'deepfake-video',
    type: 'Synthetic scenario 4 of 4',
    title: 'The executive video message',
    prompt: 'Video posted in a team chat',
    detail: 'A short video appears to show your CEO asking the finance team to buy gift cards and send the codes before 3 p.m. The post says the request is confidential and normal approval is not needed.',
    flags: [
      { id: 'giftcards', label: 'It requests gift cards and their redemption codes.', isFlag: true },
      { id: 'urgency', label: 'It sets a deadline.', isFlag: true },
      { id: 'secrecy', label: 'It says the request is confidential.', isFlag: true },
      { id: 'bypass', label: 'It asks staff to bypass normal approval.', isFlag: true },
      { id: 'video', label: 'It treats a video as sufficient proof of identity.', isFlag: true },
      { id: 'quality', label: 'The video picture and sound are clear.', isFlag: false },
    ],
    actions: [
      'Follow the video because the CEO appears and sounds familiar.',
      'Ask in the same chat whether the video is real.',
      'Do not buy or send anything. Contact the CEO through a known, separate channel and follow approval rules.',
      'Send one gift card code first and wait for a reply.',
    ],
    correctAction: 2,
    explanation: 'A video is not proof that the request is genuine. Gift-card codes are equivalent to cash and are difficult to recover once shared.',
    nextSteps: ['Do not buy cards or share codes.', 'Verify with the CEO using a known phone number or established internal channel.', 'Warn the finance team and report the suspicious post to the platform or administrator.'],
  },
];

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
    return selectedFlags.filter((id) => scenario.flags.some((flag) => flag.id === id && flag.isFlag)).length;
  }, [scenario, selectedFlags]);

  if (finished) {
    const correctFlags = results.reduce((sum, item) => sum + item.correctFlags, 0);
    const totalFlags = results.reduce((sum, item) => sum + item.totalFlags, 0);
    const correctActions = results.reduce((sum, item) => sum + item.actionCorrect, 0);
    return (
      <main className="page-wrap mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
        <p className="eyebrow">Defence drill · complete</p>
        <h1 className="display section-display mt-4 text-ice">Your recognition score.</h1>
        <section className="glass mt-8 p-6 sm:p-8" aria-live="polite">
          <p className="eyebrow">Flags correctly spotted</p>
          <p className="display mt-2 text-6xl text-ice">{correctFlags} <span className="text-3xl">of {totalFlags}</span></p>
          <p className="mt-4 text-frost">You selected the safe first action in {correctActions} of 4 scenarios.</p>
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
    const correct = selectedFlags.filter((id) => scenario.flags.some((flag) => flag.id === id && flag.isFlag)).length;
    setResults((previous) => [...previous, {
      correctFlags: correct,
      totalFlags: scenario.flags.filter((flag) => flag.isFlag).length,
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
            <p className="mt-5 font-semibold text-ice">Flags you spotted: {currentFlagScore} of {scenario.flags.filter((flag) => flag.isFlag).length}</p>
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
