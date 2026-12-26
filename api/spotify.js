import { get, put } from '@vercel/blob';
import { createHash } from 'node:crypto';
import { createFeed, musicHandler } from '../server/spotify.js';

function productionFeed() {
  const { SPOTIFY_CLIENT_ID: clientId, SPOTIFY_REFRESH_TOKEN: initial } = process.env;
  if (!clientId || !initial || !process.env.BLOB_READ_WRITE_TOKEN) {
    return async () => ({ configured: false });
  }

  // A new authorization starts a fresh chain, independent of older tokens.
  const path = 'spotify/' + createHash('sha256').update(initial).digest('hex');
  let etag;
  return createFeed({
    clientId,
    async read() {
      const result = await get(path, { access: 'private', useCache: false });
      etag = result?.blob.etag;
      return result ? await new Response(result.stream).text() : initial;
    },
    async save(token) {
      await put(path, token, {
        access: 'private',
        addRandomSuffix: false,
        ...(etag ? { allowOverwrite: true, ifMatch: etag } : {}),
      });
    },
  });
}

export default musicHandler(productionFeed());
