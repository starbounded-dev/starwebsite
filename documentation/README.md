# LuxEngine documentation

The pages at https://www.starbounded.com/docs are the Markdown files in `docs/`, rendered by the website itself (`lib/docs.ts`). There is no separate docs tool.

## Edit a page

Run `npm run dev` from the repository root and open http://localhost:3000/docs. Reload the page to see a Markdown change.

- Link to other pages with relative links, like `[Audio](audio.md#make-a-sound)`, so they also work on GitHub.
- Notes use `!!! note "Title"` followed by a body indented with four spaces.
- Images live in `docs/assets/images/`, with a copy of the same name in `public/images/`.

## Add a page

Add the Markdown file, then list it in `lib/docs-nav.ts`. The sidebar, search, sitemap and previous/next links come from that list.

## Checks

`npm test` and `npm run build` fail on a link to a page, heading or image that doesn't exist, and `npm test` fails if a Markdown file isn't listed.

Old `/docs/<page>.html` addresses redirect to `/docs/<page>`.
