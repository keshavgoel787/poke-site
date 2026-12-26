import { getRoster } from './portfolioData';

export type Photo = { src: string; alt: string; caption?: string };
export type Album = {
  previews: string[];
  photos?: Photo[];
  thumbnails?: boolean;
  description?: string;
  story?: string;
  panel?: ListPanel;
  links?: { label: string; href: string }[];
};
export const hiking: Album = { previews: ['Franconia Ridge', 'Mount Monadnock', 'Acadia'] };
function posters(items: [string, string][]): Album {
  return {
    previews: [],
    photos: items.map(([id, title]) => ({
      src: `/interests/entertainment/${id}.webp`,
      alt: `Poster for ${title}`,
      caption: title,
    })),
  };
}

export const watchlists: Record<string, Album> = {
  Movies: posters([
    ['parasite', 'Parasite'],
    ['everything-everywhere', 'Everything Everywhere All at Once'],
    ['life-of-pi', 'Life of Pi'],
    ['dune-part-two', 'Dune: Part Two'],
    ['sinners', 'Sinners'],
    ['marty-supreme', 'Marty Supreme'],
  ]),
  Shows: posters([
    ['devilman', 'Devilman Crybaby'],
    ['cyberpunk', 'Cyberpunk: Edgerunners'],
    ['arcane', 'Arcane'],
    ['breaking-bad', 'Breaking Bad'],
    ['jujutsu-kaisen', 'Jujutsu Kaisen'],
    ['bleach', 'Bleach: Thousand-Year Blood War'],
    ['gumball', 'The Amazing World of Gumball'],
    ['regular-show', 'Regular Show'],
  ]),
};
const albums: Record<string, Album> = {
  bhangra: {
    previews: ['Competition stage', 'Team showcase', 'Final formation'],
    photos: [
      {
        src: '/interests/bhangra/stage.webp',
        alt: 'BU Bhangra dancers raising their arms in unison on an orange-lit stage',
        caption: 'BU Bhangra on stage',
      },
      {
        src: '/interests/bhangra/step.webp',
        alt: 'A dancer in a silver turban lifting one knee with teammates behind him',
        caption: 'Mid-step',
      },
      {
        src: '/interests/bhangra/formation.webp',
        alt: 'Dancers in black and gold outfits and colorful scarves performing in formation',
        caption: 'In formation',
      },
      {
        src: '/interests/bhangra/canes.webp',
        alt: 'Two dancers holding red canes overhead under purple stage lights',
        caption: 'Cane routine',
      },
      {
        src: '/interests/bhangra/backstage.webp',
        alt: 'Five teammates in performance outfits posing in front of a black curtain',
        caption: 'Backstage',
      },
      {
        src: '/interests/bhangra/team.webp',
        alt: 'The BU Bhangra team gathered in the hallway in matching embroidered outfits',
        caption: 'With the team',
      },
    ],
    description: 'Captain · BU Bhangra',
    story:
      'I joined BU Bhangra in fall 2024, took a short break during the 2025–26 school year, and now I’m back as captain. Bhangra is a huge part of who I am. It’s pushed me creatively and physically and made me a better person. I can’t wait to see where Bhangra takes me next. Watch out for BU Bhangra at upcoming comps!',
    links: [{ label: 'BU Bhangra Instagram', href: 'https://www.instagram.com/bubhangra/' }],
  },
  'sigma-beta-rho': {
    previews: [],
    photos: [
      {
        src: '/interests/sigma-beta-rho/chapter.webp',
        alt: 'Sigma Beta Rho brothers in chapter jackets gathered by the water',
        caption: 'Chapter photo',
      },
      {
        src: '/interests/sigma-beta-rho/letters.webp',
        alt: 'Brothers in suits posing behind large red, black, and green Sigma Beta Rho letters',
        caption: 'Behind the letters',
      },
      {
        src: '/interests/sigma-beta-rho/selfie.webp',
        alt: 'Two brothers taking a selfie in an auditorium',
        caption: 'In the crowd',
      },
      {
        src: '/interests/sigma-beta-rho/brotherhood.webp',
        alt: 'The chapter gathered in a lecture hall with brothers in matching red ties in front',
        caption: 'Together with the brothers',
      },
    ],
    description: 'Fundraising & Academic Lead',
    story:
      'I crossed in spring 2025 as #142, Brother Trion. Sigma Beta Rho pushed me to live out our three pillars: Society, Brotherhood, and Remembrance. It gave me a brotherhood I’ll carry with me for life.',
    links: [{ label: 'Northeastern Sigma Beta Rho Instagram', href: 'https://www.instagram.com/neusigrho/' }],
    thumbnails: true,
  },
  'games-collecting': { previews: [] },
  reading: {
    previews: [],
    photos: [
      {
        src: '/interests/reading/secret-history.webp',
        alt: 'Cover of The Secret History',
        caption: 'Currently reading · The Secret History by Donna Tartt',
      },
      {
        src: '/interests/reading/shiver.webp',
        alt: 'Cover of Shiver',
        caption: 'Last finished · Shiver by Junji Ito',
      },
      {
        src: '/interests/reading/brothers-karamazov.webp',
        alt: 'Cover of The Brothers Karamazov',
        caption: 'Up next · The Brothers Karamazov by Fyodor Dostoevsky',
      },
    ],
    panel: {
      title: 'All-time favorites',
      rows: [
        ['No Longer Human', 'Osamu Dazai'],
        ['Life of Pi', 'Yann Martel'],
        ['Murder on the Orient Express', 'Agatha Christie'],
        ['The Metamorphosis', 'Franz Kafka'],
        ['Hellstar Remina', 'Junji Ito'],
      ],
    },
  },
  music: { previews: [] },
  'food-explorer': { previews: ['Spicy ramen', 'Margherita pizza', 'Salmon nigiri'] },
  memories: { previews: ['Us', 'Friends', 'Little moments'], thumbnails: true },
  fitness: { previews: ['Push day', 'Pull day', 'Leg day'] },
};
export const interests = getRoster('interests')!.entries.map((entry) => ({
  ...entry,
  ...albums[entry.id],
}));

export const bhangraSets = [
  { team: 'BU Bhangra', event: 'Vice City Showdown 2025', video: 'jdgx5bwbik8' },
  { team: 'Gabroo Gulab Wargey', event: 'East Coast Showdown 2026', video: 'Bl8invTfdMU' },
  { team: 'Alamo City Bhangra', event: 'Bruin Bhangra 2023', video: 'hccR_yhMjDM' },
  { team: 'BU Bhangra', event: 'Boston Bhangra 2024', video: 'OJ3byWoAN7c' },
  { team: 'Fauj Bhangra', event: 'Bhangra at the Alamo 2025', video: 'tuGvOzOHwac' },
];

export type ListPanel = { title: string; rows: [string, string?][] };

function gallery(items: [string, string][]): Photo[] {
  return items.map(([id, caption]) => ({ src: `/interests/games/${id}.webp`, alt: caption, caption }));
}

export const games: Record<string, Album & { intro: string }> = {
  Pokémon: {
    intro: 'Some of my favorite cards',
    previews: [],
    photos: gallery([
      ['mew', 'Mew'],
      ['darkrai', 'Mega Darkrai ex'],
      ['giratina', 'Giratina VSTAR'],
      ['arceus', 'Arceus VSTAR'],
      ['palkia', 'Origin Forme Palkia VSTAR'],
      ['dialga', 'Origin Forme Dialga VSTAR'],
      ['slakoth', 'Slakoth'],
    ]),
    description: 'Favorite Pokémon: Gengar, Giratina, Rayquaza & Slaking',
    links: [{ label: 'Collectr · @lwsgl6', href: 'https://app.getcollectr.com/showcase/profile/@lwsgl6' }],
    panel: {
      title: 'Favorite games',
      rows: [
        ['Pokémon Platinum', 'DS'],
        ['Ultra Sun & Ultra Moon', '3DS'],
        ['Omega Ruby & Alpha Sapphire', '3DS'],
      ],
    },
  },
  'Destiny 2': {
    intro: 'Some of my favorite raids',
    previews: [],
    photos: gallery([
      ['vow', 'Vow of the Disciple'],
      ['spire', 'Spire of Stars'],
      ['crypt', 'Deep Stone Crypt'],
    ]),
    description: 'Favorite exotic: Sunshot',
    story: 'I’ve played for 500+ hours and lived through all the sunsets. I still miss the Red War campaign.',
    links: [{
      label: 'Destiny Tracker',
      href: 'https://destinytracker.com/destiny-2/profile/bungie/4611686018484404171/overview',
    }],
  },
  'Elden Ring': {
    intro: 'Some of my favorite bosses',
    previews: [],
    photos: gallery([
      ['midra', 'Midra, Lord of Frenzied Flame'],
      ['placidusax', 'Dragonlord Placidusax'],
      ['bayle', 'Bayle the Dread'],
    ]),
    description: 'Favorite weapon: Backhand Blades',
    story: 'I’ve died 1,000+ times. Dexterity builds are still my favorite.',
  },
  League: {
    intro: 'Some of my favorite champions to play',
    previews: [],
    photos: gallery([
      ['sylas', 'Sylas'],
      ['samira', 'Samira'],
      ['nilah', 'Nilah'],
    ]),
    description: 'Preferred roles: Mid, ADC',
    story: 'I peaked at Silver II and have played for 2,803 hours.',
    links: [
      { label: 'OP.GG', href: 'https://op.gg/lol/summoners/na/DalKhor-6974' },
      { label: 'Wasted on League', href: 'https://wol.gg/stats/na/DalKhor%20-6974/' },
    ],
  },
};

// Illustrative content only, kept separate from the trainer's actual profile.
export const samples: Record<string, ListPanel> = {
  'food-explorer': {
    title: 'Favorite restaurants',
    rows: [
      ['Yume Wo Katare', '9.6 / 10'],
      ['Regina Pizzeria', '9.3 / 10'],
      ['O Ya', '9.1 / 10'],
    ],
  },
};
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
