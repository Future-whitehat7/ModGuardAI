export interface SecurityResource {
  name: string;
  url: string;
  useFor: string;
  category: string;
  access: 'Free' | 'Free to check';
}

export const RESOURCE_CATEGORIES = [
  'Check a scam or a link',
  'Look up a domain or host',
  'Check an image or a file',
  'See if an email was in a breach',
  'Usernames and old pages',
  'Report what happened',
  'National and regional cyber centres',
  'Learn the basics',
] as const;

export const SECURITY_RESOURCES: SecurityResource[] = [
  { category: 'Check a scam or a link', name: 'VirusTotal', url: 'https://www.virustotal.com/gui/home/url', useFor: 'Check a link or file against many public scanners.', access: 'Free to check' },
  { category: 'Check a scam or a link', name: 'urlscan', url: 'https://urlscan.io/', useFor: 'See what a web page loads before you open it.', access: 'Free' },
  { category: 'Check a scam or a link', name: 'Google Safe Browsing', url: 'https://transparencyreport.google.com/safe-browsing/search', useFor: 'Look up whether Google has flagged a site.', access: 'Free' },
  { category: 'Check a scam or a link', name: 'PhishTank', url: 'https://phishtank.org/', useFor: 'Search a public list of reported phishing pages.', access: 'Free' },
  { category: 'Check a scam or a link', name: 'URLhaus', url: 'https://urlhaus.abuse.ch/', useFor: 'Look up a link that has been reported for malware.', access: 'Free' },
  { category: 'Look up a domain or host', name: 'ICANN Lookup', url: 'https://lookup.icann.org/', useFor: 'Read the public registration record for a domain.', access: 'Free' },
  { category: 'Look up a domain or host', name: 'crt.sh', url: 'https://crt.sh/', useFor: 'See public certificates issued for a domain.', access: 'Free' },
  { category: 'Look up a domain or host', name: 'SSL Labs', url: 'https://www.ssllabs.com/ssltest/', useFor: 'Review the public TLS setup of a website.', access: 'Free' },
  { category: 'Look up a domain or host', name: 'Cisco Talos', url: 'https://talosintelligence.com/', useFor: 'Look up a public reputation note for a domain or address.', access: 'Free' },
  { category: 'Check an image or a file', name: 'Google Lens', url: 'https://lens.google.com/', useFor: 'Search the public web for an image you already have.', access: 'Free' },
  { category: 'Check an image or a file', name: 'FotoForensics', url: 'https://fotoforensics.com/', useFor: 'Look for compression clues in a still photo.', access: 'Free' },
  { category: 'Check an image or a file', name: 'Forensically', url: 'https://29a.ch/photo-forensics/', useFor: 'Inspect a photo in the browser for editing clues.', access: 'Free' },
  { category: 'Check an image or a file', name: 'Content Credentials', url: 'https://contentcredentials.org/verify', useFor: 'Check whether a file carries a public content-credentials manifest.', access: 'Free' },
  { category: 'Check an image or a file', name: 'MalwareBazaar', url: 'https://bazaar.abuse.ch/', useFor: 'Look up a file hash in a public malware sample list.', access: 'Free' },
  { category: 'Check an image or a file', name: 'Hybrid Analysis', url: 'https://www.hybrid-analysis.com/', useFor: 'Read a public report for a file you are allowed to submit.', access: 'Free to check' },
  { category: 'See if an email was in a breach', name: 'Have I Been Pwned', url: 'https://haveibeenpwned.com/', useFor: 'Check whether an email address appears in known public breaches.', access: 'Free to check' },
  { category: 'Usernames and old pages', name: 'WhatsMyName', url: 'https://whatsmyname.app/', useFor: 'See which public sites use a given username.', access: 'Free' },
  { category: 'Usernames and old pages', name: 'Wayback Machine', url: 'https://web.archive.org/', useFor: 'View public snapshots of a page over time.', access: 'Free' },
  { category: 'Usernames and old pages', name: 'AlienVault OTX', url: 'https://otx.alienvault.com/', useFor: 'Read public threat notes shared by other researchers.', access: 'Free' },
  { category: 'Report what happened', name: 'FTC ReportFraud', url: 'https://reportfraud.ftc.gov/', useFor: 'Report a scam to the U.S. Federal Trade Commission.', access: 'Free' },
  { category: 'Report what happened', name: 'FBI IC3', url: 'https://www.ic3.gov/', useFor: 'File an internet-crime complaint with the FBI.', access: 'Free' },
  { category: 'Report what happened', name: 'NCSC scam reporting', url: 'https://www.ncsc.gov.uk/section/about-this-website/report-scam-website', useFor: 'Report a scam website to the UK National Cyber Security Centre.', access: 'Free' },
  { category: 'National and regional cyber centres', name: 'UK NCSC', url: 'https://www.ncsc.gov.uk/', useFor: 'Read public cyber guidance from the UK.', access: 'Free' },
  { category: 'National and regional cyber centres', name: 'Canada CCCS', url: 'https://www.cyber.gc.ca/en', useFor: 'Read public cyber guidance from Canada.', access: 'Free' },
  { category: 'National and regional cyber centres', name: 'Singapore CSA', url: 'https://www.csa.gov.sg/', useFor: 'Read public cyber guidance from Singapore.', access: 'Free' },
  { category: 'National and regional cyber centres', name: 'EU ENISA', url: 'https://www.enisa.europa.eu/', useFor: 'Read public cyber guidance from the EU agency.', access: 'Free' },
  { category: 'National and regional cyber centres', name: 'Saudi NCA', url: 'https://nca.gov.sa/en', useFor: 'Read public cyber guidance from Saudi Arabia.', access: 'Free' },
  { category: 'National and regional cyber centres', name: 'CERT-In', url: 'https://www.cert-in.org.in/', useFor: 'Read public advisories from India.', access: 'Free' },
  { category: 'National and regional cyber centres', name: 'JPCERT/CC', url: 'https://www.jpcert.or.jp/english/', useFor: 'Read public advisories from Japan.', access: 'Free' },
  { category: 'National and regional cyber centres', name: 'CERT.br', url: 'https://www.cert.br/', useFor: 'Read public advisories from Brazil.', access: 'Free' },
  { category: 'National and regional cyber centres', name: 'ANSSI', url: 'https://www.ssi.gouv.fr/', useFor: 'Read public cyber guidance from France.', access: 'Free' },
  { category: 'National and regional cyber centres', name: 'CERT NZ', url: 'https://www.cert.govt.nz/', useFor: 'Read public advisories from New Zealand.', access: 'Free' },
  { category: 'National and regional cyber centres', name: 'KE-CIRT/CC', url: 'https://www.ke-cirt.go.ke/', useFor: 'Read public advisories from Kenya.', access: 'Free' },
  { category: 'National and regional cyber centres', name: 'FIRST', url: 'https://www.first.org/', useFor: 'Find the public forum of national and company response teams.', access: 'Free' },
  { category: 'Learn the basics', name: 'OWASP', url: 'https://owasp.org/', useFor: 'Read free public guidance on common web security risks.', access: 'Free' },
  { category: 'Learn the basics', name: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/', useFor: 'Read the public list of the most common web risks.', access: 'Free' },
  { category: 'Learn the basics', name: 'MITRE ATT&CK', url: 'https://attack.mitre.org/', useFor: 'Look up publicly documented attacker techniques and defenses.', access: 'Free' },
  { category: 'Learn the basics', name: 'MDN Web Security', url: 'https://developer.mozilla.org/en-US/docs/Web/Security', useFor: 'Read a plain public introduction to web security.', access: 'Free' },
];

export function filterResources(query: string, category: string): SecurityResource[] {
  const needle = query.trim().toLowerCase();
  return SECURITY_RESOURCES.filter((item) => {
    if (category && item.category !== category) return false;
    if (!needle) return true;
    return `${item.name} ${item.useFor} ${item.category}`.toLowerCase().includes(needle);
  });
}

export function resourcesByCategory(items: SecurityResource[]) {
  return RESOURCE_CATEGORIES.map((category) => ({
    category,
    items: items.filter((item) => item.category === category),
  })).filter((group) => group.items.length > 0);
}
