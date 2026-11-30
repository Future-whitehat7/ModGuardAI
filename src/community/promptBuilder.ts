export const COMMUNITY_ROLES = [
  { id: 'executive', label: 'Executive' },
  { id: 'it-admin', label: 'IT admin' },
  { id: 'soc', label: 'SOC analyst' },
  { id: 'individual', label: 'Parent or individual' },
  { id: 'small-business', label: 'Small business' },
] as const;

export const COMMUNITY_GOALS = [
  {
    id: 'phishing',
    label: 'Phishing or scam message analysis',
    instruction: 'Help the person judge a message they already have. Name the concrete signals in the text they supply, say what is still unknown, and list safe next steps. Do not open links or attachments for them.',
  },
  {
    id: 'deepfake',
    label: 'Deepfake or impersonation risk check',
    instruction: 'Help the person assess whether a clip, image, or account may be synthetic or copied. List checks they can do, what the supplied context does not prove, and when to confirm with the real person on a channel they already trust.',
  },
  {
    id: 'incident',
    label: 'Incident response first steps',
    instruction: 'Give first steps for the incident they describe: contain, preserve evidence, tell the right people, and recover. Mark every step that needs a fact they did not provide.',
  },
  {
    id: 'threat-model',
    label: 'Threat modeling a new tool',
    instruction: 'Threat-model the tool they describe. List assets, likely misuse, and defensive mitigations. Tie each point to a detail they actually gave.',
  },
  {
    id: 'awareness',
    label: 'Security awareness training outline',
    instruction: 'Outline a short training session for the audience they name. Use plain language, include one practice exercise, and stay on defense.',
  },
  {
    id: 'vendor',
    label: 'Vendor security questions',
    instruction: 'Draft questions the person can send a vendor before they buy or connect a tool. Cover access, data, logging, and how the vendor handles an incident.',
  },
  {
    id: 'hardening',
    label: 'Password and account hardening plan',
    instruction: 'Recommend a password, passkey, and two-factor plan for the accounts they describe. Prioritize the changes. Do not ask them to paste live passwords or one-time codes.',
  },
] as const;

export const PROMPT_TONES = ['Plain', 'Formal', 'Brief'] as const;
export const PROMPT_FORMATS = ['Checklist', 'Briefing', 'Step by step'] as const;

export type CommunityRoleId = (typeof COMMUNITY_ROLES)[number]['id'];
export type CommunityGoalId = (typeof COMMUNITY_GOALS)[number]['id'];

export interface CommunityPromptInput {
  role: CommunityRoleId;
  goal: CommunityGoalId;
  industry?: string;
  region?: string;
  tone?: string;
  format?: string;
}

export const PROMPT_PRESETS: { name: string; input: CommunityPromptInput }[] = [
  {
    name: 'Executive briefing',
    input: { role: 'executive', goal: 'phishing', industry: 'Professional services', tone: 'Formal', format: 'Briefing' },
  },
  {
    name: 'Family scam check',
    input: { role: 'individual', goal: 'phishing', tone: 'Plain', format: 'Checklist' },
  },
  {
    name: 'Vendor questions',
    input: { role: 'small-business', goal: 'vendor', tone: 'Brief', format: 'Checklist' },
  },
];

const DEFENSE = 'Stay defensive. Do not write malware, exploit steps, credential-theft steps, or ways to watch a person. Do not ask for passwords, keys, or private customer data.';

export function buildCommunityPrompt(input: CommunityPromptInput): string {
  const role = COMMUNITY_ROLES.find((item) => item.id === input.role) ?? COMMUNITY_ROLES[0];
  const goal = COMMUNITY_GOALS.find((item) => item.id === input.goal) ?? COMMUNITY_GOALS[0];
  const lines = [
    `You are helping a ${role.label}.`,
    goal.instruction,
    '',
    DEFENSE,
    '',
    'Use only the details below and well-known public practice. Do not invent incidents, logs, quotes, or statistics. Say what is unknown.',
  ];
  const extras: [string, string | undefined][] = [
    ['Industry', input.industry],
    ['Region', input.region],
    ['Tone', input.tone],
    ['Output format', input.format],
  ];
  const provided = extras.filter((entry) => entry[1] && entry[1].trim());
  if (provided.length > 0) {
    lines.push('', 'Details:');
    for (const [label, value] of provided) lines.push(`- ${label}: ${value!.trim()}`);
  } else {
    lines.push('', 'No extra details were provided. Ask for the missing facts instead of inventing them.');
  }
  lines.push('', 'End with the next three actions.');
  return lines.join('\n');
}
