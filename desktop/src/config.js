// Where Voca's web app and its Supabase project live (scripts/write-config.mjs writes them), and
// the address of each of its pages.
const config = require('../generated/config.json');

const appURL = new URL(config.appURL);
const supabaseURL = config.supabaseURL ? new URL(config.supabaseURL) : null;

/** A page of the web app, e.g. `page('widget', { tab: 'search' })`. */
function page(path, query = {}, fragment) {
  const url = new URL(path, appURL);
  for (const key of Object.keys(query).sort()) url.searchParams.set(key, query[key]);
  // Already encoded (it's a URL's own fragment), so it mustn't be encoded again.
  if (fragment) url.hash = fragment;
  return url.toString();
}

/** One of Voca's own pages, which open in its windows rather than the browser. */
function isVoca(url) {
  try {
    return new URL(url).host === appURL.host;
  } catch {
    return false;
  }
}

/** A development build follows its own source, not the releases. */
const isDev = ['localhost', '127.0.0.1'].includes(appURL.hostname);

module.exports = { appURL, supabaseURL, page, isVoca, isDev };
