export interface OnboardingStep {
  n: number;
  title: string;
  time: string;
  instructions: string[];
  action: string;
  href: string;
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    n: 1,
    title: 'Join',
    time: '~1 min',
    instructions: [
      'Read the welcome, then leave your name and email.',
      'You get the chat invite when the channel opens.',
    ],
    action: 'Join the list',
    href: '#waitlist-form',
  },
  {
    n: 2,
    title: 'First task',
    time: '~10 min',
    instructions: [
      'Pass the skill check. That can earn the Member badge.',
      'It is the first step, not the whole contribution.',
    ],
    action: 'Start the skill check',
    href: '#five',
  },
  {
    n: 3,
    title: 'Build',
    time: 'Your pace',
    instructions: [
      'Pick a way to contribute that still matters in 2027.',
      'Use the public repos, the prompts, or a local session.',
    ],
    action: 'See ways to contribute',
    href: '#contribute',
  },
  {
    n: 4,
    title: 'Showcase',
    time: '~3 min',
    instructions: [
      'Submit the contribution for review, or a build you can share.',
      'Higher badges are issued by hand after a review.',
    ],
    action: 'Submit a contribution',
    href: '#contribution-form',
  },
];
