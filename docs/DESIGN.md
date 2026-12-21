# Starbounded visual identity

Starbounded is an independent software studio in Canada. The site speaks as "we". The home page is about the studio; LuxEngine has its own pages.

## The idea

The logo is a star held between two bounding-box corners. The home page opens on a night sky over the curve of a world, and does the same thing: drag across the stars and the ones inside the bounds join into a constellation.

Each project has its own constellation (`components/Constellation.tsx`): a lantern for LuxEngine, a rocket for the launcher, the mark for this site. A new project needs a new figure. `lib/stars.ts` places the stars and `components/NightSky.tsx` draws them.

## Colour

- **Dark** (default) is a night sky: deep blue, not black. **Light** is a printed star atlas: ink stars on cool white paper.
- **Star yellow** marks stars someone has joined, the star in the logo, and the main button. In light mode, joined stars are burnt orange because yellow doesn't show on paper.
- **LuxEngine** pages set `data-product="lux"`, which swaps the action colours for the violet in its logo. The LuxEngine logo is only used for LuxEngine.
- Tokens are at the top of `app/base.css`.

## Type

Mona Sans, with headlines at the wide end of its width axis. Two weights, 400 and 600. JetBrains Mono is only for commands and code.

## Pages

- `/` is Starbounded: the night sky, what we're making, the studio, contact.
- `/lux` is LuxEngine: what it does, captures, what's missing, how to build it.
- `/lux/roadmap` is the live project board.
- `/docs` is the LuxEngine documentation, with search.

The header changes with the section. On LuxEngine pages it shows the engine's logo and links, and the Starbounded mark leads back to the studio.

## Rules that keep it honest

- Only projects whose repositories are public appear on the site.
- Images are real captures, shown straight-on and uncropped.
- Say what works, what is partial, and what doesn't exist yet. Every engine claim comes from its README or code.
- Sentence case everywhere. No uppercase labels, and no monospace outside code.
- One filled button per page.
