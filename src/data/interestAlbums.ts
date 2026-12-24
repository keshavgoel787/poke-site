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
  hiking: { description: 'When I need to recharge, I like to get outside and explore a trail.' },
  music: { description: 'I love finding new music, especially house and R&B.' },
  'food-explorer': { description: 'I’m a big foodie. I love trying new restaurants.' },
};

export const interests = getRoster('interests')!.entries.map((entry) => ({
  ...entry,
  ...albums[entry.id],
}));
