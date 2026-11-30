import { signCredential, signingKeyFromEnv } from '../netlify/functions/lib/badge-token.mjs';

const TIERS = ['Member', 'Contributor', 'Guardian', 'Builder'];

function flag(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : '';
}

const name = flag('--name').trim();
const tier = flag('--tier').trim();
const contribution = flag('--contribution').trim();
const origin = (flag('--origin') || 'https://deploy-preview-18--modguardai.netlify.app').replace(/\/$/, '');
const reported = flag('--reported') === 'yes';
const key = signingKeyFromEnv(process.env.BADGE_SIGNING_KEY);

if (!key) {
  console.error('Set BADGE_SIGNING_KEY. Badges are temporarily unavailable.');
  process.exit(1);
}
if (!name || name.length > 60 || !TIERS.includes(tier) || !contribution || contribution.length > 160) {
  console.error('Usage: node scripts/issue-badge.mjs --name "Ada" --tier Contributor --contribution "Added a resource" [--reported yes] [--origin https://example.org]');
  process.exit(1);
}

const issued = new Date().toISOString().slice(0, 10);
const badge = `ModGuard Community: ${tier}`;
const review = reported ? 'reported-by-member' : tier === 'Member' ? 'signed-check' : 'team-review';
const signed = signCredential({
  name,
  badge,
  tier,
  contribution,
  review,
  issued,
}, key);
const verifyUrl = `${origin}/verify?c=${encodeURIComponent(signed.token)}`;
const [year, month] = issued.split('-');
const linkedIn = `https://www.linkedin.com/profile/add?${new URLSearchParams({
  startTask: 'CERTIFICATION_NAME',
  name: badge,
  organizationName: 'ModGuard AI',
  issueYear: year,
  issueMonth: String(Number(month)),
  certUrl: verifyUrl,
  certId: signed.id,
}).toString()}`;

console.log(`id: ${signed.id}`);
console.log(`verify: ${verifyUrl}`);
console.log(`linkedin: ${linkedIn}`);
