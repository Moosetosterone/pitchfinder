# Lineout

A static directory of US rugby clubs and the unions they belong to, piloted with Rugby Virginia. (Renamed from "Pitchfinder" on 2026-08-26.)

**Stack:** Astro (static site generator), YAML club data files

## Running the dev server

```bash
npm run dev   # starts on port 5000
```

The "Start application" workflow runs `npm run dev` and opens the preview automatically.

## Building for production

```bash
npm run build   # outputs to dist/
```

Set the real production domain in `astro.config.mjs` (`site`) before deploying.

## Editing club data

Each club is one YAML file in `src/data/clubs/`. The filename becomes the URL slug.
Copy an existing file to add a new club — the build fails loudly if required fields are missing.
Update `lastVerified` and `sources` whenever you change a record.

See `docs/` for architecture, data model, and roadmap. See `CLAUDE.md` for decisions and task backlog.

## User preferences
