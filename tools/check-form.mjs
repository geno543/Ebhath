// Does the site say the same thing as the Google Form? Google sends a closed form to /closedform.
// Exit 1 when `applicationsOpen` in src/site/config.ts disagrees with it.
import { readFileSync } from 'node:fs';

const config = readFileSync('src/site/config.ts', 'utf8');
const url = /FOUNDATIONS_FORM =\s*'([^']+)'/.exec(config)?.[1];
const said = /applicationsOpen = (true|false)/.exec(config)?.[1] === 'true';

const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
if (!res.ok) {
  console.error(`The form answered ${res.status}, so its state is unknown: ${url}`);
  process.exit(2);
}
const open = !res.url.includes('/closedform');
console.log(`form: ${open ? 'open' : 'closed'}, site: ${said ? 'open' : 'closed'}`);
if (open !== said) {
  console.error(`Set applicationsOpen = ${open} in src/site/config.ts`);
  process.exit(1);
}
