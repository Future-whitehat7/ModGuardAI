export interface SecurityResource {
  name: string;
  url: string;
  description: string;
  category: string;
}

export const RESOURCE_CATEGORIES = [
  'Scam and phishing checks',
  'Domain and IP lookups',
  'Image and deepfake verification',
  'Breach exposure',
  'Username and social research',
  'Archives',
  'Reporting scams',
  'Learning',
] as const;

export const SECURITY_RESOURCES: SecurityResource[] = [
  { category: 'Scam and phishing checks', name: 'VirusTotal', url: 'https://www.virustotal.com/gui/home/url', description: 'Check a link or file against many public scanners.' },
  { category: 'Scam and phishing checks', name: 'urlscan', url: 'https://urlscan.io/', description: 'See what a web page loads before you open it.' },
  { category: 'Scam and phishing checks', name: 'Google Safe Browsing', url: 'https://transparencyreport.google.com/safe-browsing/search', description: 'Look up whether Google has flagged a site.' },
  { category: 'Scam and phishing checks', name: 'PhishTank', url: 'https://phishtank.org/', description: 'Search a public list of reported phishing pages.' },
  { category: 'Domain and IP lookups', name: 'ICANN Lookup', url: 'https://lookup.icann.org/', description: 'Read the public registration record for a domain.' },
  { category: 'Domain and IP lookups', name: 'crt.sh', url: 'https://crt.sh/', description: 'See public certificates issued for a domain.' },
  { category: 'Domain and IP lookups', name: 'Shodan', url: 'https://www.shodan.io/', description: 'Search public information about internet-connected hosts.' },
  { category: 'Image and deepfake verification', name: 'Google Lens', url: 'https://lens.google.com/', description: 'Search the public web for an image you already have.' },
  { category: 'Image and deepfake verification', name: 'TinEye', url: 'https://tineye.com/', description: 'Find older public copies of an image.' },
  { category: 'Image and deepfake verification', name: 'Content Credentials', url: 'https://contentcredentials.org/verify', description: 'Check whether a file carries a public content-credentials manifest.' },
  { category: 'Breach exposure', name: 'Have I Been Pwned', url: 'https://haveibeenpwned.com/', description: 'Check whether an email address appears in known public breaches.' },
  { category: 'Username and social research', name: 'WhatsMyName', url: 'https://whatsmyname.app/', description: 'See which public sites use a given username.' },
  { category: 'Archives', name: 'Wayback Machine', url: 'https://web.archive.org/', description: 'View public snapshots of a page over time.' },
  { category: 'Reporting scams', name: 'FTC ReportFraud', url: 'https://reportfraud.ftc.gov/', description: 'Report a scam to the U.S. Federal Trade Commission.' },
  { category: 'Reporting scams', name: 'FBI IC3', url: 'https://www.ic3.gov/', description: 'File an internet-crime complaint with the FBI.' },
  { category: 'Reporting scams', name: 'Action Fraud', url: 'https://www.actionfraud.police.uk/', description: 'Report fraud to the UK national reporting centre.' },
  { category: 'Learning', name: 'CISA', url: 'https://www.cisa.gov/', description: 'Read public cybersecurity guidance from the U.S. cyber agency.' },
  { category: 'Learning', name: 'OWASP', url: 'https://owasp.org/', description: 'Read free public guidance on common web security risks.' },
];

export function filterResources(query: string, category: string): SecurityResource[] {
  const needle = query.trim().toLowerCase();
  return SECURITY_RESOURCES.filter((item) => {
    if (category && item.category !== category) return false;
    if (!needle) return true;
    return `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(needle);
  });
}
