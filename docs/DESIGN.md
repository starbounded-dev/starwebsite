# Starbounded visual identity

Starbounded is a first-person portfolio. LuxEngine is the featured project.

## House brand

- **Logo:** a star held between two opposite bounding-box corners, the pair of points an editor needs to frame an object. The corners take the text colour; the star is always starlight yellow. Source: `BrandMark` in `components/Icons.tsx`, with a standalone copy at `public/starbounded-mark.svg`. The icon files in `app/` put the same mark on a night tile.
- **Wordmark:** "Starbounded" in Mona Sans at width 118, weight 600. No "Studio" suffix.
- **Colour:** night ink and warm paper neutrals, plus starlight yellow. Dark is the default theme. The Material Tonal Spot palettes start from house yellow (`#f0cd4c`) and LuxEngine violet (`#9356ec`). Use surface tones for depth, the accent fill for primary actions, and the paired container colours for selections. The star has its own brand token.
- **Type:** Mona Sans only. Headlines use the wide end of its width axis; body text uses the normal width. Two weights, 400 and 600. JetBrains Mono is reserved for commands and code.
- **Framing:** the same two corners from the logo frame the editor capture (`components/Bounds.tsx`).
- **Canvas:** flat surfaces and left-aligned copy, with depth from existing theme tones. The editor capture carries the colour and detail.

## Product colour

A section or page sets `data-product="<slug>"`. That swaps the accent group (`--accent`, `--accent-fill`, `--on-accent`, `--tint`) and nothing else. LuxEngine is violet, taken from its logo. The LuxEngine logo itself is unchanged and is only ever used for LuxEngine.

## Pages

- **Home** introduces the portfolio with the editor capture, then shows rendering, test scenes, editing, physics, and audio. The build guide and roadmap give visitors a next step.
- **LuxEngine** is the project page: captures, named features with their algorithms or limits, roadmap, and build instructions.

## Rules that keep it honest

- Imagery is real product captures, shown straight-on and uncropped. No mock-ups or device frames.
- Product statements come from the product's own README. The site says what works, what is partial, and what does not exist yet.
- Write about the work in first person. Use exact algorithm names and label numbers with what they measure.
- Sentence case everywhere. No uppercase label text, and no monospace outside code.
- One filled button style per page; secondary actions are links or outlines.

Design tokens live at the top of `app/globals.css`.
The MkDocs theme uses the LuxEngine tonal roles in `documentation/docs/assets/stylesheets/extra.css`.
