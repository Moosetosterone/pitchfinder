# Pitchfinder

Find a rugby club near you. A static directory of US rugby clubs and the unions they
belong to — piloted with Rugby Virginia.

## Quick start

```bash
npm install
npm run dev      # local dev server
npm run build    # static build to dist/
```

## Editing club data

Each club is one YAML file in `src/data/clubs/`. The filename is the URL slug.
Add a club by copying an existing file; the build fails loudly if required fields
are missing (schema in `src/content.config.ts`).

When you change a record, update `lastVerified` and `sources` in the same edit.

## Deploying

`dist/` is plain static output — host it anywhere (Cloudflare Pages, Netlify,
GitHub Pages). Set the real domain in `astro.config.mjs` first.

See `CLAUDE.md` for architecture decisions and the task backlog, and `PITCH.md`
for the Rugby Virginia conversation.
