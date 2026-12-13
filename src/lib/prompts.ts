export const PROMPT_GOALS = [
  {
    id: 'phishing',
    label: 'Phishing triage',
    instruction: 'You are helping someone triage a suspected phishing message. Classify the message, name the concrete signals in the text they supplied, and list what to do next. Do not click links or open attachments for them.',
  },
  {
    id: 'incident',
    label: 'Incident response plan',
    instruction: 'Draft an incident-response plan for the situation they describe. Cover detection, containment, communication, recovery, and what evidence to preserve. Mark every step that needs a fact they did not provide.',
  },
  {
    id: 'policy',
    label: 'Security policy draft',
    instruction: 'Draft a short security policy for the team and system they describe. Use plain language, state who is responsible, and separate required controls from suggestions.',
  },
  {
    id: 'threat',
    label: 'Threat modeling',
    instruction: 'Threat-model the system they describe. List assets, likely adversaries, abuse paths, and mitigations. Tie each threat to a detail they actually gave.',
  },
  {
    id: 'access',
    label: 'Password and 2FA audit',
    instruction: 'Review the account and login setup they describe. Recommend password, passkey, and two-factor changes in priority order. Do not ask them to paste live passwords or one-time codes.',
  },
  {
    id: 'deepfake',
    label: 'Deepfake check',
    instruction: 'Help them assess whether a clip, image, or voice note may be synthetic. List questions to check, what the supplied context does and does not prove, and when to ask the real person on a known channel.',
  },
] as const;

export type PromptGoalId = (typeof PROMPT_GOALS)[number]['id'];

export function buildPrompt(goalId: PromptGoalId, context: string): string {
  const goal = PROMPT_GOALS.find((item) => item.id === goalId) ?? PROMPT_GOALS[0];
  const supplied = context.trim();
  return [
    goal.instruction,
    '',
    'Context from the person asking:',
    supplied || '(No extra context was provided. Ask for the missing facts instead of inventing them.)',
    '',
    'Rules: Use only this context and well-known public practice. Do not invent incidents, logs, quotes, or statistics. Say what is unknown. End with the next three actions.',
  ].join('\n');
}

/** Roles for the high-level prompt builder. Who the answer is for. */
export const PROMPT_ROLES = [
  { id: 'individual', label: 'Individual' },
  { id: 'small-business', label: 'Small business' },
  { id: 'it-admin', label: 'IT admin' },
  { id: 'soc', label: 'SOC analyst' },
  { id: 'executive', label: 'Executive' },
] as const;

export type PromptRoleId = (typeof PROMPT_ROLES)[number]['id'];

/** Depth controls how much the answer covers. */
export const PROMPT_DEPTHS = [
  {
    id: 'quick',
    label: 'Quick',
    instruction: 'Keep it short: the essentials only, in as few lines as the answer needs.',
  },
  {
    id: 'standard',
    label: 'Standard',
    instruction: 'Cover the key points with enough detail to act on, and no more.',
  },
  {
    id: 'deep',
    label: 'Deep',
    instruction: 'Go deep: cover edge cases, what evidence to preserve, escalation paths, and what to verify independently before acting.',
  },
] as const;

export type PromptDepthId = (typeof PROMPT_DEPTHS)[number]['id'];

export const PROMPT_FORMATS = ['Checklist', 'Briefing', 'Step by step', 'Table'] as const;
export const PROMPT_TONES = ['Plain', 'Formal', 'Brief'] as const;

export interface AdvancedPromptInput {
  role: PromptRoleId;
  goal: PromptGoalId;
  depth: PromptDepthId;
  format: string;
  tone: string;
  context: string;
}

export const PROMPT_PRESETS: { name: string; input: Omit<AdvancedPromptInput, 'context'> }[] = [
  {
    name: 'Executive briefing',
    input: { role: 'executive', goal: 'incident', depth: 'deep', format: 'Briefing', tone: 'Formal' },
  },
  {
    name: 'Small-business phishing check',
    input: { role: 'small-business', goal: 'phishing', depth: 'standard', format: 'Checklist', tone: 'Plain' },
  },
  {
    name: 'SOC deep dive',
    input: { role: 'soc', goal: 'threat', depth: 'deep', format: 'Step by step', tone: 'Brief' },
  },
  {
    name: 'Family scam check',
    input: { role: 'individual', goal: 'phishing', depth: 'quick', format: 'Checklist', tone: 'Plain' },
  },
];

const DEFENSE =
  'Stay defensive. Do not write malware, exploit steps, credential-theft steps, or ways to watch a person. Do not ask for passwords, keys, or private customer data.';

/** Build a high-level, expert-quality prompt: role, goal, depth, format, tone, and context. */
export function buildAdvancedPrompt(input: AdvancedPromptInput): string {
  const role = PROMPT_ROLES.find((item) => item.id === input.role) ?? PROMPT_ROLES[0];
  const goal = PROMPT_GOALS.find((item) => item.id === input.goal) ?? PROMPT_GOALS[0];
  const depth = PROMPT_DEPTHS.find((item) => item.id === input.depth) ?? PROMPT_DEPTHS[1];
  const supplied = input.context.trim();
  const article = /^[AEIOU]/i.test(role.label) ? 'an' : 'a';
  const lines = [
    `You are helping ${article} ${role.label}.`,
    goal.instruction,
    '',
    `Depth: ${depth.label}. ${depth.instruction}`,
    `Output format: ${input.format || 'Checklist'}.`,
    `Tone: ${input.tone || 'Plain'}.`,
    '',
    DEFENSE,
    '',
    'Context from the person asking:',
    supplied || '(No extra context was provided. Ask for the missing facts instead of inventing them.)',
    '',
    'Rules: Use only this context and well-known public practice. Do not invent incidents, logs, quotes, or statistics. Say what is unknown. Do not promise a guaranteed outcome. End with the next three actions.',
  ];
  return lines.join('\n');
}
