const links = [
  { href: '#welcome', label: 'Welcome' },
  { href: '#badges', label: 'Badges' },
  { href: '#contribute', label: 'Contribute' },
  { href: '#onboarding', label: 'Start' },
  { href: '#five', label: 'Skill check' },
  { href: '#play', label: 'Play' },
  { href: '#prompts', label: 'Prompts' },
  { href: '#resources', label: 'Resources' },
  { href: '#showcase', label: 'Builds' },
  { href: '#mission', label: 'Mission' },
  { href: '#campus', label: 'Chapters' },
  { href: '#readiness', label: 'Readiness' },
  { href: '#next', label: 'Join the list' },
];

export function SectionNav() {
  return (
    <nav className="section-nav" aria-label="On this page">
      {links.map((link) => (
        <a key={link.href} href={link.href}>{link.label}</a>
      ))}
    </nav>
  );
}
