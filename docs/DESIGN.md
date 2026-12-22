# Starbounded visual identity

The site is about LuxEngine, the open-source game engine Starbounded makes. It speaks as "we". Starbounded appears as the maker: in the logo, the end of the home page and the footer. No other projects.

## The idea

Lux is Latin for light. The home page opens on LUXENGINE standing on the ground under a night sky, and the visitor moves the light. Behind the word, it shines between the letters. The page ends at dawn.

- `lib/light-scene.ts` draws the scene with three.js, loaded after the page. If WebGL is missing, the plain heading stays.
- `lib/ball.ts` moves the light. It stays on the ground and goes around the word, never over or through it.
- `lib/letters.json` holds the letter outlines, from Mona Sans Bold at its wide end.
- `lib/stars.ts` places the stars and `components/NightSky.tsx` draws them.

Things the owner has turned down: constellations and zodiac-like figures, icons beside projects, commit data, a zoom into a planet, and wipe transitions. Scrolling stays normal.

## Colour

- **Dark** (default) is a night sky: deep blue, not black. **Light** is a printed star atlas: ink stars on cool white paper.
- The home page is always night, in both themes (`.always-night`), so it has no theme switch.
- **Star yellow** marks the star in the logo, the main button and whatever is selected.
- Tokens are at the top of `app/base.css`.

## Type

Mona Sans, with headlines at the wide end of its width axis. Two weights, 400 and 600. JetBrains Mono is only for commands and code.

## Pages

- `/` introduces LuxEngine: the light, the editor, what it does, where to get it, why we're making it.
- `/lux` lists the features, with more captures, what's missing and how to build it.
- `/lux/roadmap` is the live project board.
- `/docs` is the documentation, with search.

Two very large headings on the home page, at the start and the end. Everything between is quieter.

## Rules that keep it honest

- Images are real captures, shown straight-on. The editor is shown whole; `view-*.webp` are the game view cropped out of the same captures. The 3D word at the top runs in the browser, not in LuxEngine, so never present it as an engine capture.
- Say what works, what is partial, and what doesn't exist yet. Every engine claim comes from its README or code.
- Sentence case everywhere. No uppercase labels, and no monospace outside code.
