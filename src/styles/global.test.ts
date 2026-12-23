// @vitest-environment node

// @ts-expect-error Vitest provides this built-in; the app intentionally omits Node globals.
import { readFileSync } from 'node:fs';
// @ts-expect-error Vitest provides this built-in; the app intentionally omits Node globals.
import { inflateSync } from 'node:zlib';

const globalStyles: string = readFileSync(new URL('./global.css', import.meta.url), 'utf8');
const tokens = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');
const mainSource = readFileSync(new URL('../main.tsx', import.meta.url), 'utf8');
const documentSource = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const trainerStripSource = readFileSync(
  new URL('../../public/trainer-walk.png', import.meta.url),
);
const pokemonDsWoff2: Uint8Array = readFileSync(
  new URL('../../public/fonts/pokemon_dppt-dppt.woff2', import.meta.url),
);
const pokemonDsWoff: Uint8Array = readFileSync(
  new URL('../../public/fonts/pokemon_dppt-dppt.woff', import.meta.url),
);
const pokemonDsNotice: string = readFileSync(
  new URL('../../public/fonts/Pokemon-DS-NOTICE.txt', import.meta.url),
  'utf8',
);

function declarationsFor(selector: string) {
  return Array.from(globalStyles.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    .filter(([, selectorList]) =>
      selectorList
        .split(',')
        .map((candidate) => candidate.trim())
        .includes(selector),
    )
    .map(([, , declarations]) => declarations)
    .join('\n');
}

function inspectRgbaPng(source: Uint8Array) {
  const view = new DataView(source.buffer, source.byteOffset, source.byteLength);
  const width = view.getUint32(16);
  const height = view.getUint32(20);
  const colorType = source[25];
  const idatChunks: Uint8Array[] = [];
  let offset = 8;

  while (offset < source.length) {
    const length = view.getUint32(offset);
    const type = String.fromCharCode(...source.subarray(offset + 4, offset + 8));

    if (type === 'IDAT') {
      idatChunks.push(source.subarray(offset + 8, offset + 8 + length));
    }

    offset += length + 12;
  }

  expect(colorType).toBe(6);
  const compressed = new Uint8Array(idatChunks.reduce((sum, chunk) => sum + chunk.length, 0));
  let compressedOffset = 0;

  for (const chunk of idatChunks) {
    compressed.set(chunk, compressedOffset);
    compressedOffset += chunk.length;
  }

  const pixels = inflateSync(compressed);
  const bytesPerPixel = 4;
  const stride = width * bytesPerPixel;
  let previous = new Uint8Array(stride);
  let pixelOffset = 0;
  const frameBounds = Array.from({ length: 3 }, () => ({ top: height, bottom: 0 }));
  let alphaTop = height;
  let alphaBottom = 0;

  const paeth = (left: number, above: number, upperLeft: number) => {
    const estimate = left + above - upperLeft;
    const leftDistance = Math.abs(estimate - left);
    const aboveDistance = Math.abs(estimate - above);
    const upperLeftDistance = Math.abs(estimate - upperLeft);

    return leftDistance <= aboveDistance && leftDistance <= upperLeftDistance
      ? left
      : aboveDistance <= upperLeftDistance
        ? above
        : upperLeft;
  };

  for (let y = 0; y < height; y += 1) {
    const filter = pixels[pixelOffset];
    pixelOffset += 1;
    const row = new Uint8Array(stride);

    for (let byteIndex = 0; byteIndex < stride; byteIndex += 1) {
      const raw = pixels[pixelOffset + byteIndex];
      const left = byteIndex >= bytesPerPixel ? row[byteIndex - bytesPerPixel] : 0;
      const above = previous[byteIndex];
      const upperLeft = byteIndex >= bytesPerPixel ? previous[byteIndex - bytesPerPixel] : 0;
      const predictor =
        filter === 1
          ? left
          : filter === 2
            ? above
            : filter === 3
              ? Math.floor((left + above) / 2)
              : filter === 4
                ? paeth(left, above, upperLeft)
                : 0;
      row[byteIndex] = (raw + predictor) & 255;
    }

    for (let x = 0; x < width; x += 1) {
      if (row[x * bytesPerPixel + 3] === 0) {
        continue;
      }

      alphaTop = Math.min(alphaTop, y);
      alphaBottom = Math.max(alphaBottom, y + 1);
      const frameIndex = Math.min(2, Math.floor(x / (width / 3)));
      frameBounds[frameIndex].top = Math.min(frameBounds[frameIndex].top, y);
      frameBounds[frameIndex].bottom = Math.max(frameBounds[frameIndex].bottom, y + 1);
    }

    pixelOffset += stride;
    previous = row;
  }

  return { width, height, alphaTop, alphaBottom, frameBounds };
}

describe('handheld reference visual system', () => {
  it('delivers the self-hosted Pokemon DS font and attribution', () => {
    expect(globalStyles).toMatch(
      /@font-face\s*{[^}]*font-family:\s*"Pokemon DPPT";[^}]*src:\s*url\("\/fonts\/pokemon_dppt-dppt\.woff2"\)\s*format\("woff2"\),\s*url\("\/fonts\/pokemon_dppt-dppt\.woff"\)\s*format\("woff"\);[^}]*font-style:\s*normal;[^}]*font-weight:\s*400;[^}]*font-display:\s*swap;/,
    );
    expect(pokemonDsWoff2.byteLength).toBeGreaterThan(0);
    expect(pokemonDsWoff.byteLength).toBeGreaterThan(0);
    expect(pokemonDsNotice).toContain('Pokemon DS Webfont');
    expect(pokemonDsNotice).toContain('Lewis Wright');
    expect(pokemonDsNotice).toContain(
      'https://bouncebag.com/Downloads/Webfonts.html',
    );
  });

  it('inherits Pokemon DPPT across document text and controls', () => {
    expect(declarationsFor('body')).toContain(
      'font-family: "Pokemon DPPT", "Courier New", Courier, monospace;',
    );
    expect(declarationsFor('body')).toMatch(
      /line-height:\s*(?:1\.3[5-9]|1\.[4-9]|[2-9]);/,
    );
    expect(declarationsFor('button')).toContain('font: inherit;');
    expect(declarationsFor('button')).toContain('font-family: inherit;');
    expect(declarationsFor('a')).toContain('font-family: inherit;');
    expect(globalStyles).not.toContain('Pixelify Sans');
  });

  it('uses the native regular font weight throughout the interface', () => {
    const declaredWeights = [
      ...globalStyles.matchAll(/font-weight:\s*(\d+);/g),
    ].map((match) => match[1]);

    expect(new Set(declaredWeights)).toEqual(new Set(['400']));
  });

  it('keeps visible technology names at the regular popup text weight', () => {
    expect(
      declarationsFor('dialog.pokedex-entry ul[aria-label="Moves"] strong'),
    ).toMatch(/font-weight:\s*400;/);
  });

  it('uses a restrained DS heading shadow and readable dialog spacing', () => {
    for (const selector of [
      'h1',
      'h2',
      'h3',
      '.career-pc__header > h2',
    ]) {
      expect(declarationsFor(selector)).toContain(
        'text-shadow: 1px 1px 0 var(--steel-dark);',
      );
      expect(declarationsFor(selector)).not.toMatch(
        /letter-spacing:\s*-\d/,
      );
    }
    expect(declarationsFor('.party-card__name')).not.toContain('text-shadow');
    const metadata = declarationsFor('.party-card__metadata');
    expect(Number(metadata.match(/font-size:\s*([\d.]+)rem/)?.[1])).toBeGreaterThan(1);
    expect(declarationsFor('.party-card__result')).toContain('color: #145497');
    expect(declarationsFor('[role="tablist"] [role="tab"][aria-selected="true"]'))
      .toMatch(/inset 0 [1-9]\d*px/);
    expect(
      declarationsFor('.pokedex-entry__highlight'),
    ).toMatch(/line-height:\s*(?:1\.[2-9]\d*|[2-9](?:\.\d+)?);/);
    expect(
      declarationsFor('dialog.pokedex-entry ul[aria-label="Moves"]'),
    ).toMatch(/line-height:\s*(?:1\.[2-9]\d*|[2-9](?:\.\d+)?);/);
  });

  it('renders the selected pixel landscape as a fixed, covered page background', () => {
    expect(declarationsFor('html:root')).toContain('background: var(--screen-blue);');
    expect(declarationsFor('body')).toMatch(/background:\s*transparent;/);
    expect(declarationsFor('body::before')).toMatch(/position:\s*fixed;/);
    expect(declarationsFor('body::before')).toMatch(/inset:\s*0;/);
    expect(declarationsFor('body::before')).toContain(
      'url("/pixel-landscape-bg.png")',
    );
    expect(declarationsFor('body::before')).toMatch(/background-size:\s*cover;/);
    expect(declarationsFor('body::before')).toMatch(/image-rendering:\s*pixelated;/);
    expect(declarationsFor('body::before')).toMatch(/pointer-events:\s*none;/);
    expect(globalStyles).toMatch(
      /#root\s*{[^}]*position: relative;[^}]*z-index: 1;/,
    );
  });

  it('keeps the moon and stars behind the clickable portfolio', () => {
    expect(declarationsFor('.night-sky')).toContain('pointer-events: none;');
    expect(declarationsFor('.night-sky')).toContain('z-index: -1;');
  });

  it('lets long pages grow with the content at all sizes', () => {
    for (const target of ['html:root', 'body', '#root', '.trainer-screen']) {
      expect(declarationsFor(target)).not.toMatch(/overflow: hidden|(?:^|\s)height: 100dvh/);
    }
    expect(declarationsFor('.trainer-screen')).not.toContain('grid-template-rows');
  });

  it('defines the exact approved shared palette and pixel border', () => {
    expect(tokens).toContain('--ink: #0c1720');
    expect(tokens).toContain('--screen-blue: #5596df');
    expect(tokens).toContain('--panel-cyan: #a9d8f3');
    expect(tokens).toContain('--steel-dark: #596875');
    expect(tokens).toContain('--steel-light: #cbd4d8');
    expect(tokens).toContain('--status-green: #35d34a');
    expect(tokens).toContain('--screen-white: #f4f8f7');
    expect(tokens).toContain('--select-red: #d94545');
    expect(tokens).toContain('--select-blue: #2877c8');
    expect(tokens).toContain('--focus: #ffd84d');
    expect(tokens).toContain('--pixel-border: 3px');
  });

  it('wires the token and global styles through the application entry point', () => {
    expect(mainSource).toContain("import './styles/tokens.css'");
    expect(mainSource).toContain("import './styles/global.css'");
  });

  it('defines visible focus and semantic selected-state treatments', () => {
    expect(globalStyles).toMatch(/:focus-visible\s*{/);
    expect(globalStyles).toContain('outline: 4px solid var(--focus)');
    expect(globalStyles).toMatch(
      /:focus-visible\s*{[^}]*outline-offset: 3px;[^}]*box-shadow: 0 0 0 3px var\(--ink\) !important;/,
    );
    expect(globalStyles).toContain('[aria-pressed="true"]');
    expect(globalStyles).toContain('[aria-selected="true"]');
  });

  it('keeps selected controls on the shared DS blue, yellow, and ink palette', () => {
    expect(globalStyles).toMatch(
      /button\[aria-pressed="true"\]\s*{[^}]*background: #71b9ee;[^}]*color: var\(--ink\);/,
    );
    expect(globalStyles).toMatch(
      /\[role="tab"\]\[aria-selected="true"\]\s*{[^}]*background: #71b9ee;[^}]*color: var\(--ink\);/,
    );
    expect(globalStyles).toMatch(
      /div\[aria-label="Types"\]\s*span\s*{[^}]*background: #f3df28;[^}]*color: var\(--ink\);/,
    );
  });

  it('does not draw a triangle cursor on selected professional roster cards', () => {
    expect(globalStyles).not.toMatch(
      /button\[aria-pressed="true"\]::before\s*{[^}]*content:\s*"▶";/,
    );
  });

  it('styles the unified Trainer Card and embedded career PC', () => {
    expect(declarationsFor('.trainer-card')).toContain('#f3df28');
    expect(declarationsFor('.trainer-card__walk-viewport')).toContain('border-radius: 50%');
    expect(globalStyles).toMatch(
      /\.trainer-screen\s*{[^}]*display: grid;[^}]*gap:/,
    );
    expect(globalStyles).toMatch(
      /\/\* Party roster \*\/\s*\.career-pc\s*{[^}]*#f3df28;/,
    );
    expect(declarationsFor('.career-pc__header')).toContain('#f3df28');
    expect(declarationsFor('dialog.pokedex-entry[open]')).toContain('#fffbd8');
    expect(declarationsFor('.trainer-card nav a')).toContain('color: var(--ink)');
  });

  it('fits two published roster tabs and keeps informational cards non-interactive', () => {
    expect(globalStyles).not.toMatch(/nav\[aria-label=/);
    expect(globalStyles).toMatch(
      /\.career-pc > \.career-pc__roster-nav\s*{[^}]*padding: 0\.55rem 0\.55rem 0;/,
    );
    expect(globalStyles).toMatch(
      /\[role="tablist"\][\s\S]*grid-template-columns:\s*repeat\(2,/,
    );
    expect(globalStyles).toMatch(
      /\.career-pc > \[role="tabpanel"\] > ul\.party-grid\s*{[^}]*display: grid;/,
    );
    expect(globalStyles).toContain('.party-card--informational');
    expect(globalStyles).toMatch(
      /\.party-card--informational[\s\S]*cursor:\s*default/,
    );
  });

  it('keeps the trainer-only scene proportional, centered, pixelated, and facing right', () => {
    expect(globalStyles).toMatch(
      /\.trainer-card__walk-viewport\s*{[^}]*aspect-ratio: 1;/,
    );
    expect(globalStyles).toMatch(
      /\.trainer-walk-scene\s*{[^}]*overflow: hidden;/,
    );
    expect(globalStyles).toMatch(
      /\.trainer-walk-trainer\s*{[^}]*top: 0;[^}]*bottom: 0;[^}]*left: 50%;[^}]*z-index: 2;[^}]*width: 66\.6667%;[^}]*height: 100%;[^}]*overflow: hidden;[^}]*transform: translateX\(-50%\);/,
    );
    expect(globalStyles).toMatch(
      /\.trainer-walk-strip\s*{[^}]*width: 300%;[^}]*height: 100%;[^}]*image-rendering: pixelated;[^}]*transform: scaleX\(1\);/,
    );
    expect(globalStyles).not.toMatch(/trainer-walk-companion/);
    expect(globalStyles).not.toMatch(/gengar-walk-cycle/);
  });

  it('fills the square picture panel while preserving the trainer frame aspect ratio', () => {
    const sceneRule = globalStyles.match(/\.trainer-walk-scene\s*{([^}]*)}/)?.[1] ?? '';
    const trainerRule =
      globalStyles.match(/\.trainer-walk-trainer\s*{([^}]*)}/)?.[1] ?? '';
    const trainerWidth = trainerRule.match(/width:\s*([\d.]+)%/)?.[1];

    expect(sceneRule).toMatch(/width:\s*100%;/);
    expect(sceneRule).toMatch(/aspect-ratio:\s*1;/);
    expect(trainerWidth).toBeDefined();
    expect(Number(trainerWidth)).toBeCloseTo((2 / 3) * 100, 3);
  });

  it('normalizes three equal trainer frames to a 32-to-48-pixel visible chibi', () => {
    const strip = inspectRgbaPng(trainerStripSource);
    const visibleHeightAt48Pixels =
      ((strip.alphaBottom - strip.alphaTop) / strip.height) * 48;

    expect(strip.width % 3).toBe(0);
    expect(strip.frameBounds.every(({ bottom, top }) => bottom > top)).toBe(true);
    expect(new Set(strip.frameBounds.map(({ bottom }) => bottom)).size).toBe(1);
    expect(visibleHeightAt48Pixels).toBeGreaterThanOrEqual(32);
    expect(visibleHeightAt48Pixels).toBeLessThanOrEqual(48);
    expect(visibleHeightAt48Pixels).toBeCloseTo(40, 0);
  });

  it('uses dark readable text throughout the shared DS palette', () => {
    expect(globalStyles).toMatch(
      /\.trainer-card h1\s*{[^}]*color: var\(--ink\);/,
    );
    expect(globalStyles).toMatch(
      /\.career-pc__header\s*>\s*h2\s*{[^}]*background: #71b9ee;[^}]*color: var\(--ink\);/,
    );
    expect(globalStyles).toMatch(
      /\.party-grid button\s*,[\s\S]*?\.party-card--informational\s*{[^}]*background: #d9c94b;[^}]*color: var\(--ink\);/,
    );
    expect(globalStyles).toMatch(
      /\.party-card__name\s*{[^}]*color: var\(--ink\);/,
    );
    expect(globalStyles).toMatch(
      /\.pokedex-entry__organization\s*{[^}]*color: var\(--ink\);/,
    );
  });

  it('wraps results and gives roster sprites a separate track', () => {
    expect(declarationsFor('.party-card__copy')).toContain('overflow-wrap: anywhere');
    expect(declarationsFor('.party-grid button')).toContain('minmax(0, 1fr)');
    expect(declarationsFor('.party-card__result')).toContain('background: #fffbd8');
  });

  it('gives sprite fallbacks a stable high-contrast backplate on every surface', () => {
    expect(globalStyles).toMatch(
      /\.pixel-sprite--fallback\s*{[^}]*background: var\(--screen-white\);[^}]*color: var\(--ink\);/,
    );
  });

  it('uses one roster column by default and two columns from 768 pixels', () => {
    expect(globalStyles).toContain('min-width: 44px');
    expect(globalStyles).toContain('min-height: 44px');
    expect(globalStyles).toMatch(
      /ul\.party-grid\s*{[\s\S]*?grid-template-columns: minmax\(0, 1fr\);/,
    );
    expect(globalStyles).toMatch(/@media\s*\(min-width:\s*768px\)/);
    expect(globalStyles).toMatch(
      /@media\s*\(min-width:\s*768px\)[\s\S]*?ul\.party-grid[\s\S]*?grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/,
    );
  });

  it('only floats the music control when the side gutter can fit it', () => {
    expect(globalStyles).toMatch(/@media \(min-width: 90rem\)\s*{\s*\.music-control\s*{\s*position: fixed/);
    expect(declarationsFor('.career-pc__header > h2')).not.toContain('grid-row: span 2');
    expect(declarationsFor('.music-control')).toMatch(/position:\s*fixed;/);
    expect(declarationsFor('.music-control')).toMatch(/left:\s*0\.75rem;/);
    expect(declarationsFor('.music-control')).toMatch(/bottom:\s*0\.75rem;/);
    expect(declarationsFor('.music-control')).toMatch(/z-index:\s*20;/);
  });

  it('uses pixel rendering and all four restrained motion treatments', () => {
    expect(globalStyles).toContain('image-rendering: pixelated');
    expect(globalStyles).toContain('@keyframes boot');
    expect(globalStyles).not.toContain('dialogue-reveal');
    expect(globalStyles).toContain('@keyframes trainer-blink');
    expect(globalStyles).toContain('@keyframes heartbeat');
    expect(globalStyles).toMatch(/button:is\(:hover, :focus-visible\) \.pixel-sprite__frame--b[^{]*\{[^}]*animation-name: react-b/);
    expect(globalStyles).toContain('pixel-landscape-bg.webp');
    expect(globalStyles).not.toContain('760ms');
    expect(globalStyles).toContain('@keyframes sprite-frame-a');
    expect(globalStyles).toContain('@keyframes sprite-frame-b');
  });

  it('distinguishes non-interactive skills from raised buttons and keeps motion optional', () => {
    const skill = declarationsFor('.pokedex-entry ul[aria-label="Moves"] li');
    expect(skill).not.toContain('box-shadow');
    expect(declarationsFor('dialog.pokedex-entry ul[aria-label="Moves"]')).toContain('font-size: 1.125rem');
    expect(globalStyles).toMatch(/prefers-reduced-motion: no-preference[\s\S]+\.music-bars/);
    expect(declarationsFor('.scroll-cue')).not.toMatch(/top:\s*-/);
  });

  it('wraps move badges and returns detail sprites to their idle pose after reacting', () => {
    expect(declarationsFor('dialog.pokedex-entry ul[aria-label="Moves"]')).toContain('flex-wrap: wrap');
    expect(declarationsFor('.pokedex-entry__intro .pixel-sprite[data-animate="true"] .pixel-sprite__frame'))
      .toMatch(/animation:.*var\(--reaction\)[^;]*,\s*var\(--pose\)[^;]*infinite/);
  });

  it('presents roster details as a fixed modal with a backdrop', () => {
    expect(declarationsFor('.pokedex-entry__body')).toContain('overflow: auto');
    expect(declarationsFor('html:has(dialog[open])')).toContain('overflow: hidden');
    expect(globalStyles).toMatch(
      /dialog\.pokedex-entry\[open\][\s\S]*position: fixed;[\s\S]*width: min\(calc\(100% - 1rem\), 48rem\);[\s\S]*max-height: calc\(100dvh - 1rem\);[\s\S]*overflow: auto;/,
    );
    expect(globalStyles).toMatch(/dialog\.pokedex-entry::backdrop\s*{/);
    expect(globalStyles).toMatch(
      /dialog\.pokedex-entry\[open\][\s\S]*?background:[\s\S]*?#fffbd8;/,
    );
    expect(declarationsFor('dialog.pokedex-entry::backdrop')).toMatch(
      /background:\s*rgba\(12,\s*23,\s*32,\s*0\.42\);/,
    );
  });

  it('collapses motion for system and in-app reduced-motion preferences', () => {
    expect(globalStyles).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/);
    expect(globalStyles).toContain('[data-reduced-motion="true"]');
    expect(globalStyles).toContain('animation-duration: 0.01ms !important');
    expect(globalStyles).toContain('transition-duration: 0.01ms !important');
    expect(declarationsFor('.pokedex-entry__highlight')).not.toContain('clip-path');
    expect(globalStyles).toMatch(
      /prefers-reduced-motion:[\s\S]*\.pixel-sprite__frame--b[\s\S]*opacity: 0 !important/,
    );
    expect(globalStyles).toMatch(
      /data-reduced-motion="true"[\s\S]*\.pixel-sprite__frame--b[\s\S]*opacity: 0 !important/,
    );
    expect(globalStyles).toMatch(
      /prefers-reduced-motion:[\s\S]*\.trainer-walk-strip[\s\S]*animation: none !important/,
    );
    expect(globalStyles).toMatch(
      /data-reduced-motion="true"[\s\S]*\.trainer-walk-strip[\s\S]*animation: none !important/,
    );
  });

  it('supplies portfolio metadata without introducing an unapproved theme color', () => {
    expect(documentSource).toContain(
      'content="Software engineering and data science portfolio for Keshav Goel."',
    );
    expect(documentSource).toContain('name="theme-color" content="#5596df"');
  });
});
