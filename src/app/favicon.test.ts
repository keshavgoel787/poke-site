import indexHtml from '../../index.html?raw';

it('uses the pixel trainer portrait as the site favicon', () => {
  expect(indexHtml).toContain(
    '<link rel="icon" type="image/png" href="/favicon.png" />',
  );
});

it('publishes the trainer-card social preview metadata', () => {
  expect(indexHtml).toContain('<meta property="og:type" content="website" />');
  expect(indexHtml).toContain('<meta property="og:url" content="https://www.keshavgoel.dev/" />');
  expect(indexHtml).toContain(
    '<meta property="og:image" content="https://www.keshavgoel.dev/portfolio-preview.png?v=2" />',
  );
  expect(indexHtml).toContain('<meta name="twitter:card" content="summary_large_image" />');
  expect(indexHtml).toContain(
    '<meta name="twitter:image" content="https://www.keshavgoel.dev/portfolio-preview.png?v=2" />',
  );
});

it('describes the 1200 by 630 trainer card on both social platforms', () => {
  const doc = new DOMParser().parseFromString(indexHtml, 'text/html');
  const value = (key: string) => doc.querySelector(`meta[property="${key}"],meta[name="${key}"]`)?.getAttribute('content');
  expect(value('og:image:width')).toBe('1200');
  expect(value('og:image:height')).toBe('630');
  expect(value('twitter:image:alt')).toEqual(value('og:image:alt'));
  expect(value('og:image:alt')).toMatch(/Keshav Goel.*Software Engineering.*Data Science/i);
});
