# Starbounded visual identity

Starbounded is an independent software studio in Canada. The site speaks as "we". The home page is about the studio; LuxEngine has its own pages.

## The idea

The logo is a star held between two bounding-box corners. The home page does the same thing with real data: every star on the chart is a public commit, and visitors put bounds around them. The angle is the hour of day (midnight at the top), the distance from the centre is the date, and the size is how many lines changed. Nothing on the chart is decorative, so don't add stars that aren't commits.

`npm run sky:sync` rebuilds the data. `lib/sky.ts` has the geometry.

## Colour

- **Dark** (default) is a night sky: deep blue, not black. **Light** is a printed star atlas: ink stars on cool white paper.
- **Star yellow** marks what is inside bounds, the star in the logo, and the main button. In light mode, bounds are burnt orange because yellow doesn't show on paper.
- **LuxEngine** pages set `data-product="lux"`, which swaps the action colours for the violet in its logo. The LuxEngine logo is only used for LuxEngine.
- Tokens are at the top of `app/base.css`.

## Type

Mona Sans, with headlines at the wide end of its width axis. Two weights, 400 and 600. JetBrains Mono is only for commands and code.

## Pages

- `/` is Starbounded: the star chart, what we're making, the studio, contact.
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
