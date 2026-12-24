import { getRoster } from './portfolioData';

export type Photo = { src: string; alt: string; caption?: string };
export type Album = {
  previews: string[];
  photos?: Photo[];
  thumbnails?: boolean;
  description?: string;
};
export const hiking: Album = { previews: ['Franconia Ridge', 'Mount Monadnock', 'Acadia'] };
const albums: Record<string, Album> = {
  bhangra: {
    previews: ['Competition stage', 'Team showcase', 'Final formation'],
    description: 'Captain · BU Bhangra',
  },
  'sigma-beta-rho': {
    previews: ['Chapter photo', 'Fundraiser', 'Brotherhood night'],
    description: 'Fundraising & Academic Lead',
    thumbnails: true,
  },
  'games-collecting': { previews: ['Card binder', 'Favorite pull', 'Collection shelf'] },
  reading: { previews: ['Currently reading', 'Last finished', 'Up next'] },
  music: { previews: [] },
  'food-explorer': { previews: ['Spicy ramen', 'Margherita pizza', 'Salmon nigiri'] },
  memories: { previews: ['Us', 'Friends', 'Little moments'], thumbnails: true },
  fitness: { previews: ['Push day', 'Pull day', 'Leg day'] },
};
export const interests = getRoster('interests')!.entries.map((entry) => ({
  ...entry,
  ...albums[entry.id],
}));

// Illustrative content only, kept separate from the trainer's actual profile.
export type ListPanel = { title: string; rows: [string, string?][] };
export const games: Record<string, ListPanel> = {
  Pokémon: {
    title: 'Favorite games',
    rows: [
      ['Pokémon Platinum', 'DS'],
      ['Pokémon Emerald', 'GBA'],
    ],
  },
  'Destiny 2': { title: 'Favorite raids', rows: [['Last Wish'], ['Deep Stone Crypt']] },
  'Elden Ring': {
    title: 'Favorite bosses',
    rows: [
      ['Malenia', 'Haligtree'],
      ['Radahn', 'Caelid'],
    ],
  },
  League: {
    title: 'Favorite champions',
    rows: [
      ['Ahri', 'Mid'],
      ['Jhin', 'Bot'],
    ],
  },
};
export const samples: Record<string, ListPanel> = {
  bhangra: { title: 'Favorite sets', rows: [['BU Bhangra'], ['Boston Bhangra']] },
  reading: {
    title: 'All-time favorites',
    rows: [
      ['The Martian', 'Andy Weir'],
      ['1984', 'George Orwell'],
    ],
  },
  music: {
    title: 'On repeat · House & R&B',
    rows: [
      ['Disclosure', 'Latch'],
      ['SZA', 'Good Days'],
      ['KAYTRANADA', 'Lite Spots'],
      ['Frank Ocean', 'Pink + White'],
    ],
  },
  'food-explorer': {
    title: 'Favorite restaurants',
    rows: [
      ['Yume Wo Katare', '9.6 / 10'],
      ['Regina Pizzeria', '9.3 / 10'],
      ['O Ya', '9.1 / 10'],
    ],
  },
};
export const books = [
  ['Project Hail Mary', 'Andy Weir'],
  ['Dune', 'Frank Herbert'],
  ['The Hobbit', 'J.R.R. Tolkien'],
];
export const trails = [
  ['New Hampshire', '8.9 mi', '3,900 ft'],
  ['New Hampshire', '4.0 mi', '1,800 ft'],
  ['Maine', '3.2 mi', '800 ft'],
];
export const lifts: ListPanel['rows'][] = [
  [
    ['Bench press', 'Chest'],
    ['Shoulder press', 'Shoulders'],
    ['Triceps pushdown', 'Triceps'],
  ],
  [
    ['Pull-ups', 'Back'],
    ['Cable rows', 'Back'],
    ['Hammer curls', 'Biceps'],
  ],
  [
    ['Squats', 'Quads'],
    ['Romanian deadlift', 'Hamstrings'],
    ['Calf raises', 'Calves'],
  ],
];
