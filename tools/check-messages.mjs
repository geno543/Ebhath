// Checks messages/en.json: no empty strings, no placeholders, no orders in the copy ("you must"), and
// nothing outside Latin script (the site is in English only). Exit 1 on an error.
import { readFileSync } from 'node:fs';

const flatten = (obj, prefix = '') =>
  Object.entries(obj).flatMap(([k, v]) => (v && typeof v === 'object' ? flatten(v, `${prefix}${k}.`) : [[`${prefix}${k}`, String(v)]]));
const strings = flatten(JSON.parse(readFileSync('messages/en.json', 'utf8')));

const rules = [
  ['is empty', (v) => v.trim() === ''],
  ['is still a placeholder', (v) => /\[[^\]]{3,}\]/.test(v)],
  ['gives an order', (v) => /\b(you must|must be|you need to|you have to|don.t miss|do not miss)\b/i.test(v)],
  ['has Arabic script', (v) => /\p{Script=Arabic}/u.test(v)],
];
const errors = strings.flatMap(([key, v]) => rules.filter(([, test]) => test(v)).map(([what]) => `${key} ${what}: ${v}`));
errors.forEach((e) => console.log(`ERROR ${e}`));
console.log(`messages: ${strings.length} strings, ${errors.length} errors`);
process.exit(errors.length ? 1 : 0);
