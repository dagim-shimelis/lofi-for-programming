# Lofi for Programming

A keyboard-first lofi player for long programming sessions. It combines a painted meadow, a vintage CRT interface, glass controls, and a small curated Jamendo playlist of mostly instrumental tracks.

**Live site:** [lofimusic.dagim.codes](https://lofimusic.dagim.codes/)

## Highlights

- Native HTML audio playback; the next track can advance while the tab is hidden on supported browsers
- One curated Jamendo playlist; metadata, artwork, licenses, and streams resolve at runtime
- Artist, track, Jamendo and exact Creative Commons license credits for the current track
- Play, pause, seek, volume, mute, shuffle, previous, and next controls
- Automatic playback through the playlist
- Shareable track URLs through hash routes
- Favorites stored locally in the browser
- Keyboard-first controls and visible focus states
- Responsive layouts and reduced-motion support
- A small Vercel metadata function keeps the Jamendo client ID server-side; no account or database required

## Keyboard controls

| Key | Action |
| --- | --- |
| `Space` or `K` | Play or pause |
| `Left Arrow` or `J` | Seek backward 10 seconds |
| `Right Arrow` or `L` | Seek forward 10 seconds |
| `Up Arrow` / `Down Arrow` | Adjust volume |
| `N` / `P` | Next or previous track |
| `M` | Mute or unmute |
| `S` | Toggle shuffle |
| `F` | Toggle fullscreen |

## Technology

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Radix UI
- Glassy UI
- Jamendo read-only tracks API and native HTMLAudioElement
- Bun

## Local development

Install [Bun](https://bun.sh/) 1.2.14 or newer, then run:

```bash
bun install --frozen-lockfile
cp .env.example .env.local
# Set JAMENDO_CLIENT_ID in .env.local, then run the Vercel function locally:
vercel dev
```

The Vercel CLI prints the local URL and serves both Vite and `/api/tracks`. You must sign in and link the project on first use (`vercel login`, `vercel link`). Running `bun run dev` alone serves the Vite UI but not the API function, so the playlist will show a retryable error. The client ID belongs in ignored `.env.local` and in Vercel's `JAMENDO_CLIENT_ID` environment variable; never use a `VITE_` prefix.

### PostHog analytics

Optionally add the PostHog project API key from your PostHog project settings to `.env.local`:

```dotenv
VITE_POSTHOG_KEY=phc_your_project_api_key
VITE_POSTHOG_HOST=https://us.i.posthog.com
```

Use `https://eu.i.posthog.com` for PostHog EU Cloud, or your own ingestion URL for a self-hosted instance. Analytics stays disabled when `VITE_POSTHOG_KEY` is unset. Add the same variables to the production deployment environment before building.

The integration captures page views, autocaptured interactions, page leaves, and unhandled browser exceptions. Anonymous visitors only get person profiles after an explicit future `identify` call.

## Validation

Run the same checks used by CI:

```bash
bun run check
```

Individual commands are also available:

```bash
bun run lint
bun run typecheck
bun run build
bun run preview
```

## Project structure

- `src/App.tsx` — application shell, playlist accordion, controls, and artwork handling
- `src/data/jamendo-catalog.ts` — fixed playlist order and stable track IDs
- `api/tracks.ts` — server-side Jamendo metadata and license validation
- `src/hooks/` — native player adapter and CRT sound behavior
- `src/components/glassyui/` — Glassy UI-derived controls
- `public/assets/` — project-specific meadow and television artwork

## Curating the playlist

Track IDs and playlist metadata live in `src/data/jamendo-catalog.ts`. Review each candidate for instrumental fit, availability and licensing before adding an ID. The server resolves the current Jamendo metadata, filters invalid/unplayable tracks, and returns ordered tracks. Do not download, proxy, cache, or commit audio. Attribution links and album artwork come from the runtime metadata. Old SoundCloud `#sc-…` links now fall back to the first Jamendo track; existing browser favorites for those IDs remain stored but do not match this catalog.

## Deployment

The Vite frontend and `/api/tracks` serverless function deploy together on Vercel. Set `JAMENDO_CLIENT_ID` for Preview and Production in the Vercel project settings before deploying. Build with `bun run build`; a static-only host serving `dist/` without a compatible `/api/tracks` function cannot serve the playlist.

## Licensing and attribution

The source code is available under the [MIT License](LICENSE).

Glassy UI-derived source retains its upstream MIT notice in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Jamendo tracks each carry their own Creative Commons license; see the playing track's live credit for the artist, track, Jamendo source and exact license. The project is not affiliated with or endorsed by Jamendo.

The bundled meadow and television artwork was created by the project owner with ChatGPT assistance and is released under the project’s MIT License. See [ASSETS.md](ASSETS.md).

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and [SECURITY.md](SECURITY.md) before contributing or reporting a vulnerability.
