# Keshav's Career PC

A Pokémon PC-inspired portfolio built with React, TypeScript, and Vite.

## Interest photos

Flip the Trainer Card and select an interest. Photo albums use three pixel previews until
you add images to `public/interests/` and set the matching entry in `src/data/interestAlbums.ts`
to include `photos: [{ src: '/interests/example.jpg', alt: 'Describe the scene', caption: 'Optional caption' }]`.
For Fitness, set Gym images on `fitness` and trail images on `hiking`. Music is a silent example panel.
The labeled sample lists in that file are illustrative, not live activity or confirmed favorites.
Only listed photos appear. The arrow keys browse photos; Escape shrinks an enlarged photo or closes the album.

## Experience

The portfolio has two panels and a shareable detail view:

1. The **Trainer Card** introduces Keshav, shows the chibi trainer scene, links to the
   résumé and professional profiles, and provides a separate **Keshav's Pokémon** card.
2. **Keshav's PC** contains exactly two roster tabs. **Experience** lists AWS,
   DraftKings, Yale Gerstein Lab, ProcureMate AI, Johnson & Johnson, and WPS Data Lab; **Projects** lists
   Remetra, ForgetMeNot, and BreatheEasy.
3. Selecting any roster card opens its route-driven Pokédex-style detail dialog. A
   detail can also be opened directly at `/pokemon/:tab/:entryId`. Previous and Next stay in the current roster. Back returns to the original card.

The published résumé at `public/resume.pdf` is sourced from the updated
`/Users/keshavgoel/Downloads/Keshav Goel Resumes/KeshavGoelResume_Updated.pdf`
file and is checked byte-for-byte as part of release verification.

Flip the Trainer Card to see six interests, then select Back to return to the
professional profile. Both sides keep the same links. Reduced motion swaps
the two sides instantly. The landscape follows the visitor's local clock:
sunrise at 05:00, daytime at 08:00, sunset at 17:00 and night at 20:00.
No location permission is needed.

Open or download the résumé from the Trainer Card. Email opens a mail client;
Copy email also works without one and shows the address if copying is blocked.
Tab moves between cards and arrow keys follow the grid. Escape closes details.
Music starts automatically when the browser allows it. If autoplay is
blocked, the first click or tap anywhere retries playback once. If playback
still fails, select Play to try again. SFX start off. The controls remember
separate choices and stay in the header unless there is room for Music in
the bottom-left margin. Reduced motion uses still sprites.
Each detail footer controls the same player, so switching entries keeps the track position.

The ForgetMeNot portal preview comes from [the project repository](https://github.com/keshavgoel787/ForgetMeNot/blob/main/Patient_Portal.png).
BreatheEasy shows the [original route screenshot](https://github.com/Joeweh/BreatheEasy/blob/basiclayout/assets/mobile-demo-6-1-2024.png).
Remetra's illustrated walkthrough follows the [project documentation](https://github.com/GenerateNU/remetra); it is not a screenshot.

Each published project has a 1200×630 pixel-art share card in
`public/projects/<id>-share.png`. The Vite build creates a copy of the app HTML
with project-specific social metadata at `dist/pokemon/projects/<id>.html`.
When adding a project, include its PNG and a matching rewrite before the
catch-all in `vercel.json`. Assign each new experience or project the next unused
`dexNumber`. Keep existing numbers stable to match published share cards.

Vercel Analytics and Umami record page views. Optional Umami events cover
résumé opens/downloads, GitHub, LinkedIn, email clicks/copies, entry opens,
project repositories and successful user-initiated music playback. The only
custom event property is the public roster entry ID. No clipboard data is sent.

## Local development

```sh
npm install
npm run dev
```

## Verification and preview

```sh
npm test
npm run build
npm run preview
```

`npm run dev` starts the Vite development server. `npm test` runs the Vitest suite,
`npm run build` produces the static `dist/` output, and `npm run preview` serves that
output for a local release check.

## Deployment

Deploy the generated `dist/` directory as a static site. Serve project detail
URLs from their generated HTML files and fall back to `/index.html` for other
application routes so direct links such as
`/pokemon/projects/remetra` and retained legacy links such as
`/pc/experience/draftkings` load the application. Netlify-compatible hosts can use
`public/_redirects`; Vercel can use `vercel.json`.

Deployment and DNS changes, including changes for `keshavgoel.dev`, require explicit
user approval. This repository's verification workflow does not deploy or modify DNS.

## Entertainment poster credits

Film posters via Wikipedia: [Parasite](<https://en.wikipedia.org/wiki/Parasite_(2019_film)>), [Everything Everywhere All at Once](<https://en.wikipedia.org/wiki/Everything_Everywhere_All_at_Once>), [Life of Pi](<https://en.wikipedia.org/wiki/Life_of_Pi_(film)>), [Dune: Part Two](<https://en.wikipedia.org/wiki/Dune:_Part_Two>), [Sinners](<https://en.wikipedia.org/wiki/Sinners_(2025_film)>), [Marty Supreme](<https://en.wikipedia.org/wiki/Marty_Supreme>).

Series posters via TVmaze: [Devilman Crybaby](<https://www.tvmaze.com/shows/30915/devilman-crybaby>), [Cyberpunk: Edgerunners](<https://www.tvmaze.com/shows/48945/cyberpunk-edgerunners>), [Arcane](<https://www.tvmaze.com/shows/55138/arcane-league-of-legends>), [Breaking Bad](<https://www.tvmaze.com/shows/169/breaking-bad>), [Jujutsu Kaisen](<https://www.tvmaze.com/shows/48450/jujutsu-kaisen>), [Bleach: Thousand-Year Blood War](<https://www.tvmaze.com/shows/80375/bleach-thousand-year-blood-war>), [The Amazing World of Gumball](<https://www.tvmaze.com/shows/3134/the-amazing-world-of-gumball>), [Regular Show](<https://www.tvmaze.com/shows/868/regular-show>).

## Reading cover credits

- Penguin Random House: [The Secret History](https://www.penguinrandomhouse.com/books/176619/the-secret-history-by-donna-tartt/9781400031702/) and [The Brothers Karamazov](https://www.penguinrandomhouse.com/books/42256/the-brothers-karamazov-by-fyodor-dostoevsky/).
- VIZ Media: [Shiver](https://www.viz.com/manga-books/manga/junji-ito/product/5358).

## Games & Collecting image credits

- Pokémon TCG: card images supplied by Keshav Goel.
- Destiny 2 (Bungie), via Destinypedia: [Vow of the Disciple](<https://www.destinypedia.com/Vow_of_the_Disciple>), [Spire of Stars](<https://www.destinypedia.com/Spire_of_Stars>), [Deep Stone Crypt](<https://www.destinypedia.com/Deep_Stone_Crypt_(raid)>).
- Elden Ring (FromSoftware / Bandai Namco), via Eldenpedia: [Midra](<https://eldenring.wiki.gg/wiki/Midra,_Lord_of_Frenzied_Flame>), [Dragonlord Placidusax](<https://eldenring.wiki.gg/wiki/Dragonlord_Placidusax>), [Bayle](<https://eldenring.wiki.gg/wiki/Bayle_the_Dread>).
- League of Legends (Riot Games): Sylas, Samira and Nilah splash art from [Data Dragon](https://developer.riotgames.com/docs/lol#data-dragon_champions).

## Music credit

The site loops a 53.83-second edit of the credited track at 160 kbps.
If the local recording fails to load, the player tries the original CloudFront file.
Browser autoplay restrictions do not trigger that download.

Background music: [Littleroot Town - Pokémon Omega Ruby & Alpha Sapphire Music Extended HD](https://www.youtube.com/watch?v=zRGCzCn5azI&t=1s), credited to [Craig Maywell Vlogs](https://www.youtube.com/@NewBrawlgamemusic2). Used with permission for non-commercial use.
