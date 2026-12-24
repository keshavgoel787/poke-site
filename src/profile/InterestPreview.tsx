import type { ReactNode } from 'react';
import { sprites } from '../pc/PixelSprite';

// Keep the preview art on a 160 × 72 pixel grid, including the thumbnail versions.
export function InterestPreview({ id, slide }: { id: string; slide: number }) {
  const n = slide % 3;
  const shapes: ReactNode[] = [];
  function rect(x: number, y: number, width: number, height: number, fill: string) {
    shapes.push(<rect key={shapes.length} {...{ x, y, width, height, fill }} />);
  }
  function icon(x: number, y: number, width: number, sprite = id, frame = n) {
    const { frameA, frameB } = sprites[sprite];
    shapes.push(
      <image
        key={shapes.length}
        href={frame % 2 && frameB ? frameB : frameA}
        x={x}
        y={y}
        width={width}
        height={width}
      />,
    );
  }
  const navy = '#172032',
    cream = '#fffbd8',
    gold = '#ffd056',
    blue = '#61acdc',
    red = '#ea5339';
  const skies: Record<string, string[]> = {
    bhangra: ['#302663', '#521f58', '#133957'],
    'sigma-beta-rho': ['#87cffa', '#ebad71', '#353764'],
    'games-collecting': ['#345788', '#40508f', '#3e7e80'],
    'food-explorer': ['#eb9359', '#9c5143', '#eca465'],
    gym: ['#27345a', '#235159', '#533457'],
  };
  if (skies[id]) rect(0, 0, 160, 72, skies[id][n]);
  if (id === 'bhangra') {
    for (let x = 0; x < 160; x += 8) {
      rect(x, 2, 5, 2, navy);
      rect(x + 1, 4, 3, 2, gold);
    }
    for (let j = 0; j < 13; j++) {
      rect(18 + j * 3, 6 + j * 4, 5 + j * 2, 4, '#f9b3de44');
      rect(137 - j * 5, 6 + j * 4, 5 + j * 2, 4, '#80bfff55');
    }
    rect(0, 56, 160, 16, navy);
    rect(0, 56, 160, 2, '#d475ec');
    for (let i = 0; i < 5; i++) {
      let w = i === 2 ? 46 : 32;
      icon(80 + (i - 2) * 29 - w / 2, 58 - w, w, id, i + n);
    }
    for (let i = 0; i < 21; i++) rect(i * 8, 65 - (i % 3) * 2, 5, 10, '#080f29');
  } else if (id === 'sigma-beta-rho') {
    rect(0, 54, 160, 18, '#5da246');
    rect(22, 21, 116, 35, '#a6503b');
    rect(18, 17, 124, 5, navy);
    for (let j = 0; j < 6; j++) rect(48 + j * 5, 5 + j * 2, 64 - j * 10, 2, cream);
    for (let i = 0; i < 7; i++) {
      rect(26 + i * 17, 26, 6, 24, cream);
      rect(34 + i * 17, 28, 7, 12, navy);
    }
    rect(61, 16, 38, 39, '#237c51');
    icon(66, 19, 28);
    for (let i = 0; i < 9; i++) {
      const x = 18 + i * 14,
        y = 44 + ((i + n) % 3) * 2;
      rect(x, y, 10, 10, navy);
      rect(x + 1, y + 4, 8, 7, ['#c77742', '#f1b279', '#a25833'][i % 3]);
      rect(x - 1, y + 11, 12, 12, i % 2 ? '#0f563d' : '#f6cf46');
      rect(x + 3, y + 12, 4, 4, cream);
    }
  } else if (id === 'games-collecting') {
    for (let j = 0; j < 3; j++) {
      const x = 11 + 48 * j,
        y = j === 1 ? 5 : 10;
      rect(x + 2, y + 2, 41, 56, navy);
      rect(x, y, 41, 56, gold);
      rect(x + 2, y + 2, 37, 52, cream);
      rect(x + 4, y + 9, 33, 30, [blue, '#b292e8', '#98d678'][j]);
      rect(x + 4, y + 4, 19, 3, navy);
      rect(x + 4, y + 42, 32, 2, navy);
      rect(x + 4, y + 47, 21, 2, navy);
      icon(x + 8, y + 10, 26, ['reading', 'games-collecting', 'food-explorer'][(j + n) % 3]);
    }
  } else if (id === 'reading') {
    rect(0, 0, 160, 72, ['#253464', '#523661', '#184452'][n]);
    for (let x = 0; x < 160; x += 9) {
      const y = 12 + ((x * 7) % 15);
      if (x > 42 && x < 114) continue;
      rect(x, y, 8, 57 - y, [blue, gold, red, '#74c597', '#c494ed'][(x + n) % 5]);
      rect(x, y + 4, 8, 2, cream);
      rect(x, 50, 8, 2, cream);
    }
    rect(0, 56, 160, 16, '#9a5134');
    rect(0, 56, 160, 4, '#ffc16c');
    rect(53, 56, 54, 3, navy);
    icon(48, 1, 64);
  } else if (id === 'memories') {
    const sky = [
      ['#9663aa', '#ff8e7b', '#ffbf77', '#77588f'],
      ['#383670', '#9363ae', '#fe9b92', '#423876'],
      ['#5998cc', '#8ddafa', '#fff1a5', '#2c8ea4'],
    ][n];
    sky.forEach((c, j) => rect(0, [0, 16, 30, 44][j], 160, 30, c));
    const sun = [104, 36, 78][n];
    rect(sun - 8, 21, 16, 23, cream);
    rect(sun - 11, 25, 22, 19, cream);
    for (let j = 0; j < 6; j++) rect(sun - 10 + (j % 3) * 3, 45 + j * 3, 19 - j * 2, 1, gold);
    for (let x of [16, 54, 123, 141]) {
      rect(x, 10 + (x % 9), 1, 5, cream);
      rect(x - 2, 12 + (x % 9), 5, 1, cream);
    }
    if (n === 1)
      for (let j = 0; j < 16; j++) {
        const y = 24 + ((j * 7) % 18);
        rect(j * 10, y, 10, 45 - y, navy);
        rect(j * 10 + 2, y + 3, 2, 2, gold);
      }
    rect(0, 61, 160, 11, navy);
    function person(x: number, y: number, shirt: string) {
      rect(x - 6, y, 12, 3, navy);
      rect(x - 8, y + 3, 16, 11, navy);
      rect(x - 5, y + 14, 10, 3, navy);
      rect(x - 9, y + 17, 18, 20, navy);
      rect(x - 7, y + 18, 14, 14, shirt);
    }
    if (!n) {
      person(58, 28, blue);
      person(74, 31, red);
      rect(63, 17, 4, 3, red);
      rect(69, 17, 4, 3, red);
      rect(63, 20, 10, 3, red);
      rect(65, 23, 6, 2, red);
      rect(67, 25, 2, 2, red);
    }
    if (n === 1) [gold, red, blue, cream].forEach((c, j) => person(60 + j * 18, 27 + (j % 2) * 4, c));
    if (n === 2) {
      rect(48, 58, 64, 5, '#855435');
      for (let x of [61, 87]) {
        rect(x, 39, 15, 19, cream);
        rect(x, 43, 15, 10, red);
        rect(x - 2, 37, 19, 3, navy);
        rect(x + 5, 29, 3, 8, cream);
      }
    }
  } else if (id === 'hiking') {
    rect(0, 0, 160, 72, ['#87d8fa', '#efa674', '#69539c'][n]);
    rect(113, 6, 16, 16, cream);
    rect(110, 9, 22, 10, cream);
    for (let j = 0; j < 14; j++) {
      rect(44 - j * 5, 9 + j * 3, 8 + j * 10, 3, j < 3 ? cream : '#5781af');
      rect(95 - j * 4, 20 + j * 3, 6 + j * 8, 3, j < 2 ? cream : '#38658c');
    }
    rect(0, 49, 160, 23, '#7ab650');
    for (let j = 0; j < 9; j++)
      rect(78 + Math.round(Math.sin(j + n) * 7) - j, 48 + j * 3, 5 + j * 3, 3, '#f3c175');
    for (let x of [4, 22, 126, 143]) {
      rect(x + 6, 46, 4, 18, navy);
      for (let j = 0; j < 6; j++) rect(x + 7 - j * 2, 30 + j * 4, 3 + j * 4, 4, '#17584c');
    }
    icon(49, 30, 29);
  } else if (id === 'gym') {
    rect(0, 53, 160, 19, navy);
    rect(0, 53, 160, 2, blue);
    for (let x of [15, 140]) {
      rect(x, 6, 5, 48, navy);
      rect(x + 1, 6, 2, 46, blue);
      for (let j = 0; j < 6; j++) rect(x + 1, 9 + j * 7, 2, 2, navy);
      rect(x - 7, 51, 19, 4, navy);
      for (let j = 0; j <= n; j++) rect(x - 5, 46 - j * 5, 15, 4, [gold, red, blue][j]);
    }
    rect(14, 17, 132, 3, cream);
    rect(14, 20, 132, 2, navy);
    for (let x of [24, 32, 121, 129]) {
      rect(x, 8, 7, 22, navy);
      rect(x + 1, 10, 5, 18, blue);
    }
    rect(53, 57, 54, 3, '#0c1123');
    icon(48, 1, 64);
  } else if (id === 'food-explorer') {
    for (let x = 0; x < 160; x += 12)
      for (let y = 0; y < 72; y += 12) if ((x + y) % 24 === 0) rect(x, y, 12, 12, '#fff2bf40');
    rect(43, 59, 75, 4, '#944a35');
    if (!n) {
      rect(44, 22, 72, 16, navy);
      for (let i = 0; i < 6; i++) {
        rect(46 + i * 4, 38 + i * 4, 68 - i * 8, 4, navy);
        rect(49 + i * 4, 38 + i * 4, 62 - i * 8, 4, i === 1 ? red : cream);
      }
      rect(47, 25, 66, 10, '#b55325');
      for (let j = 0; j < 9; j++) rect(51 + j * 6, 28 + (j % 2) * 3, 7, 3, gold);
      rect(59, 18, 13, 13, cream);
      rect(62, 21, 7, 7, gold);
      for (let i = 0; i < 12; i++) {
        rect(87 + i * 3, 29 - i * 2, 4, 2, navy);
        rect(97 + i * 3, 29 - i * 2, 4, 2, navy);
      }
      for (let x of [57, 74, 84])
        for (let i = 0; i < 4; i++) rect(x + (i % 2) * 2, 4 + i * 3, 3, 3, cream);
    } else {
      rect(43, 25, 74, 30, cream);
      rect(48, 20, 64, 39, cream);
      rect(53, 23, 54, 27, n === 1 ? gold : red);
      for (let i = 0; i < 5; i++) rect(56 + i * 10, 28 + (i % 2) * 10, 6, 6, n === 1 ? red : cream);
    }
  }

  return (
    <svg
      className="album__preview"
      aria-hidden="true"
      viewBox="0 0 160 72"
      shapeRendering="crispEdges"
      preserveAspectRatio="xMidYMid slice"
    >
      {shapes}
    </svg>
  );
}
