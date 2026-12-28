# Jamendo Native Player Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace SoundCloud with a small curated Jamendo playlist whose next track advances in a hidden browser tab.

**Architecture:** A Vercel function resolves a fixed allowlist of Jamendo IDs using a server-only client ID and returns current metadata/stream URLs. One persistent native audio element drives playback; a small testable controller manages transitions, while a React hook exposes the existing controls/state shape. The app keeps its UI and timeline but replaces SoundCloud-specific data, embed, links, and docs.

**Tech Stack:** Vite, React 19, TypeScript, Vercel Functions, Jamendo read API, Bun tests.

**Spec:** `docs/superpowers/specs/2026-12-27-jamendo-player-migration-design.md`

## Global Constraints

- Replace SoundCloud rather than add a provider switch; one curated, mostly instrumental playlist of 12–18 Jamendo tracks.
- Preserve controls, timeline, shuffle, artwork, favorites, shortcuts, responsive layout and CRT effects.
- Use a single persistent native `<audio>` element, not an iframe; do not download/cache audio or recreate old SoundCloud music.
- Keep `JAMENDO_CLIENT_ID` server-side only in an ignored `.env.local` and Vercel environment; don't commit it or return it from API.
- Non-commercial use; show artist, Jamendo provider, direct track link and exact CC license link. Review each selected track's license.
- Hidden-tab Chrome/Dia behavior tested; phone lock remains unverified.

## Review Focus

- Empty/invalid API data: no undefined track dereference or player controls claiming ready (Task 1 and 3 tests).
- A removed or unstreamable Jamendo track: exclude it and keep playlist order for remaining IDs (Task 1 test).
- `play()` rejection (autoplay or network): clear loading/playing and show actionable error, no phantom playback (Task 2 test).
- Late `ended` event after manual selection: don't advance past the newly selected track (Task 2 test).
- Old SoundCloud hash/favorite IDs: fall back to first Jamendo track and don't mark an unrelated new track as favorite (Task 2 test and Task 3 browser check).

---

### Task 1: Curated catalog and API boundary

**Files:**
- Create `src/data/jamendo-catalog.ts` — fixed ordered IDs, `JamendoTrack` type and one-playlist metadata.
- Create `src/lib/jamendo-api.ts` — `loadJamendoTracks(clientId: string, fetcher: typeof fetch): Promise<JamendoTrack[]>` to query the allowlist with repeated `id[]` params, normalize only required fields, validate links/streamability/licenses, and preserve curated order.
- Create `src/lib/jamendo-api.test.ts` — fake HTTP responses for normal, missing, malformed and partial catalog.
- Create `api/tracks.ts` — Vercel fetch handler that reads `process.env.JAMENDO_CLIENT_ID`, returns sanitized JSON or a non-secret error, and never accepts client-supplied Jamendo IDs/URLs.
- Create `api/tracks.test.ts` — endpoint success, absent-env and upstream-failure tests.
- Modify `tsconfig.json` or add `tsconfig.api.json` so `bun run typecheck` covers the function while production app tests stay excluded.

**Interfaces:** Produces `JamendoTrack {id: string; number: number; title: string; artist: string; url: string; artwork: string; licenseUrl: string; streamUrl: string}` and `GET /api/tracks -> {tracks: JamendoTrack[]}`. `id` is prefixed `jamendo-` for stable hashes/favorites. All later tasks consume this shape.

- [ ] **Step 1: Write failing tests** for ordered valid response, removed track skipped, malformed/non-HTTPS stream rejected, unknown license rejected, empty metadata rejected, and API missing ID/upstream failure sanitized.
- [ ] **Step 2: Run `bun test src/lib/jamendo-api.test.ts api/tracks.test.ts`; confirm RED for missing implementation.**
- [ ] **Step 3: Implement catalog, loader, handler and API typecheck configuration.** Choose 12–18 distinct, mostly instrumental tracks from Jamendo metadata; retain IDs only in checked-in catalog, verify license and attribution data. Use the read-only tracks API, not stream/download calls on the server.
- [ ] **Step 4: Run the focused tests, `bun run typecheck`, and `bun run lint`; confirm green.**
- [ ] **Step 5: Commit** catalog/API/tests with `feat: add curated Jamendo metadata endpoint`.

### Task 2: Native playback controller and hook

**Files:**
- Create `src/lib/native-player.ts` and `src/lib/native-player.test.ts` — audio adapter/controller with injectable minimal audio interface and event listeners; test without fetching music.
- Create `src/hooks/use-jamendo-player.ts` — React adapter for catalog loading and controller state, exposing the properties/actions consumed by `App.tsx` and `SongTimeline`.
- Remove `src/hooks/use-soundcloud-player.ts` after Task 3 switches its only consumer (not in this task).

**Interfaces:** Consumes `JamendoTrack[]` from Task 1. Produces `useJamendoPlayer(tracks: JamendoTrack[])` with `{audioRef, player}` where `player` provides `selectedIndex`, `selectedMix`, `isReady`, `isPlaying`, `hasPlayed`, `isChangingTrack`, `trackChangeToken`, `duration`, `position`, `volume`, `isMuted`, `isShuffling`, `hasError`, `playIndex`, `playNext`, `playPrevious`, `togglePlayback`, `seekTo`, `seekBy`, `setVolume`, `toggleMute`, `setIsShuffling`. The hook must not start audio until a user play action (except advancing a playing song).

- [ ] **Step 1: Write failing controller tests** for initial pause, end advancing and calling `play()` on the same element, manual pause not advancing, shuffle staying in the one playlist and avoiding a repeat, seek/volume/mute, play rejection, unknown hash fallback, and stale end after manual selection.
- [ ] **Step 2: Run `bun test src/lib/native-player.test.ts`; confirm RED.**
- [ ] **Step 3: Implement the controller and hook** with native `playing`, `pause`, `timeupdate`, `durationchange`, `ended`, `error`, `waiting` events. Reuse one audio element for every stream; reject stale async results and clean listeners on unmount.
- [ ] **Step 4: Run focused and full `bun test`, `bun run typecheck`, `bun run lint`; confirm green.**
- [ ] **Step 5: Commit** with `feat: add native Jamendo playback engine`.

### Task 3: Replace UI integration and verify background playback

**Files:**
- Modify `src/App.tsx` — load `/api/tracks`; adapt one playlist/artist display, stable favorites, empty/loading/error states; show Jamendo artist, provider, track and license links; mount persistent `<audio ref={audioRef}>`.
- Modify `src/index.css` only where needed for attribution/empty states; preserve existing dock layout.
- Modify `index.html` to remove SoundCloud API script/preconnect; remove `src/data/mixes.ts`, `src/data/playlists.ts` and old hook after references migrate.
- Modify `README.md`, `ASSETS.md`, `THIRD_PARTY_NOTICES.md`, `.env.example` to document new catalog, attribution, Vercel env/local dev and loss of SoundCloud deep links.
- Create `src/components/jamendo-attribution.tsx` and `src/components/jamendo-attribution.test.tsx` — artist/provider/track/license links, statically rendered in Bun tests.
- Create `src/components/catalog-status.tsx` and `src/components/catalog-status.test.tsx` — loading, empty and error messages, statically rendered in Bun tests.

**Interfaces:** Consumes Task 1 API shape and Task 2 hook. Produces a working Jamendo-only app and unchanged external control behavior.

- [ ] **Step 1: Write failing static-render tests** for `CatalogStatus` loading/empty/error messages and `JamendoAttribution` artist/track/provider/license links; assert literal link destinations and accessible copy for a sample Jamendo track.
- [ ] **Step 2: Run focused tests and confirm RED.**
- [ ] **Step 3: Implement UI migration and documentation; do not preserve any SoundCloud embed or fetch.** Add ignored local ID from user-provided value without committing it; configure Vercel environment or report if remote configuration access is unavailable.
- [ ] **Step 4: Run `bun test`, `bun run check`, `git diff --check`; confirm green.**
- [ ] **Step 5: Run a local Vercel-function dev server, manually verify play/pause/seek/favorites/shortcuts and attribution at desktop/390px, then seek near end and confirm second track progresses while Chrome tab remains hidden. If Dia cannot be automated, provide exact user verification steps and report that gap.**
- [ ] **Step 6: Commit** with `feat: replace SoundCloud UI with Jamendo player`.
