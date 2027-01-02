// Builds the phone page of ready-to-copy replies from dm-bot/config.js and playbook/DM-FLOW.md.
// node playbook/reply-kit/build.mjs
import fs from 'node:fs';
import assert from 'node:assert';
import { KEYWORDS, PUBLIC_REPLIES, dmTextWithLink } from '../../dm-bot/config.js';

const file = (p) => new URL(p, import.meta.url);
const md = fs.readFileSync(file('../DM-FLOW.md'), 'utf8').replace(/\r/g, '');
const part = (a, b) => md.slice(md.indexOf(a), md.indexOf(b));
const blocks = (s) => [...s.matchAll(/^(.+):\n```text\n([\s\S]*?)\n```/gm)].map((m) => ({ when: m[1], text: m[2] }));
const sell = blocks(part('## 3. ', '## 3b. '));
const after = blocks(part('## 3b. ', '## 4. '));
assert(sell.length === 8 && after.length === 4, `DM-FLOW.md changed shape: ${sell.length} / ${after.length}`);

const data = {
  words: KEYWORDS.map((k) => ({ word: k.word, asset: k.asset, text: dmTextWithLink(k) })),
  pub: PUBLIC_REPLIES, sell, after,
};
const json = JSON.stringify(data).replace(/</g, '\\u003c');
fs.mkdirSync(file('dist/'), { recursive: true });
fs.writeFileSync(file('dist/index.html'), fs.readFileSync(file('template.html'), 'utf8').replace('/*DATA*/null', () => json));
console.log('wrote reply-kit/dist/index.html');
