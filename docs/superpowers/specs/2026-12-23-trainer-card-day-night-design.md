# Trainer Card flip and local sky

Keep the professional profile first. Give visitors a quick look at Keshav's interests without interrupting the résumé or project flow. Keep the same pixel font, stepped animation, yellow frames and blue controls.

## Approaches

Keshav chose a simple card back over clickable Pokédex entries. Popups could hold photos and stories, but six captions fit on the card and need no navigation. Keep Experience and Projects as the only roster tabs. For the sky, use the visitor's clock and the existing landscape. Fixed local hours keep it automatic without asking for location or adding a settings panel.

## Trainer Card

Start on the professional side on each fresh visit. A small FLIP button beside the trainer ID switches the central panel to the following six existing pixel sprites with a title and caption each. BACK in the same spot returns to the profile.

| Interest | Caption |
| --- | --- |
| Bhangra | Captain |
| Sigma Beta Rho | Fundraising & Academic Lead |
| Games & Collecting | Pokémon · Destiny 2 · League · Elden Ring |
| Hiking | Exploring trails |
| Music | House & R&B |
| Food | Trying new restaurants |

These are labels, not buttons. Use three columns on desktop and two on small screens. Keep the résumé, GitHub, LinkedIn and email controls in place on both sides. Use a short stepped flip, or an instant swap for reduced motion. Keep keyboard focus on the toggle and expose only the active face to screen readers. Don't change the URL, selected roster, or music when flipping.

## Local sky

Change only the scenery behind the cards. Use peach sunrise from 05:00, the original daytime scene from 08:00, orange and purple sunset from 17:00, and a deep blue sky with pixel stars and a moon from 20:00 until 05:00. Use local time on page load, update at each boundary and recheck when the tab becomes visible. Keep the coastline and grass aligned across phases. Place sky details in exposed margins where space allows, never over content.

## Checks

Check keyboard and touch in both directions, reduced motion, all six captions, professional links, and unchanged roster navigation. Verify the four clock boundaries, overnight behavior and returning to an open tab. Inspect both sides on a narrow phone and a 1366×768 laptop for clipping and avoid shifting the roster on desktop. Run the full tests and production build.
