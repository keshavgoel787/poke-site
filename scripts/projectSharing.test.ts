// @vitest-environment node
import { readFileSync } from 'node:fs';
import { build } from 'vite';
import { JSDOM } from 'jsdom';
import { it, expect } from 'vitest';
import { rewrites } from '../vercel.json';

it('serves unique project cards to non-JS clients with the original app attached', async () => {
  const result = await build({ logLevel: 'silent', build: { write: false } });
  const output = [result].flat().flatMap(bundle => bundle.output);
  function page(path: string) {
    const file = output.find(asset => asset.fileName === path);
    expect(file?.type, path).toBe('asset');
    return new JSDOM(file.source).window.document;
  }

  const home = page('index.html');
  expect(home.title).toBe('Keshav Goel | Software Engineering & Data Science');
  expect(home.querySelector('meta[property="og:image"]').content).toContain('portfolio-preview.png');
  const script = home.querySelector('script[type=module]').src;
  expect(script).toMatch(/^\/assets\/.+\.js$/);
  for (const [id, name, detail] of [
    ['remetra', 'Remetra', '250 users'],
    ['forgetmenot', 'ForgetMeNot', 'HackRU'],
    ['breathe-easy', 'BreatheEasy', 'CSBase Hacks'],
  ]) {
    const path = '/pokemon/projects/' + id;
    const rule = rewrites.find(r => r.source === path || r.source === '/(.*)');
    const doc = page(rule!.destination.slice(1));
    const get = (key: string) => doc.querySelector(`meta[property="${key}"],meta[name="${key}"]`)?.content;
    const image = 'https://www.keshavgoel.dev/projects/' + id + '-share.png';
    expect(doc.title).toBe(name + ' | Keshav Goel');
    expect(doc.querySelector('script[type=module]').src).toBe(script);
    expect(get('og:url')).toBe('https://www.keshavgoel.dev' + path);
    for (const prefix of ['og:', 'twitter:']) {
      expect(get(prefix + 'title')).toBe(doc.title);
      expect(get(prefix + 'description')).toContain(detail);
      expect(get(prefix + 'image')).toBe(image);
      expect(get(prefix + 'image:alt')).toContain(name);
    }
    const png = readFileSync('public' + new URL(image).pathname);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  }
}, 15000);
