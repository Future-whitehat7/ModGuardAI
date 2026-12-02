const RULES = [
  {
    id: "credential_request",
    category: "credential_theft",
    weight: 28,
    pattern: /\b(password|passcode|one[- ]time code|otp|verification code|security code|login code)\b/i,
    message: "The message references passwords or authentication codes.",
    advice: "Never share passwords or one-time codes. Open the official app or type the known website address yourself."
  },
  {
    id: "urgent_account_action",
    category: "urgency",
    weight: 15,
    pattern: /\b(account (will be|has been|is) (suspended|locked|disabled)|act now|immediately|within 24 hours|final warning|urgent action required)\b/i,
    message: "The message pressures the recipient to act quickly.",
    advice: "Pause and verify the claim through a contact method you already trust."
  },
  {
    id: "payment_pressure",
    category: "payment",
    weight: 24,
    pattern: /\b(gift cards?|wire transfer|crypto(currency)?|bitcoin|payment in advance|pay a fee to release|send money|cash app|zelle)\b/i,
    message: "The message requests or steers payment toward methods often abused in scams.",
    advice: "Do not send money or cryptocurrency until you independently verify the recipient and request."
  },
  {
    id: "investment_guarantee",
    category: "investment",
    weight: 30,
    pattern: /\b(guaranteed (returns|profit)|double your money|risk[- ]free (investment|return)|稳赚|investment opportunity)\b/i,
    message: "The message promises unusually certain or high investment returns.",
    advice: "Treat guaranteed-return claims as a major warning. Verify the firm and never invest under pressure."
  },
  {
    id: "impersonation_emergency",
    category: "impersonation",
    weight: 22,
    pattern: /\b(new number|it's me|it is me|don't tell anyone|do not tell anyone|hospital|accident|bail|stranded)\b/i,
    message: "The message uses an emergency, secrecy, or new-number scenario associated with impersonation scams.",
    advice: "Contact the person using a number you already have. Ask a question only they would know."
  },
  {
    id: "remote_access",
    category: "remote_access",
    weight: 25,
    pattern: /\b(install (this|the) app|remote access|screen share|anydesk|teamviewer|quick assist)\b/i,
    message: "The message asks for remote access or screen sharing.",
    advice: "Do not install remote-access software or share your screen at the request of an unsolicited contact."
  },
  {
    id: "personal_data",
    category: "personal_data",
    weight: 22,
    pattern: /\b(social security number|ssn|date of birth|bank details|card number|cvv|routing number)\b/i,
    message: "The message asks for sensitive identity or financial information.",
    advice: "Do not send sensitive information in response to an unsolicited message. Contact the organization independently."
  }
];

const SHORTENERS = new Set([
  "bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "rb.gy", "shorturl.at",
  "ow.ly", "buff.ly", "rebrand.ly", "lnkd.in"
]);

const SUSPICIOUS_TLDS = new Set([
  "click", "support", "top", "xyz", "work", "live", "buzz", "monster"
]);

const BRAND_DOMAINS = {
  paypal: ["paypal.com"],
  apple: ["apple.com"],
  amazon: ["amazon.com", "amazon.co.uk"],
  microsoft: ["microsoft.com", "live.com", "office.com"],
  google: ["google.com", "google.co.uk"],
  netflix: ["netflix.com"],
  chase: ["chase.com"],
  usps: ["usps.com"],
  fedex: ["fedex.com"],
  coinbase: ["coinbase.com"]
};

function normalizeUrl(value) {
  if (typeof value !== "string") return null;
  let candidate = value.trim();
  if (!candidate) return null;
  candidate = candidate.replace(/^[<(\[]+|[>)\],.!?;:]+$/g, "");
  candidate = candidate.replace(/^hxxps:/i, "https:").replace(/^hxxp:/i, "http:");
  candidate = candidate.replace(/\[\.\]|\(\.\)|\s+\.\s+/g, ".");
  if (!/^https?:\/\//i.test(candidate)) candidate = "https://" + candidate;
  try {
    const parsed = new URL(candidate);
    if (!["http:", "https:"].includes(parsed.protocol)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractUrls(text) {
  const matches = String(text || "").match(/(?:https?:\/\/|hxxps?:\/\/|www\.)[^\s<>"']+|(?:[a-z0-9-]+\.)+(?:com|net|org|co|io|ai|gov|edu|info|biz|xyz|top|click|support|live)(?:\/[^\s<>"']*)?/gi) || [];
  return [...new Set(matches)];
}

function scoreToVerdict(score, hasKnownMaliciousMatch) {
  if (hasKnownMaliciousMatch) return "Confirmed malicious";
  if (score >= 70) return "High risk";
  if (score >= 40) return "Suspicious";
  if (score < 15) return "No known threat detected";
  return "Insufficient evidence";
}

function analyzeUrl(raw) {
  const parsed = normalizeUrl(raw);
  if (!parsed) {
    return {
      input: String(raw),
      host: null,
      findings: [{
        id: "invalid_url",
        category: "url",
        severity: "info",
        message: "The supplied URL could not be parsed. No network request was made."
      }],
      score: 0
    };
  }

  const host = parsed.hostname.toLowerCase().replace(/\.$/, "");
  const findings = [];
  const add = (id, category, severity, message, weight) => {
    findings.push({ id, category, severity, message });
    return weight;
  };

  let score = 0;
  if (parsed.protocol !== "https:") {
    score += add("no_https", "transport", "low", "The link does not use HTTPS.", 8);
  }
  if (SHORTENERS.has(host)) {
    score += add("shortened_url", "url_obfuscation", "medium", "A URL shortener hides the final destination.", 22);
  }
  const tld = host.split(".").pop();
  if (SUSPICIOUS_TLDS.has(tld)) {
    score += add("uncommon_tld", "domain", "low", "The domain uses an extension frequently seen in disposable or deceptive domains. This alone does not prove maliciousness.", 8);
  }
  if (host.includes("xn--")) {
    score += add("punycode_domain", "domain", "medium", "The domain uses internationalized encoding. Check carefully for lookalike characters.", 18);
  }
  if (parsed.username || parsed.password) {
    score += add("embedded_credentials", "url_obfuscation", "high", "The URL contains embedded user information before the host.", 28);
  }
  if (parsed.hostname !== parsed.hostname.toLowerCase() || /%[0-9a-f]{2}/i.test(parsed.hostname)) {
    score += add("encoded_or_mixed_host", "domain", "medium", "The hostname contains unusual encoding or mixed formatting.", 12);
  }

  for (const [brand, officialDomains] of Object.entries(BRAND_DOMAINS)) {
    const mentionsBrand = host.split(".").some(label => label.includes(brand));
    const isOfficial = officialDomains.some(domain => host === domain || host.endsWith("." + domain));
    if (mentionsBrand && !isOfficial) {
      score += add("brand_lookalike", "brand_impersonation", "high", "The hostname contains the name of " + brand + " but is not on the built-in list of its official domains.", 35);
      break;
    }
  }

  const labels = host.split(".");
  if (labels.length >= 5) {
    score += add("deep_subdomain", "domain", "low", "The hostname has several subdomain levels. Verify the registered domain carefully.", 8);
  }
  if (parsed.port && !["80", "443"].includes(parsed.port)) {
    score += add("unusual_port", "url", "medium", "The URL uses a non-standard web port.", 12);
  }

  return { input: String(raw), normalized: parsed.toString(), host, findings, score: Math.min(score, 100) };
}

export function analyzeScamCheck(input = {}) {
  const message = typeof input.message === "string" ? input.message.slice(0, 12000) : "";
  const suppliedUrls = Array.isArray(input.urls) ? input.urls : [];
  const urls = [...new Set([...suppliedUrls, ...extractUrls(message)].filter(value => typeof value === "string"))].slice(0, 20);

  const findings = [];
  let score = 0;
  for (const rule of RULES) {
    if (rule.pattern.test(message)) {
      score += rule.weight;
      findings.push({
        id: rule.id,
        category: rule.category,
        severity: rule.weight >= 25 ? "high" : "medium",
        message: rule.message,
        advice: rule.advice
      });
    }
  }

  const urlResults = urls.map(analyzeUrl);
  for (const result of urlResults) {
    for (const finding of result.findings) {
      findings.push({ ...finding, url: result.input });
    }
    score += result.score;
  }

  // Correlated signals are capped so repeated links or phrases do not inflate risk without limit.
  score = Math.min(score, 100);
  const hasKnownMaliciousMatch = input.threatIntel?.trustedMatch === true;
  const verdict = scoreToVerdict(score, hasKnownMaliciousMatch);

  const summary = {
    "Confirmed malicious": "A trusted threat-intelligence source matched this indicator.",
    "High risk": "Multiple or high-severity warning signs were detected. Treat this as unsafe until independently verified.",
    "Suspicious": "One or more warning signs were detected. Verify the sender and destination independently.",
    "Insufficient evidence": "The available signals are not strong enough to reach a reliable conclusion.",
    "No known threat detected": "No matching warning signs were detected by this version of ScamCheck. This is not a guarantee of safety."
  }[verdict];

  return {
    verdict,
    riskScore: score,
    confidence: null,
    summary,
    findings,
    urls: urlResults,
    engine: "scamcheck-rules-v1",
    limitations: [
      "This version uses local rules only and makes no network requests.",
      "No warning signs does not prove a message or website is safe.",
      "Threat-intelligence matching is not connected in this prototype."
    ]
  };
}

export const scamCheckRules = RULES.map(({ id, category, weight }) => ({ id, category, weight }));
