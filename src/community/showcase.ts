export interface ShowcaseRepo {
  name: string;
  url: string;
  description: string;
  license: string;
  parent: string;
  parentUrl: string;
  authors: string;
  authorizedOnly: boolean;
}

/** Facts read from the public GitHub API on 2026-11-30. No stars or user counts. */
export const SHOWCASE_REPOS: ShowcaseRepo[] = [
  {
    name: 'Cybersecurity-Projects',
    url: 'https://github.com/Future-whitehat7/Cybersecurity-Projects',
    description: 'Hands-on cybersecurity projects with source code, arranged from first exercises through advanced ones.',
    license: 'AGPL-3.0',
    parent: 'CarterPerez-dev/Cybersecurity-Projects',
    parentUrl: 'https://github.com/CarterPerez-dev/Cybersecurity-Projects',
    authors: 'the maintainers of CarterPerez-dev/Cybersecurity-Projects',
    authorizedOnly: false,
  },
  {
    name: 'flowsint-cybersecurity-',
    url: 'https://github.com/Future-whitehat7/flowsint-cybersecurity-',
    description: 'An open-source tool for exploring OSINT findings as a graph, written for ethical investigation.',
    license: 'Apache-2.0',
    parent: 'reconurge/flowsint',
    parentUrl: 'https://github.com/reconurge/flowsint',
    authors: 'the maintainers of reconurge/flowsint',
    authorizedOnly: false,
  },
  {
    name: 'Anthropic-Cybersecurity-Skills',
    url: 'https://github.com/Future-whitehat7/Anthropic-Cybersecurity-Skills',
    description: 'A community library of cybersecurity task write-ups for AI agents. The README says it is not an Anthropic product.',
    license: 'Apache-2.0',
    parent: 'mukul975/Anthropic-Cybersecurity-Skills',
    parentUrl: 'https://github.com/mukul975/Anthropic-Cybersecurity-Skills',
    authors: 'the maintainers of mukul975/Anthropic-Cybersecurity-Skills',
    authorizedOnly: true,
  },
  {
    name: 'AI-Cybersecurity-tool',
    url: 'https://github.com/Future-whitehat7/AI-Cybersecurity-tool',
    description: 'A menu of existing reconnaissance and testing tools, with an assistant that suggests a command.',
    license: 'MIT',
    parent: 'Z4nzu/hackingtool',
    parentUrl: 'https://github.com/Z4nzu/hackingtool',
    authors: 'the maintainers of Z4nzu/hackingtool',
    authorizedOnly: true,
  },
  {
    name: 'Ai-Cybersecurity-plugin',
    url: 'https://github.com/Future-whitehat7/Ai-Cybersecurity-plugin',
    description: 'A plugin wrapper around the Z4nzu/hackingtool collection so an assistant can suggest those tools.',
    license: 'No license file',
    parent: 'AKCodez/hackingtool-plugin',
    parentUrl: 'https://github.com/AKCodez/hackingtool-plugin',
    authors: 'the maintainers of AKCodez/hackingtool-plugin',
    authorizedOnly: true,
  },
  {
    name: 'cyber-security-llm-agents',
    url: 'https://github.com/Future-whitehat7/cyber-security-llm-agents',
    description: 'Example agents for everyday cyber security tasks, built on AutoGen.',
    license: 'No license file',
    parent: 'NVISOsecurity/cyber-security-llm-agents',
    parentUrl: 'https://github.com/NVISOsecurity/cyber-security-llm-agents',
    authors: 'the maintainers of NVISOsecurity/cyber-security-llm-agents',
    authorizedOnly: false,
  },
  {
    name: 'deep-eye-pentest-',
    url: 'https://github.com/Future-whitehat7/deep-eye-pentest-',
    description: 'A penetration-testing helper that asks several AI providers for payloads and writes a report.',
    license: 'MIT',
    parent: 'zakirkun/deep-eye',
    parentUrl: 'https://github.com/zakirkun/deep-eye',
    authors: 'Deep Eye Security, named in the upstream license file',
    authorizedOnly: true,
  },
  {
    name: 'pentestAgent',
    url: 'https://github.com/Future-whitehat7/pentestAgent',
    description: 'A fork of PentAGI, an agent system aimed at penetration-testing tasks.',
    license: 'MIT',
    parent: 'vxcontrol/pentagi',
    parentUrl: 'https://github.com/vxcontrol/pentagi',
    authors: 'the maintainers of vxcontrol/pentagi',
    authorizedOnly: true,
  },
];

export const AUTHORIZED_TESTING = 'Authorized testing only: use only on systems you own or have written permission to test.';
