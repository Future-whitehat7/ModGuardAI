export function reviewNote(review?: string) {
  if (review === 'reported-by-member') return 'Reported by the member. ModGuard has not verified this action.';
  if (review === 'team-review') return 'Reviewed by the ModGuard team before this badge was issued.';
  if (review === 'signed-check') return 'Checked automatically from the skill-check score.';
  return 'A ModGuard skill badge, not an accredited certification.';
}
