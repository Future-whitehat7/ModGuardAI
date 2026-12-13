import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  CheckFailure,
  INCOMPLETE_HEADING,
  failureFromStatus,
  normalizeMessageResult,
  normalizeStatementResult,
  serviceFailure,
  type CardTone,
  type MessageCard,
  type StatementCard,
} from '../../lib/scamcheckResult';

type CheckMode = 'text' | 'link' | 'call' | 'shot';
type CheckStep = 'message' | 'statement';

const MODES: { id: CheckMode; label: string }[] = [
  { id: 'text', label: 'Text' },
  { id: 'link', label: 'Link' },
  { id: 'call', label: 'Call transcript' },
  { id: 'shot', label: 'Screenshot' },
];

const MESSAGE_SAMPLES: { label: string; mode: CheckMode; text: string }[] = [
  {
    label: 'Bank SMS',
    mode: 'text',
    text: 'CHASE ALERT: Your account has been temporarily locked due to unusual activity. Verify your identity within 24 hours to avoid permanent suspension: http://chase-secure-verify.top/login',
  },
  {
    label: 'Crypto DM',
    mode: 'text',
    text: "Hey! I saw your profile and I think you'd be perfect for my mentor's crypto trading group. I turned $500 into $12,000 in 2 weeks with guaranteed daily returns. Just send USDT to our wallet and he'll set up your account today, spots are limited!",
  },
  {
    label: 'Voice call',
    mode: 'call',
    text: "Caller: Grandma? It's me, it's Jake. I'm in trouble, I was in a car accident and the police arrested me. Please don't tell Mom. I need $4,000 for bail right now. My lawyer will call you, you can pay with gift cards or a wire. This is my new number, please hurry.",
  },
];

const STATEMENT_SAMPLES: { label: string; text: string }[] = [
  {
    label: 'Unknown charge',
    text: '10/02 NETFLIX.COM 15.49\n10/04 WHOLEFDS MKT #1023 64.12\n10/05 SHELL OIL 41.30\n10/07 XQZ*DGTLSRV 8833 HK 1.00\n10/08 XQZ*DGTLSRV 8833 HK 89.99\n10/11 SPOTIFY USA 11.99',
  },
  {
    label: 'Trial conversion',
    text: "09/28 FITPRO APP FREE TRIAL 0.00\n10/01 TRADER JOE'S #552 38.20\n10/05 FITPRO APP ANNUAL PLAN 119.99\n10/09 APPLE.COM/BILL 2.99\n10/12 CHIPOTLE 0921 13.85",
  },
  {
    label: 'Clean statement',
    text: '10/01 RENT PAYMENT ACH 1450.00\n10/03 KROGER #418 72.44\n10/06 NETFLIX.COM 15.49\n10/10 CON EDISON 88.10\n10/14 TARGET 00012 34.67',
  },
];

const MESSAGE_WAIT = ['Reading message…', 'Checking links…', 'Writing your verdict…'];
const MESSAGE_LIMIT = 6000;
const STATEMENT_LIMIT = 8000;

function placeholderFor(mode: CheckMode): string {
  switch (mode) {
    case 'text':
      return 'Paste the text message, email, or DM here…';
    case 'link':
      return "Paste the link you're unsure about…";
    case 'call':
      return 'Paste or type what the caller said…';
    case 'shot':
      return 'Optional: add context about the screenshot…';
    default: {
      const unknown: never = mode;
      return unknown;
    }
  }
}

function toneClass(tone: CardTone): string {
  if (tone === 'scam') return 'verdict-scam';
  if (tone === 'clear') return 'verdict-safe';
  return 'verdict-review';
}

async function readImage(file: File): Promise<string> {
  if (file.size > 4_000_000) throw new Error('Screenshot must be under 4 MB.');
  const result = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not read that screenshot.'));
    };
    reader.onerror = () => reject(new Error('Could not read that screenshot.'));
    reader.readAsDataURL(file);
  });
  return result;
}

async function runCheck(kind: CheckStep, text: string, image?: string): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch('/api/scamcheck', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(image ? { kind, text, image } : { kind, text }),
    });
  } catch {
    // Network error or timeout: the check itself failed, not the input.
    throw serviceFailure();
  }
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      data !== null && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : 'Something went wrong';
    throw failureFromStatus(response.status, message);
  }
  if (data === null) throw serviceFailure();
  return data;
}

/** Three visible steps: choose, paste, result. The current step is marked. */
function StepIndicator({ step }: { step: 1 | 2 | 3 }) {
  const steps = [
    { number: 1 as const, label: 'Choose' },
    { number: 2 as const, label: 'Paste' },
    { number: 3 as const, label: 'Result' },
  ];
  return (
    <ol className="check-steps-indicator" aria-label="How a check works">
      {steps.map((item) => (
        <li key={item.number} aria-current={step === item.number ? 'step' : undefined} className={step === item.number ? 'current' : step > item.number ? 'done' : ''}>
          <span aria-hidden="true">{item.number}</span> {item.label}
        </li>
      ))}
    </ol>
  );
}

export function ScamChecker() {
  const [step, setStep] = useState<CheckStep>('message');

  return (
    <div className="check-tool">
      <div className="check-steps" role="tablist" aria-label="What to check">
        <button type="button" role="tab" aria-selected={step === 'message'} className={step === 'message' ? 'on' : ''} onClick={() => setStep('message')}>
          Message
        </button>
        <button type="button" role="tab" aria-selected={step === 'statement'} className={step === 'statement' ? 'on' : ''} onClick={() => setStep('statement')}>
          Card statement
        </button>
      </div>
      {step === 'message' ? <MessageCheck /> : <StatementCheck />}
      <p className="check-privacy">
        <strong>How a check is handled.</strong> Your message is sent to ModGuardAI&rsquo;s check service for this check. Links are checked against a phishing blocklist. ScamCheck gives guidance, not a guarantee.
      </p>
    </div>
  );
}

function MessageCheck() {
  const [mode, setMode] = useState<CheckMode>('text');
  const [text, setText] = useState('');
  const [image, setImage] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [tick, setTick] = useState(0);
  const [error, setError] = useState('');
  const [serviceFailed, setServiceFailed] = useState(false);
  const [result, setResult] = useState<MessageCard>();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!busy) return undefined;
    setTick(0);
    const timer = window.setInterval(() => setTick((value) => Math.min(value + 1, MESSAGE_WAIT.length - 1)), 1400);
    return () => window.clearInterval(timer);
  }, [busy]);

  useEffect(() => {
    if (result || serviceFailed) resultRef.current?.focus();
  }, [result, serviceFailed]);

  const ready = text.trim().length > 0 || (mode === 'shot' && Boolean(image));
  const step: 1 | 2 | 3 = result || serviceFailed ? 3 : busy ? 2 : ready ? 2 : 1;

  function clearResult() {
    setResult(undefined);
    setError('');
    setServiceFailed(false);
  }

  function reset() {
    setText('');
    setImage(undefined);
    clearResult();
    inputRef.current?.focus();
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    try {
      setError('');
      setImage(await readImage(file));
      clearResult();
    } catch (cause) {
      setImage(undefined);
      setError(cause instanceof Error ? cause.message : 'Could not read that screenshot.');
    }
  }

  async function submit() {
    setError('');
    setResult(undefined);
    setServiceFailed(false);
    setBusy(true);
    try {
      const card = normalizeMessageResult(await runCheck('message', text, mode === 'shot' ? image : undefined));
      if (card.status === 'incomplete') {
        // Malformed or unreadable answer: never a verdict, never reassurance.
        setServiceFailed(true);
      } else {
        setResult(card);
      }
    } catch (cause) {
      if (cause instanceof CheckFailure && cause.service) {
        // Timeout, rate limit, or server error: the check did not complete.
        setServiceFailed(true);
      } else {
        setError(cause instanceof Error ? cause.message : 'Something went wrong');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <StepIndicator step={step} />
      <section aria-labelledby="message-choose">
        <h2 id="message-choose" className="check-section-title">1 · What are you checking?</h2>
        <div className="check-tabs" role="tablist" aria-label="Input type">
          {MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={mode === item.id}
              className={mode === item.id ? 'on' : ''}
              onClick={() => {
                setMode(item.id);
                clearResult();
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>
      <section aria-labelledby="message-input">
        <h2 id="message-input" className="check-section-title">2 · Paste it here</h2>
        {mode === 'shot' && (
          <label className="check-drop">
            {image ? 'Tap to change screenshot' : 'Tap to upload a screenshot'}
            <input
              type="file"
              accept="image/*"
              onChange={(event) => {
                void onFile(event.target.files?.[0]);
              }}
            />
            {image && <img src={image} alt="Uploaded screenshot preview" />}
          </label>
        )}
        <textarea
          ref={inputRef}
          className="check-input"
          placeholder={placeholderFor(mode)}
          value={text}
          maxLength={MESSAGE_LIMIT}
          aria-label="Message to check"
          onChange={(event) => {
            setText(event.target.value);
            if (result) setResult(undefined);
            if (error) setError('');
            if (serviceFailed) setServiceFailed(false);
          }}
        />
        <p className="check-count" aria-live="polite">
          {text.length.toLocaleString('en-US')} / {MESSAGE_LIMIT.toLocaleString('en-US')} characters
        </p>
        <SampleRow label="Try a sample:">
          {MESSAGE_SAMPLES.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => {
                setMode(sample.mode);
                setText(sample.text);
                setImage(undefined);
                clearResult();
              }}
            >
              {sample.label}
            </button>
          ))}
        </SampleRow>
        <p className="check-note">
          Only paste what you are comfortable sharing. Leave out passwords and full card numbers.
        </p>
        <div className="check-actions">
          <button type="button" className="check-go" disabled={busy || !ready} onClick={() => void submit()}>
            {busy ? MESSAGE_WAIT[tick] : 'Check this message'}
          </button>
          <button type="button" className="check-secondary" disabled={busy || (!text && !image)} onClick={reset}>
            Clear
          </button>
        </div>
      </section>
      <section aria-labelledby="message-result">
        <h2 id="message-result" className="check-section-title">3 · Your result</h2>
        {busy && (
          <p className="check-status" role="status">{MESSAGE_WAIT[tick]}</p>
        )}
        {error && <p className="check-error" role="alert">{error}</p>}
        {!busy && !error && !serviceFailed && !result && (
          <p className="check-empty">No check yet. Paste a message above and press “Check this message” — what to do next, what we spotted, and what we couldn’t verify will appear here.</p>
        )}
        {serviceFailed && (
          <div ref={resultRef}>
            <IncompleteCheck />
            <button type="button" className="check-secondary check-again" onClick={reset}>
              Check another message
            </button>
          </div>
        )}
        {result && (
          <div ref={resultRef}>
            <MessageVerdict result={result} />
            <button type="button" className="check-secondary check-again" onClick={reset}>
              Check another message
            </button>
            <p className="check-fine">ScamCheck gives guidance, not a guarantee.</p>
          </div>
        )}
      </section>
    </div>
  );
}

function MessageVerdict({ result }: { result: MessageCard }) {
  return (
    <div className="check-result" id="result" tabIndex={-1}>
      <div className={`check-verdict ${toneClass(result.verdictTone)}`}>
        <p className="check-verdict-name">{result.verdictLabel}</p>
        {result.scamType && (
          <p className="check-verdict-meta">
            <strong>{result.scamType}</strong>
          </p>
        )}
      </div>
      <h2>What to do next</h2>
      <p className="check-next">{result.primaryAction}</p>
      {result.nextSteps.length > 0 && (
        <ol>
          {result.nextSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      )}
      {result.spotted.length > 0 && (
        <>
          <h2>What we spotted</h2>
          <ul>
            {result.spotted.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </>
      )}
      <h2>What we couldn’t verify</h2>
      <ul>
        {result.notVerified.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <h2>Threat intelligence</h2>
      {result.links.length > 0 ? (
        <ul className="check-links">
          {result.links.map((link) => (
            <li key={link.url}>
              <code>{link.url}</code>{' — '}{link.note}
            </li>
          ))}
        </ul>
      ) : (
        <p>No links in this message to check.</p>
      )}
    </div>
  );
}

/** Timeout, rate limit, or an unreadable answer. Never a verdict, never reassurance. */
function IncompleteCheck() {
  return (
    <div className="check-result check-incomplete" id="result" tabIndex={-1}>
      <h2>{INCOMPLETE_HEADING}</h2>
      <p>Something went wrong on our side, or the answer came back unreadable. Don’t treat this as a clean bill of health.</p>
      <h2>What to do instead</h2>
      <p className="check-next">Contact the company through a channel you already trust — not a link or number in this message.</p>
      <p className="check-fine">ScamCheck gives guidance, not a guarantee.</p>
    </div>
  );
}

function StatementCheck() {
  const [text, setText] = useState('');
  const [image, setImage] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [serviceFailed, setServiceFailed] = useState(false);
  const [result, setResult] = useState<StatementCard>();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (result || serviceFailed) resultRef.current?.focus();
  }, [result, serviceFailed]);

  const ready = text.trim().length > 0 || Boolean(image);
  const step: 1 | 2 | 3 = result || serviceFailed ? 3 : busy ? 2 : ready ? 2 : 1;

  function clearResult() {
    setResult(undefined);
    setError('');
    setServiceFailed(false);
  }

  function reset() {
    setText('');
    setImage(undefined);
    clearResult();
    inputRef.current?.focus();
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    try {
      setError('');
      setImage(await readImage(file));
      clearResult();
    } catch (cause) {
      setImage(undefined);
      setError(cause instanceof Error ? cause.message : 'Could not read that screenshot.');
    }
  }

  async function submit() {
    setError('');
    setResult(undefined);
    setServiceFailed(false);
    setBusy(true);
    try {
      const card = normalizeStatementResult(await runCheck('statement', text, image));
      if (card.status === 'incomplete') {
        setServiceFailed(true);
      } else {
        setResult(card);
      }
    } catch (cause) {
      if (cause instanceof CheckFailure && cause.service) {
        setServiceFailed(true);
      } else {
        setError(cause instanceof Error ? cause.message : 'Something went wrong');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <StepIndicator step={step} />
      <section aria-labelledby="statement-choose">
        <h2 id="statement-choose" className="check-section-title">1 · A card or bank statement</h2>
        <p className="check-note">Paste the statement lines, or upload a screenshot — either works. Remove your name and full card number first.</p>
      </section>
      <section aria-labelledby="statement-input">
        <h2 id="statement-input" className="check-section-title">2 · Paste it here</h2>
        <label className="check-drop">
          {image ? 'Change statement screenshot' : 'Upload a statement screenshot (optional)'}
          <input
            type="file"
            accept="image/*"
            onChange={(event) => {
              void onFile(event.target.files?.[0]);
            }}
          />
          {image && <img src={image} alt="Uploaded statement preview" />}
        </label>
        {image && (
          <SampleRow label="">
            <button type="button" onClick={() => setImage(undefined)}>
              Remove screenshot
            </button>
          </SampleRow>
        )}
        <textarea
          ref={inputRef}
          className="check-input"
          placeholder="Paste your statement lines here (date, merchant, amount). Remove your name and full card number first."
          value={text}
          maxLength={STATEMENT_LIMIT}
          aria-label="Statement text to check"
          onChange={(event) => {
            setText(event.target.value);
            if (result) setResult(undefined);
            if (error) setError('');
            if (serviceFailed) setServiceFailed(false);
          }}
        />
        <p className="check-count" aria-live="polite">
          {text.length.toLocaleString('en-US')} / {STATEMENT_LIMIT.toLocaleString('en-US')} characters
        </p>
        <SampleRow label="Try a sample:">
          {STATEMENT_SAMPLES.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => {
                setImage(undefined);
                setText(sample.text);
                clearResult();
              }}
            >
              {sample.label}
            </button>
          ))}
        </SampleRow>
        <div className="check-actions">
          <button type="button" className="check-go" disabled={busy || (!text.trim() && !image)} onClick={() => void submit()}>
            {busy ? 'Reading your statement…' : 'Check my charges'}
          </button>
          <button type="button" className="check-secondary" disabled={busy || (!text && !image)} onClick={reset}>
            Clear
          </button>
        </div>
      </section>
      <section aria-labelledby="statement-result">
        <h2 id="statement-result" className="check-section-title">3 · Your result</h2>
        {busy && (
          <p className="check-status" role="status">Reading your statement…</p>
        )}
        {error && <p className="check-error" role="alert">{error}</p>}
        {!busy && !error && !serviceFailed && !result && (
          <p className="check-empty">No check yet. Paste your statement lines above and press “Check my charges” — what to do next, what we spotted, and what we couldn’t verify will appear here.</p>
        )}
        {serviceFailed && (
          <div ref={resultRef}>
            <IncompleteCheck />
            <button type="button" className="check-secondary check-again" onClick={reset}>
              Check another statement
            </button>
          </div>
        )}
        {result && (
          <div ref={resultRef}>
            <div className="check-result" id="result" tabIndex={-1}>
              <div className={`check-verdict ${toneClass(result.verdictTone)}`}>
                <p className="check-verdict-name">{result.verdictLabel}</p>
              </div>
              <h2>What to do next</h2>
              <p className="check-next">{result.primaryAction}</p>
              {result.nextSteps.length > 0 && (
                <ol>
                  {result.nextSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              )}
              {result.spotted.length > 0 && (
                <>
                  <h2>What we spotted</h2>
                  <ul>
                    {result.spotted.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </>
              )}
              <h2>What we couldn’t verify</h2>
              <ul>
                {result.notVerified.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
            <button type="button" className="check-secondary check-again" onClick={reset}>
              Check another statement
            </button>
            <p className="check-fine">ScamCheck gives guidance, not a guarantee.</p>
          </div>
        )}
      </section>
    </div>
  );
}

function SampleRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="check-samples">
      {label && <span>{label}</span>}
      {children}
    </div>
  );
}
