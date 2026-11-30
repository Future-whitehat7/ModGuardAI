export interface ScamStory {
  id: string;
  region: string;
  type: string;
  summary: string;
  flags: string[];
  action: string;
  sourceName: string;
  sourceUrl: string;
}

/** Public guidance pages checked from this environment. Summaries describe the guide, not a private victim. */
export const scamStories: ScamStory[] = [
  {
    id: 'uk-phish',
    region: 'United Kingdom',
    type: 'Phishing',
    summary: 'The UK National Cyber Security Centre explains phishing messages that pretend to be a delivery, a bank, or a government office and push a fake sign-in.',
    flags: ['A surprise link', 'A copied logo', 'Pressure to sign in now', 'A domain you do not already use'],
    action: 'Do not sign in from the message. Open the service from a bookmark or an app you already have.',
    sourceName: 'UK NCSC',
    sourceUrl: 'https://www.ncsc.gov.uk/collection/phishing-scams',
  },
  {
    id: 'ca-phish',
    region: 'Canada',
    type: 'Phishing',
    summary: 'The Canadian Anti-Fraud Centre describes phishing that asks you to click, call, or give information to someone pretending to be a trusted organization.',
    flags: ['An unexpected request for personal details', 'A link you did not ask for', 'A threat of a closed account'],
    action: 'Contact the organization on a number you look up yourself.',
    sourceName: 'Canadian Anti-Fraud Centre',
    sourceUrl: 'https://antifraudcentre-centreantifraude.ca/scams-fraudes/phishing-hameconnage-eng.htm',
  },
  {
    id: 'ca-mail',
    region: 'Canada',
    type: 'Malicious email',
    summary: 'The Canadian Centre for Cyber Security publishes how to spot a malicious email before you open a link or an attachment.',
    flags: ['An attachment you were not expecting', 'A sender address that is slightly off', 'A request to turn off security checks'],
    action: 'Do not open the attachment. Report it through the channel your organization already uses.',
    sourceName: 'Canadian Centre for Cyber Security',
    sourceUrl: 'https://www.cyber.gc.ca/en/guidance/spotting-malicious-email-messages-itsap00100',
  },
  {
    id: 'us-common',
    region: 'United States',
    type: 'Imposter and prize scams',
    summary: 'USA.gov lists common frauds, including people who pretend to be the government and messages that say you have won a prize you never entered.',
    flags: ['A prize you did not enter', 'A demand to pay a fee first', 'A government threat on a surprise call'],
    action: 'Stop. Look up the agency yourself. Do not pay a fee to collect a prize.',
    sourceName: 'USA.gov',
    sourceUrl: 'https://www.usa.gov/common-scams-frauds',
  },
  {
    id: 'us-ic3',
    region: 'United States',
    type: 'Internet crime',
    summary: 'The FBI Internet Crime Complaint Center is the public place to report internet crime, including fraud that starts online and asks for money.',
    flags: ['Payment by gift card or crypto', 'A stranger who will not meet', 'Pressure to keep it secret'],
    action: 'Keep the messages and file a report at IC3. Do not send more money.',
    sourceName: 'FBI IC3',
    sourceUrl: 'https://www.ic3.gov/',
  },
  {
    id: 'eu-europol',
    region: 'European Union',
    type: 'Cybercrime',
    summary: 'Europol’s cybercrime pages describe crime that uses the internet to steal money or access, including fraud that spreads across countries.',
    flags: ['A story that only works if you pay quickly', 'A site you reached from an ad', 'No way to reach a real company'],
    action: 'Do not pay from the ad. Use a national police or consumer report line you already know.',
    sourceName: 'Europol',
    sourceUrl: 'https://www.europol.europa.eu/crime-areas/cybercrime',
  },
  {
    id: 'eu-enisa',
    region: 'European Union',
    type: 'Threat landscape',
    summary: 'ENISA’s threat landscape reports describe the cyber threats European organizations are seeing, including phishing and fraud that rides on current events.',
    flags: ['A message tied to a news event', 'A login you did not start', 'A file from outside your normal tools'],
    action: 'Treat event-themed messages as unverified until you check the organization directly.',
    sourceName: 'ENISA',
    sourceUrl: 'https://www.enisa.europa.eu/publications/enisa-threat-landscape-2024',
  },
  {
    id: 'sg-alert',
    region: 'Singapore',
    type: 'Scam alerts',
    summary: 'ScamAlert Singapore publishes scam types so people can recognize a lure before they transfer money or share a code.',
    flags: ['A code sent by text', 'A request to move money to a “safe” account', 'A caller who will not let you hang up'],
    action: 'Hang up. Check ScamAlert or the organization on a number you find yourself.',
    sourceName: 'ScamAlert',
    sourceUrl: 'https://www.scamalert.sg/',
  },
  {
    id: 'sg-csa',
    region: 'Singapore',
    type: 'Cyber alerts',
    summary: 'The Cyber Security Agency of Singapore publishes alerts and advisories about threats that are being used against people and organizations there.',
    flags: ['An alert you cannot find on the official site', 'A link that does not match the agency’s domain', 'A demand to install software'],
    action: 'Read alerts on csa.gov.sg. Do not install software from a message.',
    sourceName: 'Cyber Security Agency of Singapore',
    sourceUrl: 'https://www.csa.gov.sg/alerts-advisories/alerts',
  },
  {
    id: 'sa-nca',
    region: 'Saudi Arabia',
    type: 'Awareness guidance',
    summary: 'The National Cybersecurity Authority publishes awareness material so people can recognize online fraud and protect their accounts.',
    flags: ['A message in a language or style the agency does not use', 'A request for a password', 'A shortened link'],
    action: 'Open guidance on nca.gov.sa. Never send a password or a one-time code.',
    sourceName: 'National Cybersecurity Authority',
    sourceUrl: 'https://nca.gov.sa/en/awareness',
  },
  {
    id: 'in-cert',
    region: 'India',
    type: 'Advisories',
    summary: 'CERT-In publishes advisories about vulnerabilities and threats affecting people and organizations in India.',
    flags: ['A “security update” that is not from a vendor you already use', 'An attachment named like a notice', 'A request for remote access'],
    action: 'Check advisories on cert-in.org.in before you install anything from an email.',
    sourceName: 'CERT-In',
    sourceUrl: 'https://www.cert-in.org.in/',
  },
  {
    id: 'br-phish',
    region: 'Brazil',
    type: 'Phishing',
    summary: 'CERT.br publishes a phishing paper that explains how fake pages collect passwords and how to recognize them.',
    flags: ['A login page you reached from a message', 'A missing or wrong lock in the address bar', 'A form that asks for more than a normal login'],
    action: 'Type the site yourself. Do not log in from the message.',
    sourceName: 'CERT.br',
    sourceUrl: 'https://www.cert.br/docs/whitepapers/phishing/',
  },
  {
    id: 'ke-cirt',
    region: 'Kenya',
    type: 'Incident response',
    summary: 'KE-CIRT/CC is Kenya’s national response team and publishes guidance when cyber incidents and fraud campaigns affect the country.',
    flags: ['A payment request that skips the usual process', 'A lookalike of a local service', 'Pressure to keep the message private'],
    action: 'Use the guidance on ke-cirt.go.ke and report through the official channel.',
    sourceName: 'KE-CIRT/CC',
    sourceUrl: 'https://www.ke-cirt.go.ke/',
  },
  {
    id: 'fr-anssi',
    region: 'France',
    type: 'Cyber guidance',
    summary: 'ANSSI publishes guidance for recognizing and reporting cyber threats that target people and organizations in France.',
    flags: ['A message that claims to be ANSSI but is not on ssi.gouv.fr', 'An urgent password reset', 'An invoice you cannot match'],
    action: 'Check ssi.gouv.fr. Do not reset a password from an email link.',
    sourceName: 'ANSSI',
    sourceUrl: 'https://www.ssi.gouv.fr/',
  },
  {
    id: 'nz-scamwatch',
    region: 'New Zealand',
    type: 'Scams',
    summary: 'New Zealand Consumer Protection explains that scammers ask for personal or financial details, often while pretending to be a local company, a bank, or a government office.',
    flags: ['An unexpected contact', 'A request for personal or financial details', 'A story that the sender is a local bank or agency', 'Pressure to send money that will leave the country'],
    action: 'Stop and check the organisation yourself. Report it through Scamwatch if money or details already moved.',
    sourceName: 'Consumer Protection, Scamwatch',
    sourceUrl: 'https://www.consumerprotection.govt.nz/general-help/scamwatch',
  },
  {
    id: 'jp-jpcert',
    region: 'Japan',
    type: 'Alerts',
    summary: 'JPCERT/CC publishes English alerts about threats affecting systems and the people who use them in Japan.',
    flags: ['A security notice that is not on jpcert.or.jp', 'An unexpected software update', 'A link that asks for credentials'],
    action: 'Match the alert on the JPCERT site. Ignore copies that arrive only by message.',
    sourceName: 'JPCERT/CC',
    sourceUrl: 'https://www.jpcert.or.jp/english/',
  },
];

export function storyForDay(day: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  const index = match ? Number(match[3]) % scamStories.length : 0;
  return { index, story: scamStories[index] };
}
