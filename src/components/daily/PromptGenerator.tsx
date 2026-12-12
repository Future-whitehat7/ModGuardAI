import { useState } from 'react';
import {
  PROMPT_DEPTHS,
  PROMPT_FORMATS,
  PROMPT_GOALS,
  PROMPT_PRESETS,
  PROMPT_ROLES,
  PROMPT_TONES,
  buildAdvancedPrompt,
  type PromptDepthId,
  type PromptGoalId,
  type PromptRoleId,
} from '../../lib/prompts';

const CONTEXT_LIMIT = 4000;

const empty = {
  role: 'individual' as PromptRoleId,
  goal: 'phishing' as PromptGoalId,
  depth: 'standard' as PromptDepthId,
  format: 'Checklist',
  tone: 'Plain',
  context: '',
};

export function PromptGenerator() {
  const [input, setInput] = useState(empty);
  const [copied, setCopied] = useState(false);
  const prompt = buildAdvancedPrompt(input);

  const set = (patch: Partial<typeof empty>) => {
    setCopied(false);
    setInput((current) => ({ ...current, ...patch }));
  };

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="prompt-tool">
      <div className="preset-row" aria-label="Starting points">
        {PROMPT_PRESETS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            onClick={() => {
              setCopied(false);
              setInput((current) => ({ ...current, ...preset.input }));
            }}
          >
            {preset.name}
          </button>
        ))}
      </div>
      <div className="prompt-fields">
        <label htmlFor="prompt-role">
          Role
          <select id="prompt-role" value={input.role} onChange={(event) => set({ role: event.target.value as PromptRoleId })}>
            {PROMPT_ROLES.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>
        <label htmlFor="prompt-goal">
          Goal
          <select id="prompt-goal" value={input.goal} onChange={(event) => set({ goal: event.target.value as PromptGoalId })}>
            {PROMPT_GOALS.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>
        <label htmlFor="prompt-depth">
          Depth
          <select id="prompt-depth" value={input.depth} onChange={(event) => set({ depth: event.target.value as PromptDepthId })}>
            {PROMPT_DEPTHS.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>
        <label htmlFor="prompt-format">
          Output format
          <select id="prompt-format" value={input.format} onChange={(event) => set({ format: event.target.value })}>
            {PROMPT_FORMATS.map((format) => (
              <option key={format} value={format}>{format}</option>
            ))}
          </select>
        </label>
        <label htmlFor="prompt-tone">
          Tone
          <select id="prompt-tone" value={input.tone} onChange={(event) => set({ tone: event.target.value })}>
            {PROMPT_TONES.map((tone) => (
              <option key={tone} value={tone}>{tone}</option>
            ))}
          </select>
        </label>
      </div>
      <label htmlFor="prompt-context">
        Context
        <textarea
          id="prompt-context"
          value={input.context}
          maxLength={CONTEXT_LIMIT}
          placeholder="Describe the system, message, or situation. Leave out passwords and live codes."
          onChange={(event) => set({ context: event.target.value })}
        />
      </label>
      <p className="prompt-count" aria-live="polite">
        {input.context.length.toLocaleString('en-US')} / {CONTEXT_LIMIT.toLocaleString('en-US')} characters. Never paste passwords, keys, or private customer data.
      </p>
      <div className="prompt-output" aria-live="polite">
        <pre>{prompt}</pre>
      </div>
      <div className="prompt-actions">
        <button type="button" className="check-go" onClick={() => void copy()}>
          {copied ? 'Copied' : 'Copy prompt'}
        </button>
        <button
          type="button"
          className="check-secondary"
          onClick={() => {
            setCopied(false);
            setInput(empty);
          }}
        >
          Reset
        </button>
      </div>
      <p className="prompt-note">A prompt is a starting point, not a guarantee. Check the answer against a source you trust before you act on it.</p>
    </div>
  );
}
