export interface DuelPair {
  id: string;
  scam: string;
  legit: string;
  flags: string;
}

/** Representative examples. Not real messages, and not named after a real company. */
export const duelPairs: DuelPair[] = [
  {
    id: 'parcel',
    scam: 'Your parcel is held at a depot. Pay the release fee at parcel-hold.example today or we send it back.',
    legit: 'Your library book is due Friday. Renew it in the library app you already installed.',
    flags: 'A fee, a deadline, and a link you did not ask for.',
  },
  {
    id: 'code',
    scam: 'This is the fraud desk. Read me the six-digit code that just arrived by text so we can stop a charge.',
    legit: 'Your power bill is ready in the account you opened with the utility. The amount is on the statement, not in this text.',
    flags: 'A caller asks for a one-time code. A real desk does not need you to read it aloud.',
  },
  {
    id: 'relative',
    scam: 'It is your cousin on a new number. I need gift cards for a bond tonight. Do not tell anyone.',
    legit: 'Practice is moved to 6pm in the same gym. Reply only if you need a ride from the coach you already know.',
    flags: 'A new number, secrecy, and gift cards.',
  },
];

export const mediumPairs: DuelPair[] = [
  {
    id: 'invoice',
    scam: 'Please pay the attached invoice today. The account number has changed. Enable editing to view it.',
    legit: 'The invoice you asked for yesterday is in the vendor portal you already use. The account number is unchanged.',
    flags: 'A changed account and a file that wants macros.',
  },
];

export const hardPairs: DuelPair[] = [
  {
    id: 'homoglyph',
    scam: 'Your session expired. Sign in at paypa1.example to keep the transfer.',
    legit: 'Your session expired. Sign in from the app you already installed. We will not text you a link.',
    flags: 'A lookalike character in the name, and a link you did not start.',
  },
];

export function secondsForLevel(level: 'easy' | 'medium' | 'hard') {
  if (level === 'hard') return 8;
  if (level === 'medium') return 12;
  return 20;
}

export function pairForLevel(day: string, level: 'easy' | 'medium' | 'hard') {
  if (level === 'hard') return hardPairs[Number(day.slice(-2)) % hardPairs.length];
  if (level === 'medium') return mediumPairs[Number(day.slice(-2)) % mediumPairs.length];
  return pairForDay(day);
}

export function pairForDay(day: string): DuelPair {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  const index = match ? Number(match[3]) % duelPairs.length : 0;
  return duelPairs[index];
}

export function votePercent(total: number | null, scamVotes: number): number | null {
  if (total === null || total <= 0) return null;
  return Math.round((scamVotes / total) * 100);
}

