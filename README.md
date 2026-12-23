# arsenal-blog

Storage-only content repository for the blog on the Arsenal site (the `dashboard-mfe`
micro-frontend). This repository is never deployed — the Arsenal app fetches JSON
and `.jpg`/`.png` assets directly at runtime from
`https://raw.githubusercontent.com/shashanksgowda/arsenal-blog/main/posts/`,
so a `git push` to `main` makes new posts and diagrams available within a few minutes.
This repo must stay public for raw GitHub fetches to work.

## Layout

```
posts/
  index.json                 list of posts shown on the blog's front page (newest first)
  <slug>/
    post.json                title, dates, intro paragraphs and sections
    glossary.json            terms for a glossary section (optional)
    *.jpg / *.png / *.webp   diagrams or images fetched directly from raw.githubusercontent.com
scripts/validate.js          checks JSON and local image assets before you push
```

## Add a glossary term

Append an object to `posts/ai-literacy/glossary.json`. Order does not matter; the
site sorts terms A to Z.

```json
{ "term": "Context window", "aka": "optional alias", "definition": "Plain-language meaning." }
```

Bump `updated` in `post.json`, then run `node scripts/validate.js` and push.

## Add a post

1. Create `posts/<slug>/post.json` with `slug`, `title`, `summary`, `published`,
   `updated`, `tags`, `intro` (a list of paragraphs; wrap inline identifiers in backticks like `` `stdio` ``) and `sections`.
   Supported section types:
   - **Text**: `{ "type": "text", "title": "Optional H2", "subtitle": "Optional H3", "paragraphs": ["..."] }`
   - **Image / Diagram**: `{ "type": "image", "src": "architecture.jpg", "alt": "...", "caption": "..." }` (place `architecture.jpg` inside `posts/<slug>/`, or pass an `https://` URL)
   - **Code**: `{ "type": "code", "filename": "server.js", "language": "javascript", "code": ["line 1", "line 2"] }`
   - **List**: `{ "type": "list", "title": "Optional H2", "ordered": true, "items": [{ "lead": "Bold lead:", "text": "Explanation" }] }`
   - **Callout**: `{ "type": "callout", "label": "Note", "text": "..." }`
   - **Glossary**: `{ "type": "glossary", "title": "...", "source": "glossary.json" }`
2. Add a matching entry at the top of `posts/index.json`. `art` picks the card
   illustration: `grid`, `circles` or `halves`.
3. Run `node scripts/validate.js`.
