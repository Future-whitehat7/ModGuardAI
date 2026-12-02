import { analyzeScamCheck } from "../src/risk-engine.mjs";

// Pure view model: no DOM, no network, no storage. Testable in Node.
export const VERDICT_CLASS = {
  "Confirmed malicious": "verdict-confirmed",
  "High risk": "verdict-high",
  "Suspicious": "verdict-suspicious",
  "Insufficient evidence": "verdict-insufficient",
  "No known threat detected": "verdict-none",
};

export const EXAMPLES = [
  {
    label: "Legitimate message",
    message: "Are we still meeting for lunch tomorrow? Let me know what time works for you.",
    url: "",
  },
  {
    label: "Phishing: credential + urgency",
    message: "Urgent action required. Your account will be suspended within 24 hours. Verify your account and send your one-time code now.",
    url: "",
  },
  {
    label: "Payment pressure",
    message: "Send the payment using gift cards today or your order will be cancelled.",
    url: "",
  },
  {
    label: "Impersonation emergency",
    message: "Hi Mum, it's me, I have a new number. I was in an accident and need money urgently. Don't tell anyone.",
    url: "",
  },
  {
    label: "Brand lookalike link",
    message: "Your PayPal account needs verification.",
    url: "https://paypal-login-security.example.com",
  },
  {
    label: "Shortened link",
    message: "Track your delivery here:",
    url: "https://bit.ly/abc123",
  },
  {
    label: "Ambiguous: unusual TLD only",
    message: "Check out my new project:",
    url: "https://my-new-project.xyz",
  },
  {
    label: "Investment guarantee",
    message: "Exclusive investment opportunity — guaranteed returns and double your money in 30 days. Risk-free investment, act now.",
    url: "",
  },
  {
    label: "Fake support: remote access",
    message: "This is Microsoft support. Your computer has a virus. Install this app and let us take remote access to your screen share now.",
    url: "",
  },
];

export function buildViewModel(input = {}) {
  const result = analyzeScamCheck({
    message: typeof input.message === "string" ? input.message : "",
    urls: typeof input.url === "string" && input.url.trim()
      ? [input.url.trim()]
      : [],
  });
  const steps = [];
  for (const finding of result.findings) {
    if (finding.advice && !steps.includes(finding.advice)) steps.push(finding.advice);
  }
  steps.push("Verify the sender and any link through a contact method you already trust — never through a link or number in the message itself.");
  steps.push("If you already shared a password, code, or payment, contact your bank and the real organisation immediately and change the affected credentials.");
  return { ...result, steps, verdictClass: VERDICT_CLASS[result.verdict] || "" };
}

function el(id) { return document.getElementById(id); }

function animateScore(target) {
  const scoreEl = el("score");
  const fillEl = el("score-fill");
  const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  fillEl.className = "score-fill " + (target >= 70 ? "sev-high" : target >= 40 ? "sev-medium" : target < 15 ? "sev-none" : "");
  fillEl.style.width = `${Math.max(0, Math.min(100, target))}%`;
  if (reduce) { scoreEl.textContent = String(target); return; }
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - start) / 700);
    scoreEl.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function render(view) {
  const section = el("result");
  section.hidden = false;
  const verdictEl = el("verdict");
  verdictEl.textContent = view.verdict;
  verdictEl.className = view.verdictClass;
  el("summary").textContent = view.summary;
  el("evidence-note").textContent = view.findings.length > 0
    ? `${view.findings.length} warning sign${view.findings.length === 1 ? "" : "s"} detected by the local rules. Expand each one to see why it appeared.`
    : "No warning signs detected — this is not a guarantee of safety.";
  animateScore(view.riskScore);

  const findingsEl = el("findings");
  findingsEl.innerHTML = "";
  el("no-findings").hidden = view.findings.length > 0;
  for (const f of view.findings) {
    const details = document.createElement("details");
    details.className = `sev-${f.severity || "medium"}`;
    const summary = document.createElement("summary");
    summary.textContent = f.message;
    const tag = document.createElement("p");
    tag.className = "tag";
    tag.textContent = `${f.category} · ${f.severity || "medium"} severity · rule: ${f.id}`;
    details.append(summary, tag);
    if (f.url) {
      const ref = document.createElement("p");
      ref.className = "url-ref";
      ref.textContent = `Link: ${f.url}`;
      details.append(ref);
    }
    if (f.advice) {
      const advice = document.createElement("p");
      advice.className = "advice";
      advice.textContent = f.advice;
      details.append(advice);
    }
    findingsEl.append(details);
  }

  const urlsEl = el("urls");
  urlsEl.innerHTML = "";
  el("no-urls").hidden = view.urls.length > 0;
  for (const u of view.urls) {
    const li = document.createElement("li");
    const code = document.createElement("code");
    code.textContent = u.normalized || u.input;
    const host = document.createElement("p");
    host.textContent = u.host ? `Host: ${u.host}` : "This link could not be parsed. No network request was made.";
    li.append(code, host);
    for (const f of u.findings) {
      const p = document.createElement("p");
      p.textContent = `• ${f.message}`;
      li.append(p);
    }
    urlsEl.append(li);
  }

  const stepsEl = el("steps");
  stepsEl.innerHTML = "";
  for (const step of view.steps) {
    const li = document.createElement("li");
    li.textContent = step;
    stepsEl.append(li);
  }

  const limitsEl = el("limitations-list");
  limitsEl.innerHTML = "";
  for (const item of view.limitations) {
    const li = document.createElement("li");
    li.textContent = item;
    limitsEl.append(li);
  }
  section.scrollIntoView({ behavior: "smooth", block: "start" });
}

if (typeof document !== "undefined") {
  const messageEl = el("message");
  const urlEl = el("url");
  const countEl = el("message-count");
  const updateCount = () => { countEl.textContent = String(messageEl.value.length); };
  messageEl.addEventListener("input", updateCount);

  const buttonsEl = el("example-buttons");
  for (const example of EXAMPLES) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = example.label;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      for (const b of buttonsEl.querySelectorAll("button")) b.setAttribute("aria-pressed", "false");
      button.setAttribute("aria-pressed", "true");
      messageEl.value = example.message;
      urlEl.value = example.url;
      updateCount();
      runAnalysis();
    });
    buttonsEl.append(button);
  }

  const analyzeBtn = el("analyze");
  const runAnalysis = () => {
    analyzeBtn.disabled = true;
    analyzeBtn.classList.add("loading");
    analyzeBtn.querySelector(".btn-label").textContent = "Analysing…";
    // One frame so the loading state paints before the (instant) local analysis renders.
    requestAnimationFrame(() => {
      setTimeout(() => {
        render(buildViewModel({ message: messageEl.value, url: urlEl.value }));
        analyzeBtn.disabled = false;
        analyzeBtn.classList.remove("loading");
        analyzeBtn.querySelector(".btn-label").textContent = "Analyse";
      }, 180);
    });
  };
  analyzeBtn.addEventListener("click", runAnalysis);
  el("clear").addEventListener("click", () => {
    messageEl.value = "";
    urlEl.value = "";
    updateCount();
    el("result").hidden = true;
    for (const b of buttonsEl.querySelectorAll("button")) b.setAttribute("aria-pressed", "false");
    messageEl.focus();
  });
  el("reset").addEventListener("click", () => {
    messageEl.value = EXAMPLES[0].message;
    urlEl.value = EXAMPLES[0].url;
    updateCount();
    for (const b of buttonsEl.querySelectorAll("button")) b.setAttribute("aria-pressed", "false");
    buttonsEl.querySelector("button").setAttribute("aria-pressed", "true");
    render(buildViewModel({ message: EXAMPLES[0].message, url: EXAMPLES[0].url }));
  });
}
