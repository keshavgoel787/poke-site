import { getRoster } from './portfolioData';

type Album = {
  description: string;
  photos?: { src: string; alt: string; caption?: string }[];
};

const albums: Record<string, Album> = {
  bhangra: { description: 'I dance Bhangra and captain my team.' },
  'sigma-beta-rho': {
    description: 'I lead fundraising and academics for my fraternity, Sigma Beta Rho.',
  },
  'games-collecting': {
    description:
      'I collect Pokémon cards and play the games, too. My other favorites are Destiny 2, League of Legends and Elden Ring.',
  },
  reading: { description: 'My bookshelf' },
  memories: { description: 'Life in photos' },
  fitness: { description: 'Gym & hiking' },
  music: { description: 'I love finding new music, especially house and R&B.' },
  'food-explorer': { description: 'I’m a big foodie. I love trying new restaurants.' },
};

export const interests = getRoster('interests')!.entries.map((entry) => ({
  ...entry,
  ...albums[entry.id],
}));
