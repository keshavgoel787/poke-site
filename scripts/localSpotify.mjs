import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { createFeed, musicHandler } from '../server/spotify.js';

export function localSpotify() {
  const path = '.env.spotify.local';
  const env = existsSync(path) ? parseEnv(readFileSync(path, 'utf8')) : {};
  const clientId = env.SPOTIFY_CLIENT_ID;
  return musicHandler(createFeed({
    clientId,
    refreshToken: env.SPOTIFY_REFRESH_TOKEN,
    save(token) {
      if (!/^[a-zA-Z0-9._~+/=-]+$/.test(token)) throw new Error('Invalid token');
      writeFileSync(path + '.tmp', 'SPOTIFY_CLIENT_ID=' + clientId + '\nSPOTIFY_REFRESH_TOKEN=' + token + '\n',
        { mode: 0o600, flag: 'wx' });
      renameSync(path + '.tmp', path);
    },
  }));
}
