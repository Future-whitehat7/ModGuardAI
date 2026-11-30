import { useState } from 'react';
import {
  COMMUNITY_GOALS,
  COMMUNITY_ROLES,
  PROMPT_FORMATS,
  PROMPT_PRESETS,
  PROMPT_TONES,
  buildCommunityPrompt,
  type CommunityGoalId,
  type CommunityPromptInput,
  type CommunityRoleId,
} from '../../community/promptBuilder';

const empty: CommunityPromptInput = { role: 'individual', goal: 'phishing', industry: '', region: '', tone: 'Plain', format: 'Checklist' };

export function PromptStudio() {
  const [input, setInput] = useState<CommunityPromptInput>(empty);
  const [copied, setCopied] = useState(false);
  const prompt = buildCommunityPrompt(input);

  const set = (patch: Partial<CommunityPromptInput>) => {
    setCopied(false);
    setInput((current) => ({ ...current, ...patch }));
  };

  return (
    <section id="prompts" className="community-block" aria-labelledby="prompts-title">
      <p className="eyebrow">Prompt generator</p>
      <h2 id="prompts-title" className="display section-display text-ice">A prompt you can take anywhere.</h2>
      <p className="community-copy">Pick a role and a goal. The prompt is built in this browser. Nothing is sent.</p>
      <div className="preset-row">
        {PROMPT_PRESETS.map((preset) => (
          <button key={preset.name} type="button" onClick={() => { setCopied(false); setInput({ ...empty, ...preset.input }); }}>
            {preset.name}
          </button>
        ))}
      </div>
      <div className="prompt-fields">
        <label>
          Role
          <select value={input.role} onChange={(event) => set({ role: event.target.value as CommunityRoleId })}>
            {COMMUNITY_ROLES.map((role) => <option key={role.id} value={role.id}>{role.label}</option>)}
          </select>
        </label>
        <label>
          Goal
          <select value={input.goal} onChange={(event) => set({ goal: event.target.value as CommunityGoalId })}>
            {COMMUNITY_GOALS.map((goal) => <option key={goal.id} value={goal.id}>{goal.label}</option>)}
          </select>
        </label>
        <label>
          Industry, optional
          <input value={input.industry ?? ''} maxLength={80} onChange={(event) => set({ industry: event.target.value })} />
        </label>
        <label>
          Region, optional
          <input value={input.region ?? ''} maxLength={80} onChange={(event) => set({ region: event.target.value })} />
        </label>
        <label>
          Tone
          <select value={input.tone} onChange={(event) => set({ tone: event.target.value })}>
            {PROMPT_TONES.map((tone) => <option key={tone}>{tone}</option>)}
          </select>
        </label>
        <label>
          Output format
          <select value={input.format} onChange={(event) => set({ format: event.target.value })}>
            {PROMPT_FORMATS.map((format) => <option key={format}>{format}</option>)}
          </select>
        </label>
      </div>
      <pre className="prompt-output" aria-live="polite">{prompt}</pre>
      <div className="badge-actions">
        <button type="button" className="btn-accent" onClick={() => { void navigator.clipboard.writeText(prompt).then(() => setCopied(true)); }}>
          {copied ? 'Copied' : 'Copy prompt'}
        </button>
        <button type="button" onClick={() => { setCopied(false); setInput(empty); }}>Reset</button>
      </div>
      <p className="community-note">Never paste passwords, keys, or private customer data into an AI tool.</p>
    </section>
  );
}
