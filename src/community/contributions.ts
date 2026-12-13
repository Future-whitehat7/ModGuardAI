export interface ContributionCard {
  title: string;
  time: string;
  tag: string;
  impact: string;
  href: string;
  action: string;
}

export const CONTRIBUTION_CARDS: ContributionCard[] = [
  {
    title: 'Check a viral clip for a deepfake',
    time: '20 min',
    tag: 'Practice',
    impact: 'A sourced note helps the next person slow down before they share it.',
    href: '#real-or-ai',
    action: 'Practice on Real or AI',
  },
  {
    title: 'Set a family safe word for voice clones',
    time: '15 min',
    tag: 'Family',
    impact: 'A word only your household knows is a check when a call sounds like someone you love.',
    href: '#contribute',
    action: 'Use the family prompt',
  },
  {
    title: 'Test an assistant for prompt injection',
    time: '30 min',
    tag: 'Agents',
    impact: 'A short defensive test shows whether a tool will follow a hidden instruction.',
    href: '#prompts',
    action: 'Write a defensive prompt',
  },
  {
    title: 'Keep a local scam watch',
    time: 'This week',
    tag: 'Local',
    impact: 'A redacted report from your city is useful only when the personal details are gone.',
    href: '#contribution-form',
    action: 'Submit a redacted report',
  },
  {
    title: 'Teach a family member or a staff group',
    time: 'One sitting',
    tag: 'Teaching',
    impact: 'One conversation is a contribution. Say that you reported it. We do not claim we watched the session.',
    href: '#contribution-form',
    action: 'Report the session',
  },
  {
    title: 'Run a campus or club session',
    time: 'An evening',
    tag: 'Campus',
    impact: 'The kit is ready. A chapter is listed only after it is confirmed.',
    href: '#campus',
    action: 'Open the kit',
  },
  {
    title: 'Translate a warning into your language',
    time: '1 hour',
    tag: 'Language',
    impact: 'A careful translation lets someone read the tell in the language they trust.',
    href: '#contribution-form',
    action: 'Offer a translation',
  },
  {
    title: 'Add a resource or open a fork',
    time: 'An afternoon',
    tag: 'Resources',
    impact: 'A sourced link or a public fork gives the next builder a place to start.',
    href: '#resources',
    action: 'Browse the resources',
  },
  {
    title: 'Build with the public repos',
    time: 'Your pace',
    tag: 'Build',
    impact: 'Use the code for defense. Offensive practice stays inside the authorized-testing note.',
    href: '#showcase',
    action: 'Read the builds',
  },
  {
    title: 'Refer one person',
    time: '10 min',
    tag: 'Refer',
    impact: 'One person who joins the list is a real step. Do not send us their private details unasked.',
    href: '#waitlist-form',
    action: 'Share the join list',
  },
  {
    title: 'Share Scam of the day once a week',
    time: '10 min',
    tag: 'Weekly',
    impact: 'A weekly card, with its source, is a habit other people can copy.',
    href: '#scam-of-the-day',
    action: 'Open today’s card',
  },
];

export const START_THIS_WEEK = [
  { title: 'Join the list', href: '#waitlist-form', detail: 'Name and email. We write when there is something new to try.' },
  { title: 'Pass the skill check', href: '#five', detail: 'Twelve questions. A pass can earn the Member badge.' },
  { title: 'Send one sourced note', href: '#contribution-form', detail: 'A redacted report, a resource, or a warning with a public link.' },
];
