# Starbounded

The website for Starbounded, an independent software studio, and for LuxEngine. Built with Next.js. [docs/DESIGN.md](docs/DESIGN.md) describes the visual identity.

## Run locally

Install Node.js 24 or newer, then run:

```sh
npm install
npm run dev
```

Open http://localhost:3000. The studio is at `/`, LuxEngine at `/lux`, its roadmap at `/lux/roadmap`, and the documentation at `/docs`.

## Validate

```sh
npx tsc --noEmit
npm run lint
npm test
npm run build
```

In Windows environments where Turbopack cannot create worker processes, use `npm run dev -- --webpack` and `npm run build -- --webpack`.

## The star chart

Every star on the home page is a commit in one of our public repositories. Refresh the data and commit it whenever you like, for example before a release:

```sh
npm run sky:sync -- --repo lux=<path to a LuxEngine clone>
```

Without `--repo` the script clones each repository itself, which is slow for LuxEngine. It writes `lib/sky.json` (positions) and `public/sky.json` (commit subjects). To add a project, add it to the lists in `scripts/sky.mjs` and `lib/sky.ts`. Only add public repositories: commit subjects are published.

## Frontend structure

The pages, shared header/footer, and roadmap content remain Server Components. Client components handle tabs, the mobile navigation, clipboard actions, the screenshot dialog, and theme state.

`components/ui/` contains shadcn-style Radix primitives, adapted to the Starbounded design rather than a preset theme. Tabs provide roving focus and arrow/Home/End keys. The dialog traps focus and restores it to the control that opened it. The mobile popover handles Escape, outside clicks, and dismissal when returning to the desktop layout.

Tailwind v4 maps the light/dark color and font variables to utilities. Base styles and the identity-specific CSS use cascade layers so utility overrides work predictably. The tokens are at the top of `app/base.css`; `home.css`, `lux.css` and `panels.css` hold the page styles.

`InteractionProvider` loads Motion's layout features in a separate chunk and respects the operating system's reduced-motion setting. Shared tab indicators move between selected controls. Panels, disclosures, and overlays use short CSS transitions.

`npm test` runs DOM interaction tests for keyboard navigation, independent component instances, clipboard success/failure and late completion, dialog focus, mobile dismissal, and theme synchronization. These tests do not measure rendered layout or animation frame rate.

## Documentation

Edit Markdown pages in `documentation/docs/` and the sidebar in `lib/docs-nav.ts`. They are rendered at build time, and a broken link, heading or image fails the build. See the [documentation guide](documentation/README.md).

## Roadmap

The roadmap on `/lux/roadmap`, and the must-haves on `/lux`, read the [LuxEngine project board](https://github.com/orgs/starbounded-dev/projects/3) through GitHub GraphQL on the server. It refreshes at most every five minutes. The GraphQL response supplies the issue titles, project statuses and fields, milestone, sub-issue progress, and merged pull requests; no card content needs editing on the website when the board changes.

Set `GITHUB_TOKEN` as a **server-side Secret** in Vercel for Production and Preview. It needs read access to the organization project (`read:project` for a classic token). Never prefix it with `NEXT_PUBLIC_`. If the token is missing, GitHub is down, or the API rejects a page, the site displays the committed `lib/roadmap.json` copy with a visible notice and a link to the live board. A partial response is never shown as a complete board.

Refresh the backup copy occasionally and commit it, especially before a release:

```bash
npm run roadmap:sync
```

The script uses `GITHUB_TOKEN` if it is set, otherwise `gh auth token`. The token needs the `read:project` scope (`gh auth refresh -s read:project`). Column rules live in `lib/roadmap.ts`: wanted is P1 and Todo in the 2027.1 milestone, must-haves are the "2027.1 M*" issues, and shipped is every Done item, newest first.

## Screenshots

The LuxEngine page gallery has 15 editor screenshots, listed in `lib/screenshots.ts`. Two come from the project owner (original PNGs in docs/source-images/): `lux-render-features.webp` and `lux-material-editor.webp`. The other 13 (`lux-dist-*.webp` and the scene captures such as `lux-sponza-vaults.webp`, `lux-material-field.webp`, `lux-many-lights.webp`) were taken from the Dist (release) editor at 3840 x 2088, cropped only to remove the window border. Play-mode shots view the scene through its own camera; nothing was staged or composited.

The LuxEngine page opens with public/images/lux-hero.webp (2560 x 1392), the Sponza vaults capture resized. The screenshot is shown in full, without overlaid text or cropping. The gallery and full-size viewer also show the complete captures.

The social preview for the home page is drawn from the star chart by `app/opengraph-image.tsx`.

## Logos

The LuxEngine logo (public/luxengine-logo.png) is the existing project asset and is only used for LuxEngine. The Starbounded mark is drawn in code (`BrandMark` in components/Icons.tsx), with a standalone copy at public/starbounded-mark.svg. app/icon.png, app/apple-icon.png, and app/favicon.ico are rendered from that mark.
