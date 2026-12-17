// Writes generated/config.json: where Voca's web app and its Supabase project live, the way the
// Mac app's build.sh writes them into Info.plist.
//   node scripts/write-config.mjs        the live app (v.trile.site)
//   node scripts/write-config.mjs dev    the local app (npm run dev, port 5173)
// VOCA_APP_URL / VOCA_SUPABASE_URL override either; VITE_SUPABASE_URL (CI's secret, or ../.env)
// is the Supabase project otherwise. Sign-in must go to the same project the pages talk to.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dev = process.argv[2] === 'dev';

const fromDotEnv = (key) => {
  try {
    const line = readFileSync(join(here, '../../.env'), 'utf8').split('\n').find((l) => l.startsWith(`${key}=`));
    return line?.slice(key.length + 1).trim() || undefined;
  } catch {
    return undefined;
  }
};

const appURL = process.env.VOCA_APP_URL || (dev ? 'http://localhost:5173/' : 'https://v.trile.site/');
const supabaseURL = process.env.VOCA_SUPABASE_URL || process.env.VITE_SUPABASE_URL || fromDotEnv('VITE_SUPABASE_URL');
if (!supabaseURL) {
  console.error('No Supabase URL: set VOCA_SUPABASE_URL, or VITE_SUPABASE_URL in ../.env');
  process.exit(1);
}

mkdirSync(join(here, '../generated'), { recursive: true });
writeFileSync(join(here, '../generated/config.json'), JSON.stringify({ appURL, supabaseURL }, null, 2) + '\n');
console.log(`Voca at ${appURL}`);
