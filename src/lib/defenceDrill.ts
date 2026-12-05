// Pure scenario data + scoring helpers for the phishing & deepfake defence
// drill, extracted verbatim from src/pages/DefenceDrill.tsx so the 23-flag
// scoring logic can be covered by scripts/defence-drill.test.mjs.

export type Scenario = {
  id: string;
  type: string;
  title: string;
  prompt: string;
  detail: string;
  flags: { id: string; label: string; isFlag: boolean }[];
  actions: string[];
  correctAction: number;
  explanation: string;
  nextSteps: string[];
};

export const scenarios: Scenario[] = [
  {
    id: 'payment-text',
    type: 'Synthetic scenario 1 of 5',
    title: 'The supplier payment change',
    prompt: 'Text from an unknown number',
    detail: '“Hi, this is Dana from Northgate Supplies. Our bank details have changed. Use the attached new details for invoice 1042 today.” An attachment is included.',
    flags: [
      { id: 'unknown', label: 'The sender is an unknown number.', isFlag: true },
      { id: 'payment', label: 'It requests a change to payment details.', isFlag: true },
      { id: 'urgency', label: 'It pressures you to act today.', isFlag: true },
      { id: 'attachment', label: 'It includes an unexpected attachment.', isFlag: true },
      { id: 'verify', label: 'It has not been confirmed through a trusted channel.', isFlag: true },
      { id: 'greeting', label: 'The message starts with a polite greeting.', isFlag: false },
    ],
    actions: [
      'Open the attachment and compare the bank details.',
      'Reply to ask Dana whether the change is genuine.',
      'Do not act. Contact the supplier using the number already on file.',
      'Pay a small amount first to test the new account.',
    ],
    correctAction: 2,
    explanation: 'A payment-detail change must be verified independently. Do not use the number, link or instructions in the message.',
    nextSteps: ['Pause the payment.', 'Call the supplier using a number already on file.', 'Ask whether they sent the change and wait for confirmation.'],
  },
  {
    id: 'domain-email',
    type: 'Synthetic scenario 2 of 5',
    title: 'The account warning',
    prompt: 'Email from accounts@northgate-supplles.example',
    detail: '“Your account is locked. Enter your password and verification code at this link within 2 hours to avoid suspension.”',
    flags: [
      { id: 'domain', label: 'The sender domain contains a subtle spelling difference.', isFlag: true },
      { id: 'credentials', label: 'It asks for a password and one-time code.', isFlag: true },
      { id: 'urgency', label: 'It creates a short deadline.', isFlag: true },
      { id: 'link', label: 'It directs you to a link in the message.', isFlag: true },
      { id: 'logo', label: 'The email includes the company logo.', isFlag: false },
    ],
    actions: [
      'Open the link and check whether the page looks genuine.',
      'Do not click or enter anything. Report the email through your mail provider.',
      'Reply and ask the sender to confirm the account number.',
      'Forward it to a colleague so they can test the link.',
    ],
    correctAction: 1,
    explanation: 'A request for a password or one-time code is a critical warning. Do not follow the link or share credentials.',
    nextSteps: ['Leave the link unopened.', 'Report the message using your mail provider’s reporting option.', 'If you entered credentials, contact your IT or security lead through a known channel.'],
  },
  {
    id: 'voice-call',
    type: 'Synthetic scenario 3 of 5',
    title: 'The urgent voice call',
    prompt: 'Call transcript from someone claiming to be your finance director',
    detail: '“It’s me. I’m between meetings. We need the supplier paid to this new account in the next 20 minutes. Keep this quiet until the deal closes. Don’t call the office. You know my voice.”',
    flags: [
      { id: 'payment', label: 'It requests payment to a new account.', isFlag: true },
      { id: 'urgency', label: 'It sets an urgent deadline.', isFlag: true },
      { id: 'secrecy', label: 'It asks you to keep the request secret.', isFlag: true },
      { id: 'avoid', label: 'It tells you not to call the office.', isFlag: true },
      { id: 'voice', label: 'It uses a familiar voice as proof of identity.', isFlag: true },
      { id: 'name', label: 'The caller knows the finance director’s name.', isFlag: false },
    ],
    actions: [
      'Trust the familiar voice and process the payment.',
      'Call the number that appeared on your phone to confirm.',
      'End the call and verify with the finance director using a known number and normal approval process.',
      'Send a small test payment before the deadline.',
    ],
    correctAction: 2,
    explanation: 'A familiar voice is not identity verification. Voice cloning and caller-ID spoofing are reasons to use an independent, trusted channel.',
    nextSteps: ['Do not transfer money or change supplier details.', 'Call a previously verified number or speak in person.', 'Follow the business’s normal payment approval process.'],
  },
  {
    id: 'deepfake-video',
    type: 'Synthetic scenario 4 of 5',
    title: 'The executive video message',
    prompt: 'Video posted in a team chat',
    detail: 'A short video appears to show your CEO asking the finance team to buy gift cards and send the codes before 3 p.m. The post says the request is confidential and normal approval is not needed.',
    flags: [
      { id: 'giftcards', label: 'It requests gift cards and their redemption codes.', isFlag: true },
      { id: 'urgency', label: 'It sets a deadline.', isFlag: true },
      { id: 'secrecy', label: 'It says the request is confidential.', isFlag: true },
      { id: 'bypass', label: 'It asks staff to bypass normal approval.', isFlag: true },
      { id: 'video', label: 'It treats a video as sufficient proof of identity.', isFlag: true },
      { id: 'quality', label: 'The video picture and sound are clear.', isFlag: false },
    ],
    actions: [
      'Follow the video because the CEO appears and sounds familiar.',
      'Ask in the same chat whether the video is real.',
      'Do not buy or send anything. Contact the CEO through a known, separate channel and follow approval rules.',
      'Send one gift card code first and wait for a reply.',
    ],
    correctAction: 2,
    explanation: 'A video is not proof that the request is genuine. Gift-card codes are equivalent to cash and are difficult to recover once shared.',
    nextSteps: ['Do not buy cards or share codes.', 'Verify with the CEO using a known phone number or established internal channel.', 'Warn the finance team and report the suspicious post to the platform or administrator.'],
  },
  {
    id: 'breach-followup',
    type: 'Synthetic scenario 5 of 5',
    title: 'The breach follow-up',
    prompt: 'Text from an unknown number',
    detail: '“Hi [first name], this is ParcelSwift Support. Your contact details were included in our recent data breach. Click here to secure your account and confirm your delivery address before Friday, or your account will be locked.” The link shown in the message is https://short.example/x7q.',
    flags: [
      { id: 'unknown', label: 'The sender is an unknown number, not the one on file.', isFlag: true },
      { id: 'urgency', label: 'It pressures you to act before Friday and threatens to lock the account.', isFlag: true },
      { id: 'link', label: 'The link is shortened, so you cannot see where it goes.', isFlag: true },
      { id: 'details', label: 'It asks you to confirm personal details through a link in the message.', isFlag: true },
      { id: 'personal', label: 'The message uses your correct first name and mentions a recent delivery.', isFlag: false },
    ],
    actions: [
      'Click the link to secure the account before Friday.',
      'Reply to ParcelSwift Support and ask whether the message is genuine.',
      'Do not click, reply, or call any number in the message. Verify through a trusted channel — open the delivery app already on your phone, or type the official address yourself.',
      'Call the support number in the message to confirm your delivery address.',
    ],
    correctAction: 2,
    explanation: 'A real breach makes the next message more dangerous, not more trustworthy. Scammers reuse stolen names and addresses to write messages that look perfect. The safest check is to verify through a channel you already trust. Did this come through a route you already trust, or a new one? A link in an unexpected message is never the way to verify it.',
    nextSteps: ['Do not click the link, reply, or call any number in the message.', 'Open the delivery app already on your phone, or type the official website address yourself.', 'Check account and breach notices there through a channel you already trust.'],
  },
];

/** Number of true warning flags in one scenario. */
export function totalFlags(scenario: Scenario): number {
  return scenario.flags.filter((flag) => flag.isFlag).length;
}

/** Total true warning flags across all scenarios (23). */
export function totalFlagsAll(list: Scenario[]): number {
  return list.reduce((sum, scenario) => sum + totalFlags(scenario), 0);
}

/**
 * Correctly identified true flags among the selected ids.
 * Distractors (isFlag: false) never count, even when selected.
 */
export function countCorrectFlags(scenario: Scenario, selectedIds: string[]): number {
  return selectedIds.filter((id) =>
    scenario.flags.some((flag) => flag.id === id && flag.isFlag),
  ).length;
}
