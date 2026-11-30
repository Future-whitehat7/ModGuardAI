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
    time: 'About a minute',
    instructions: [
      'Enter your name and email in the list below.',
      'You get the chat invite when the channel opens.',
    ],
    action: 'Join the list',
    href: '#waitlist-form',
  },
  {
    n: 2,
    title: 'First task',
    time: 'About 5 minutes',
    instructions: [
      'Open the practice examples.',
      'Label one example.',
      'Take your card.',
    ],
    action: 'Start the example',
    href: '#five',
  },
  {
    n: 3,
    title: 'Build',
    time: 'The time the build needs',
    instructions: [
      'Pick a project from Build and showcase, or start your own.',
      'Use the resource list and the prompt generator.',
      'A 24, 48, or 72 hour sprint is there if you want a window.',
    ],
    action: 'See the builds',
    href: '#showcase',
  },
  {
    n: 4,
    title: 'Showcase',
    time: 'A few minutes to send it',
    instructions: [
      'Submit your build through the form.',
      'Approved builds are featured with credit.',
    ],
    action: 'Submit your build',
    href: '#partner-form',
  },
];
