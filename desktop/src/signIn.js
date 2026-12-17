// Signing in with Google, which refuses its own page inside an app: the system browser signs in,
// and Supabase sends it back to a page this app serves on the loopback address. That page hands
// the session (in its URL's #fragment, which only the browser sees) to the app, which loads a Voca
// page with it for supabase-js to store for every window. The Mac app's GoogleSignIn.swift.
const http = require('node:http');
const { randomUUID } = require('node:crypto');
const { shell } = require('electron');
const config = require('./config');

/** Must be in the Supabase project's redirect URLs (supabase/config.toml). */
const PORT = 47823;
const CALLBACK = `http://127.0.0.1:${PORT}/auth-callback`;
/** Long enough to pick an account and type a password; then the port is let go. */
const PATIENCE = 5 * 60_000;

const page = (body) => `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Voca</title>
<style>body{font:16px system-ui,sans-serif;display:grid;place-items:center;height:90vh;color:#333}</style>
</head><body><p id="m">${body}</p></body></html>`;

// Sends the fragment back, then says what happened. The fragment never reaches a server otherwise.
const callbackPage = page('Signing in to Voca…').replace('</body>', `<script>
fetch('/session', { method: 'POST', body: location.hash.slice(1) })
  .then((r) => r.ok ? r.text() : Promise.reject())
  .then((t) => { document.getElementById('m').textContent = t; })
  .catch(() => { document.getElementById('m').textContent = "Couldn't sign in to Voca. Try again from the app."; });
</script></body>`);

let pending = null;

/** Resolves to the URL fragment carrying the new session (`access_token=…&refresh_token=…`). */
function start() {
  if (!config.supabaseURL) return Promise.reject(new Error('This build has no Supabase URL. Rebuild it with scripts/write-config.mjs.'));
  // Asked again while waiting: the same browser tab, opened again.
  pending?.finish(null, new Error('cancelled'));

  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const host = req.headers.host ?? '';
      if (host !== `127.0.0.1:${PORT}`) return res.writeHead(400).end();
      if (req.method === 'GET' && req.url?.startsWith('/auth-callback')) {
        return res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(callbackPage);
      }
      if (req.method === 'POST' && req.url === '/session') {
        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
          if (body.length > 64_000) req.destroy();
        });
        req.on('end', () => {
          const params = new URLSearchParams(body);
          if (params.get('access_token')) {
            res.writeHead(200).end("You're signed in to Voca. You can close this tab.");
            finish(body);
          } else {
            const reason = params.get('error_description') ?? "Google didn't return a session.";
            res.writeHead(400).end(reason);
            finish(null, new Error(reason));
          }
        });
        return;
      }
      res.writeHead(404).end();
    });

    const timer = setTimeout(() => finish(null, Object.assign(new Error('timed out'), { quiet: true })), PATIENCE);
    function finish(fragment, error) {
      clearTimeout(timer);
      server.close();
      pending = null;
      error ? reject(error) : resolve(fragment);
    }
    pending = { finish };

    server.on('error', (error) =>
      finish(null, new Error(error.code === 'EADDRINUSE' ? `Port ${PORT} is in use, so sign-in can't finish. Close what's using it and try again.` : error.message)));
    server.listen(PORT, '127.0.0.1', () => {
      const url = new URL('auth/v1/authorize', config.supabaseURL.toString().replace(/\/?$/, '/'));
      url.searchParams.set('provider', 'google');
      url.searchParams.set('redirect_to', CALLBACK);
      // Google's account picker, so another account can be chosen.
      url.searchParams.set('prompt', 'select_account');
      shell.openExternal(url.toString());
    });
  });
}

/** A Voca page that hands `fragment` to supabase-js. A fresh query makes it a real load. */
function handOffURL(fragment) {
  return config.page('widget', { only: '1', tab: 'search', signin: randomUUID() }, fragment);
}

/** In a page's localStorage: is a Voca session stored (with `token`, if given)? */
function hasSessionScript(token) {
  const literal = JSON.stringify(token ?? null);
  return `Object.keys(localStorage).some((key) => {
    if (!key.startsWith('sb-') || !key.endsWith('-auth-token')) return false;
    if (${literal} === null) return true;
    try { return JSON.parse(localStorage.getItem(key)).access_token === ${literal}; } catch { return false; }
  })`;
}

/** Only Voca's own keys go, so the speech models and settings stay downloaded. */
const signOutScript = `Object.keys(localStorage).filter((key) => key.startsWith('sb-'))
  .forEach((key) => localStorage.removeItem(key)); true`;

module.exports = { start, handOffURL, hasSessionScript, signOutScript, CALLBACK };
