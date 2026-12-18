// REVIEW-001 dev helper: make missed questions due for one local account so the review session can be seen without
// answering wrong first. It writes only to a PostgreSQL on this machine, only for the user you name, and only keys from the
// generated allowlist (src/server/review/item-keys.json).
// Usage (DATABASE_URL in the environment, as for `npm run dev`):
//   node scripts/seed-missed-items.mjs --user <user uuid> [--count 5]     make N questions due today (default 5, max 50)
//   node scripts/seed-missed-items.mjs --user <user uuid> --clear         remove that user's missed questions
// Add --dry-run to print what would happen without writing.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { Client } = require('pg');
const args = process.argv.slice(2);
const flag = name => args.includes(`--${name}`);
const value = name => { const at = args.indexOf(`--${name}`); return at >= 0 ? args[at + 1] : undefined; };
const fail = message => { console.error(`seed-missed-items: ${message}`); process.exit(1); };

const user = value('user');
if (!user || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(user)) fail('--user <uuid> is required');
const count = value('count') === undefined ? 5 : Number(value('count'));
if (!Number.isInteger(count) || count < 1 || count > 50) fail('--count must be a whole number from 1 to 50');
const url = process.env.DATABASE_URL;
if (!url) fail('DATABASE_URL is not set');
let host;
try { host = new URL(url).hostname; } catch { fail('DATABASE_URL is not a URL'); }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) fail(`refusing to write to ${host}: this helper only runs against a local database`);

const keys = JSON.parse(readFileSync(fileURLToPath(new URL('../src/server/review/item-keys.json', import.meta.url)), 'utf8'));
const client = new Client({ connectionString: url });
await client.connect();
try {
  const found = (await client.query("SELECT status FROM users WHERE id=$1", [user])).rows[0];
  if (!found) fail('no such user');
  if (found.status !== 'active') fail(`user is ${found.status}, not active`);
  if (flag('clear')) {
    if (flag('dry-run')) { console.log('would remove', (await client.query('SELECT count(*)::int n FROM missed_item_reviews WHERE user_id=$1', [user])).rows[0].n, 'rows'); }
    else console.log('removed', (await client.query('DELETE FROM missed_item_reviews WHERE user_id=$1', [user])).rowCount, 'rows');
  } else {
    const chosen = keys.slice(0, count);
    if (flag('dry-run')) console.log('would make due today:', chosen.join(', '));
    else {
      let added = 0;
      for (const key of chosen) {
        added += (await client.query(
          'INSERT INTO missed_item_reviews(user_id,item_key,review_due_on,last_missed_at) VALUES ($1,$2,CURRENT_DATE,now()) ON CONFLICT (user_id,item_key) DO UPDATE SET review_due_on=LEAST(missed_item_reviews.review_due_on,CURRENT_DATE)',
          [user, key])).rowCount;
      }
      console.log(`made ${added} questions due for ${user}; open /home/english or /home/vocabulary`);
    }
  }
} finally { await client.end(); }
