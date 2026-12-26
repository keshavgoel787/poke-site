import { createHash, randomBytes } from 'node:crypto';
import { rename, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const clientId = '15501278ede44f22804853062207d678';
const origin = 'http://127.0.0.1:3000';
const redirect = origin + '/callback';
const verifier = randomBytes(48).toString('base64url');
const state = randomBytes(32).toString('base64url');
const authorization = new URL('https://accounts.spotify.com/authorize');
authorization.search = new URLSearchParams({
  client_id: clientId,
  response_type: 'code',
  redirect_uri: redirect,
  scope: 'user-read-currently-playing user-read-recently-played user-top-read',
  state,
  code_challenge_method: 'S256',
  code_challenge: createHash('sha256').update(verifier).digest('base64url'),
});

let connecting = false;
const server = createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (req.method !== 'GET' || req.headers.host !== '127.0.0.1:3000') {
    return res.writeHead(403).end('Invalid request.');
  }
  const url = new URL(req.url, origin);
  if (url.pathname === '/connect') {
    return res.writeHead(302, { Location: authorization.href }).end();
  }
  if (url.pathname !== '/callback') return res.writeHead(404).end();
  const params = url.searchParams;
  if (connecting || params.get('state') !== state || !params.get('code')) {
    return res.writeHead(400).end('Spotify was not connected. Start again from the local sign-in link.');
  }
  connecting = true;
  try {
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
      body: new URLSearchParams({
        client_id: clientId,
        grant_type: 'authorization_code',
        code: params.get('code'),
        redirect_uri: redirect,
        code_verifier: verifier,
      }),
    });
    if (!response.ok) throw new Error();
    const { refresh_token: token, scope } = await response.json();
    if (scope && !scope.split(' ').includes('user-read-currently-playing')) throw new Error();
    if (typeof token !== 'string' || !/^[a-zA-Z0-9._~+/=-]+$/.test(token)) throw new Error();
    const path = '.env.spotify.local';
    const target = process.argv.includes('--reconnect') ? path + '.new' : path;
    await writeFile(target,
      'SPOTIFY_CLIENT_ID=' + clientId + '\nSPOTIFY_REFRESH_TOKEN=' + token + '\n',
      { flag: 'wx', mode: 0o600 });
    if (target !== path) await rename(target, path);
    res.end('Spotify connected locally. You can close this tab and return to Codex.');
    console.log('Spotify connected locally.');
    server.close();
  } catch (error) {
    connecting = false;
    res.writeHead(500).end(error.code === 'EEXIST'
      ? 'Local Spotify credentials already exist. No changes made.'
      : 'Could not connect Spotify. Try the local sign-in link again.');
  }
});

server.listen(3000, '127.0.0.1', () => console.log('Connect at ' + origin + '/connect'));
setTimeout(() => server.close(), 15 * 60 * 1000).unref();
