# Deployment

## Prerequisites

Node 20 or newer, git, a GitHub account and a Vercel account. No API keys, no database, no environment variables.

## Local

```bash
npm install
npm run audit:secrets
npm run dev
```

The console is served at `http://localhost:5173`. The atlas is about 12 MB and is fetched once on the first corridor request, then held for the life of the tab.

## Build

```bash
npm run build
npx vite preview --host
```

`dist/` is the deployable artefact. Source maps are off.

## GitHub

```bash
git init
git add .
git commit -m "Sanjaya console"
git branch -M main
git remote add origin git@github.com:<account>/<repository>.git
git push -u origin main
```

Confirm before pushing that `git status --ignored` shows `.env` variants and `node_modules` as ignored, and that `npm run audit:secrets` exits zero.

## Vercel

Import the repository. `vercel.json` declares everything, so accept the detected settings.

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |
| Install command | `npm install` |
| Node version | 20.x |

Leave the environment variables section empty. The build does not read one.

## Verifying the deployment

1. The hero video plays and the heading animates character by character.
2. Scrolling to the console loads the map. The first corridor request takes a moment while the atlas downloads, subsequent ones are instant.
3. Click one of the five anchor buttons, choose a category, and confirm the corridor draws along real roads with signals arming in sequence.
4. Check the response headers.

```bash
curl -sI https://<deployment>/ | grep -iE "content-security|strict-transport|x-frame|referrer|permissions"
```

All five should be present.

## Notes on the preview

The atlas files are served with a one year immutable cache. If you regenerate them, change the filename or the cache will serve the old graph.

The demo films in `public/demo` are the largest assets in the repository. They are static MP4 with faststart, so they begin playing before the whole file arrives.

## Rollback

Vercel keeps every deployment. Promote a previous one from the dashboard; there is no database migration to unwind because there is no database.
