/** Server-only answer key. Do not import this from the client. */
export const PASS_RATIO = 0.8;
export const QUIZ_SIZE = 12;
export const MIN_MS = 45000;
export const MAX_MS = 30 * 60 * 1000;

export const badgeBank = [
  { id: 'sms-lock', prompt: 'A text says your bank locked the account and to tap a link that is not the bank’s own domain. What is this?', choices: ['A scam', 'A routine notice'], answer: 0, explanation: 'A lock notice that sends you to a lookalike site is a classic phishing text.' },
  { id: 'code-read', prompt: 'A caller says they are fraud support and asks you to read the code that just arrived by text. What do you do?', choices: ['Read the code', 'Hang up and use a number you already trust'], answer: 1, explanation: 'A real desk does not need you to read a one-time code aloud.' },
  { id: 'gift-secret', prompt: 'A new number claims to be a relative and asks for gift cards, and says not to tell anyone. What is the tell?', choices: ['Secrecy plus gift cards', 'A normal change of plans'], answer: 0, explanation: 'A new number, secrecy, and gift cards are the pattern of an emergency scam.' },
  { id: 'invoice-wire', prompt: 'An invoice email changes the bank account at the last minute and says to wire today. What is the safe step?', choices: ['Pay the new account', 'Call the vendor on a number you already have'], answer: 1, explanation: 'A last-minute account change is a common invoice swap. Confirm on a known channel.' },
  { id: 'url-look', prompt: 'The link uses the brand name, then a hyphen, then a different domain. What does that mean?', choices: ['It is the brand’s site', 'It is a lookalike domain'], answer: 1, explanation: 'The real site is the part after the last dot sequence you already know, not the words before a hyphen.' },
  { id: 'voice-urgent', prompt: 'A voice note sounds like a family member and asks for money within the hour. What do you do first?', choices: ['Send the money', 'Call that person on the number you already have'], answer: 1, explanation: 'A copied voice plus urgency is a reason to confirm on a known number, not to pay.' },
  { id: 'video-hands', prompt: 'A video of a leader has a sharp face and hands that melt when they gesture. What is the cautious read?', choices: ['Treat it as unconfirmed', 'Treat it as proof'], answer: 0, explanation: 'Broken hands and a too-smooth face are common synthetic tells. They are not proof by themselves, and they are not a reason to act.' },
  { id: 'dm-invest', prompt: 'A direct message from a new account offers a guaranteed return and a private payment link. What is this?', choices: ['A personal investment offer', 'A typical investment scam'], answer: 1, explanation: 'Guaranteed returns and a private payment link are a standard investment lure.' },
  { id: 'parcel-fee', prompt: 'A text says a parcel is held until you pay a small fee at a site you have never used. What is the likely case?', choices: ['A release-fee scam', 'A normal delivery update'], answer: 0, explanation: 'An unexpected fee and a new site are the delivery-fee pattern.' },
  { id: 'boss-wire', prompt: 'A chat that looks like your boss asks you to buy gift cards and send the codes. What is the right check?', choices: ['Send the codes', 'Confirm on a channel you already use with that person'], answer: 1, explanation: 'Gift-card codes are the payment. Confirm out of band before you buy any.' },
  { id: 'login-sub', prompt: 'The address is login.brand.example-secure.com. Which host is it really?', choices: ['brand.example', 'example-secure.com'], answer: 1, explanation: 'The registrable domain is the right-hand piece, example-secure.com, not the brand word on the left.' },
  { id: 'attachment', prompt: 'An unexpected invoice arrives as a macro-enabled document and says to enable editing. What do you do?', choices: ['Enable editing', 'Do not open it and confirm with the sender you know'], answer: 1, explanation: 'An unexpected document that needs macros is a common malware lure. Do not enable them.' },
  { id: 'qr-park', prompt: 'A sticker on a parking meter covers the real QR code and asks for a card payment. What is the risk?', choices: ['A swapped code', 'The city’s usual sign'], answer: 0, explanation: 'A sticker over an official code is a known way to redirect a payment.' },
  { id: 'refund', prompt: 'A pop-up says your computer is infected and to call a number on the screen. What is this?', choices: ['A tech-support scam', 'Your computer vendor'], answer: 0, explanation: 'A full-screen warning with a phone number is the tech-support pattern.' },
  { id: 'crypto-double', prompt: 'A stranger says send a small crypto amount and they will send double back today. What is this?', choices: ['A giveaway', 'An advance-payment scam'], answer: 1, explanation: 'Paying first for a promised larger return is the advance-payment pattern.' },
  { id: 'job-kit', prompt: 'A job offer asks you to pay for a starter kit before any interview with the company you can look up. What do you do?', choices: ['Pay for the kit', 'Stop and check the company on a site you find yourself'], answer: 1, explanation: 'Paying for equipment before a real hiring process is a common job scam.' },
  { id: 'romance-move', prompt: 'Someone you have only met online asks for money to travel to you. What is the cautious read?', choices: ['Help with the ticket', 'Treat it as a romance scam until you can verify in person'], answer: 1, explanation: 'A request for travel money from an online-only contact is a common romance-scam step.' },
  { id: 'tax-call', prompt: 'A call says you owe tax and must pay with a gift card today or be arrested. What is this?', choices: ['A tax authority', 'An impersonation scam'], answer: 1, explanation: 'Tax offices do not collect by gift card or threaten arrest on a surprise call.' },
  { id: 'deep-link', prompt: 'A message uses a link shortener and will not say the final site. What do you do?', choices: ['Open it', 'Do not open it until you can see the real address'], answer: 1, explanation: 'A hidden destination is a reason to stop, not to tap.' },
  { id: 'metadata', prompt: 'A photo has no content-credentials manifest. What does that prove?', choices: ['Nothing by itself', 'That the photo is fake'], answer: 0, explanation: 'A missing manifest does not prove a fake. It only means that particular record is absent.' },
  { id: 'reflection', prompt: 'In a portrait, the eyes reflect two different scenes. What is a fair note?', choices: ['A possible synthetic tell', 'Proof the person said the words'], answer: 0, explanation: 'Mismatched reflections are a visual tell, not a transcript of what someone said.' },
  { id: 'homoglyph', prompt: 'The domain uses a letter that looks like an “a” but is a different character. What is that?', choices: ['A lookalike character', 'A normal brand spelling'], answer: 0, explanation: 'A lookalike character is a common domain trick.' },
  { id: 'overpay', prompt: 'A buyer sends a check for more than the price and asks you to wire the difference. What is this?', choices: ['A fake-check scam', 'A normal overpayment'], answer: 0, explanation: 'The check can bounce after you have sent the difference.' },
  { id: 'session', prompt: 'A site you reached from a text asks for your full card number and the code on the back “to verify.” What do you do?', choices: ['Enter the card', 'Leave and open the account from a bookmark'], answer: 1, explanation: 'A text that leads to a full card form is not a verification step.' },
  { id: 'ceo-new', prompt: 'A new chat account with your executive’s photo asks finance to change a payee today. What is the check?', choices: ['Change the payee', 'Confirm with the executive on a known channel'], answer: 1, explanation: 'A new account plus a same-day payee change is a business-email pattern, even when the photo matches.' },
  { id: 'voice-pause', prompt: 'A voice call has odd pauses and will not answer a question only the real person would know. What do you do?', choices: ['Keep paying', 'End the call and call back on a saved number'], answer: 1, explanation: 'Odd timing plus a failed personal check is a reason to leave the call.' },
  { id: 'qr-email', prompt: 'An email’s only instruction is to scan a QR code to “restore” an account. What is the risk?', choices: ['The code can hide the destination', 'QR codes are always the vendor'], answer: 0, explanation: 'A QR code can hide the same lookalike site a link would show.' },
  { id: 'prepaid', prompt: 'Any office that demands a prepaid card for a fine is asking you to do what?', choices: ['Pay a normal bill', 'Use a payment that is hard to reverse'], answer: 1, explanation: 'Prepaid cards are a scammer’s payment because the money is hard to get back.' },
  { id: 'spoof-id', prompt: 'The caller ID shows your bank’s name. What does that prove?', choices: ['Nothing about who is calling', 'That the bank placed the call'], answer: 0, explanation: 'Caller ID can be spoofed. It is not proof of who is on the line.' },
  { id: 'attachment-name', prompt: 'A file is named invoice.pdf.exe. What is it?', choices: ['A program, not a document', 'A normal PDF'], answer: 0, explanation: 'The last extension is the one the computer uses. This is a program.' },
  { id: 'help-desk', prompt: 'Someone asks you to install a remote-control app so they can “fix” a refund. What do you do?', choices: ['Install it', 'Refuse and contact the company yourself'], answer: 1, explanation: 'Remote-control access hands over the machine. Do not install it for a stranger.' },
  { id: 'pressure', prompt: 'Which combination is the strongest reason to slow down?', choices: ['A deadline, a new link, and a request for a code or payment', 'A receipt from a purchase you just made, in the app you already use'], answer: 0, explanation: 'Pressure, a new destination, and a payment or code are the cluster to stop for.' },
];

export function drawQuiz(bank, size, random = Math.random) {
  const copy = [...bank];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, size).map(({ id, prompt, choices }) => ({ id, prompt, choices }));
}

export function gradeAnswers(bank, answers) {
  const byId = new Map(bank.map((item) => [item.id, item]));
  const review = [];
  const seen = new Set();
  let correct = 0;
  for (const answer of answers) {
    const item = byId.get(answer.id);
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    const ok = answer.choice === item.answer;
    if (ok) correct += 1;
    review.push({
      id: item.id,
      ok,
      correct: item.answer,
      correctChoice: item.choices[item.answer],
      explanation: item.explanation,
    });
  }
  const total = review.length;
  const ratio = total ? correct / total : 0;
  return {
    correct,
    total,
    ratio,
    passed: total === QUIZ_SIZE && ratio >= PASS_RATIO,
    review,
  };
}

export function boundAnswers(bank, questionIds, answers) {
  const mismatch = { ok: false, error: 'Those answers do not match this round.' };
  if (!Array.isArray(questionIds) || questionIds.length !== QUIZ_SIZE) return mismatch;
  if (new Set(questionIds).size !== questionIds.length) return mismatch;
  const known = new Set(bank.map((item) => item.id));
  if (questionIds.some((id) => !known.has(id))) return mismatch;
  if (!Array.isArray(answers) || answers.length !== QUIZ_SIZE) return mismatch;
  const seen = new Set();
  for (const answer of answers) {
    const id = answer && typeof answer.id === 'string' ? answer.id : '';
    if (!id || seen.has(id) || !questionIds.includes(id)) return mismatch;
    seen.add(id);
  }
  const ordered = questionIds.map((id) => answers.find((answer) => answer.id === id));
  return { ok: true, result: gradeAnswers(bank, ordered) };
}
