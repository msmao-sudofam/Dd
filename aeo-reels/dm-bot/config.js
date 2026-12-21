// Keyword table from Dd-aeo-reels/aeo-reels/playbook/DM-FLOW.md. Order matters: first match wins.
const BASE = 'https://websiteclosers-playbook.vercel.app/';

// PLACEHOLDER: not a real page yet. Replace with the real course URL before going live.
export const COURSE_URL = 'https://closeandkeep.vercel.app/';

const QUESTION = 'Quick question: are you already selling websites, or getting ready to land your first client?';

// button: Instagram button titles, kept to 20 characters or less (Messenger's limit; Instagram's isn't documented).
export const KEYWORDS = [
  { word: 'WEB', asset: 'playbook', url: BASE, button: 'Open the playbook',
    line: 'All 7 parts: homepage checklist, cold DMs, call script, pricing, offer, niche picker and the first-client roadmap.' },
  { word: 'SITE', asset: 'homepage checklist', url: BASE + '#site', button: 'Open the checklist',
    line: 'The 9 things that make a local site ring, plus the 60-second phone test.' },
  { word: 'CALL', asset: 'sales call script', url: BASE + '#call', button: 'Open the script',
    line: 'The opener, the questions in order, the close and a reply for every objection.' },
  { word: 'PRICE', asset: 'pricing sheet', url: BASE + '#price', button: 'Open pricing sheet',
    line: 'Three tiers ready to copy, the job-value math and the exact words to say the price.' },
  { word: 'DM', asset: 'cold DM pack', url: BASE + '#dm', button: 'Open the DM pack',
    line: 'The 4-part DM for 6 niches, every reply up to a booked call and the follow-ups.' },
  { word: 'CLIENT', asset: 'first-client roadmap', url: BASE + '#client', button: 'Open the roadmap',
    line: 'A 7-day sprint and a 4-week plan, every step and every message.' },
  { word: 'OFFER', asset: 'offer template', url: BASE + '#offer', button: 'Open the template',
    line: 'Four blanks that turn "a website" into an offer, with care plans built in.' },
  { word: 'NICHE', asset: 'niche picker', url: BASE + '#niche', button: 'Open niche picker',
    line: 'Score 20 niches in 10 minutes and pick the one to build around.' },
  // PLACEHOLDER asset name and line until the course page exists.
  { word: 'CLOSE', asset: 'Close and Keep course', url: COURSE_URL, button: 'Open the course',
    line: 'The full course on closing website clients and keeping them on a care plan.' },
];

// Public replies, picked at random. Never put a link here.
export const PUBLIC_REPLIES = [
  'Sent it to your DMs 📩',
  "Check your DMs, it's there",
  'Just sent it over, check your inbox',
  'In your DMs now 👊',
  'Sent. Let me know which part helps most',
];

const patterns = KEYWORDS.map((k) => [k, new RegExp(`\\b${k.word}\\b`, 'i')]);

// Whole word, any case, anywhere in the comment. "web!" matches WEB, "website" does not.
export function matchKeyword(text) {
  if (typeof text !== 'string') return null;
  for (const [k, re] of patterns) if (re.test(text)) return k;
  return null;
}

export function dmText(k) {
  return `Here's the ${k.asset} you asked for 👇\n\n${k.line}\n\n${QUESTION}`;
}

// Plain-text version used if Instagram refuses the button template.
export function dmTextWithLink(k) {
  return `Here's the ${k.asset} you asked for 👇\n\n${k.line}\n\n${k.url}\n\n${QUESTION}`;
}
