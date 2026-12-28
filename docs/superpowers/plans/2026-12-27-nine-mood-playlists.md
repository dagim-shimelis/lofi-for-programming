# Nine Mood Playlists Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Provide nine distinct Jamendo mood playlists of roughly one hour each, continuous cross-playlist playback, and a repeat-current-playlist control.

**Architecture:** Keep fixed, ordered ID allowlists in `src/data/jamendo-catalog.ts`; resolve metadata in bounded read-only Jamendo requests and return nested playlists from `/api/tracks`. Keep one native audio element and let the controller map each global track index to a playlist segment for navigation. The UI renders one accordion section per returned playlist, following active playback automatically.

**Tech Stack:** React 19, TypeScript, Vite, Bun tests, Vercel Node function, native HTMLAudioElement.

**Spec:** `docs/superpowers/specs/2026-12-27-nine-mood-playlists-design.md`

## Global Constraints

- Exactly nine collections, including the existing Lofi for Programming collection; eight new moods as named in the spec.
- Curate fixed distinct Jamendo track IDs, roughly 55–65 minutes of metadata runtime in each collection; no audio downloads, proxies, app caches, committed streams or client ID exposure.
- Preserve `jamendo-<id>` favorites/hashes, existing controls, attribution, CRT visuals and responsive layout.
- Repeat off crosses playlists and wraps ninth → first; repeat on loops the current playlist. Shuffle never leaves the current playlist.
- Subjective instrumental fit cannot be asserted from metadata alone; report that human listening review remains.

## Review Focus

- A removed track must not leave a phantom runtime/count or break a playlist boundary (Tasks 2, 3).
- A batch failure must surface an error, not silently shorten every collection (Task 2).
- An empty playlist must be skipped by auto/manual navigation, and all-empty data must stay unready (Task 3).
- An old or unknown hash must safely select the first playable track; a Jamendo hash in a later playlist must find it (Task 3).
- Pause or a stale `ended` event while switching a playlist must not start unexpected audio (Task 3).

---

### Task 1: Curate the nine mood catalogs

**Files:**
- Modify: `src/data/jamendo-catalog.ts`
- Create: `src/data/jamendo-catalog.test.ts`

**Interfaces:** Produces `JAMENDO_PLAYLISTS: readonly { id: string; title: string; creator: string; artwork: string; trackIds: readonly string[] }[]` in the spec's order, and `JAMENDO_TRACK_IDS` as its flattened readonly ID list for Task 2. Keep the existing `JAMENDO_PLAYLIST` export until Task 4 switches its App consumer. Task 2 adds `JamendoTrack.durationSeconds: number` and `JamendoPlaylist {id,title,creator,artwork,tracks: JamendoTrack[]}`.

- [ ] **Step 1: Write failing tests** asserting exactly nine unique playlist IDs/titles, distinct track IDs across collections, existing 12 IDs retained in the first collection, every collection populated, and `JAMENDO_TRACK_IDS` equal to ordered flattening. Run `bun test src/data/jamendo-catalog.test.ts`; expected RED before new catalog structure.
- [ ] **Step 2: Query Jamendo read-only track metadata** using the ignored local client ID, instrumental and mood-related metadata filters. Review candidate titles, artists, duration, stream availability and CC license; select enough distinct IDs to reach 55–65 minutes per collection from metadata. Record the metadata-derived runtime of each in the task ledger, not audio files/stream URLs in git. Do not download or fetch audio.
- [ ] **Step 3: Implement the typed catalog** with the nine themes in the spec; retain original 12 IDs in first collection. Run focused test, `bun run typecheck`, `bun run lint`; expected green.
- [ ] **Step 4: Commit** `feat: curate nine Jamendo mood playlists`.

### Task 2: Resolve nested playlists via the metadata endpoint

**Files:**
- Modify: `src/lib/jamendo-api.ts`, `src/lib/jamendo-api.test.ts`, `api/tracks.ts`, `src/lib/tracks-handler.test.ts`

**Interfaces:** Consumes Task 1 catalog. Produces `loadJamendoPlaylists(clientId: string, fetcher?: typeof fetch): Promise<JamendoPlaylist[]>`; `/api/tracks -> {playlists: JamendoPlaylist[]}`. `JamendoTrack.durationSeconds` comes from Jamendo `duration`, and displayed playlist runtime is computed from returned tracks. Metadata requests are bounded (at most 50 IDs per request), with no client-controlled IDs.

- [ ] **Step 1: Write failing tests** for multi-batch repeated `id[]` params and limits, curated order despite response order, exact nested playlist membership and duration, missing/unsafe/unknown-license tracks skipped, a failed batch throwing, and endpoint shape/error secrecy. Run `bun test src/lib/jamendo-api.test.ts src/lib/tracks-handler.test.ts`; expected RED.
- [ ] **Step 2: Implement normalization/batched resolution** and endpoint, preserving the HTTPS/license validations. Add required `durationSeconds` to `JamendoTrack` and update all typed test fixtures (`src/lib/native-player.test.ts`, `src/components/jamendo-attribution.test.tsx`). Run focused and full `bun test`, `bun run typecheck`, `bun run lint`; expected green. Query the actual local metadata endpoint and confirm nine playlists and runtime sums; if insufficient, return to Task 1 curation rather than invent durations.
- [ ] **Step 3: Commit** `feat: serve nine curated Jamendo playlists`.

### Task 3: Playlist-aware native navigation and repeat

**Files:**
- Modify: `src/lib/native-player.ts`, `src/lib/native-player.test.ts`, `src/hooks/use-jamendo-player.ts`

**Interfaces:** Consumes `JamendoPlaylist[]`. `createNativePlayer(audio, playlists, initialId, onChange, random?)` retains the global `selectedIndex` and adds `selectedPlaylistId: string | null`, `isRepeating: boolean`, `setIsRepeating(value: boolean)`. `useJamendoPlayer(playlists)` exposes the same additions, `selectedMix` from the flattened playlist sequence, and existing controls. Until Task 4, preserve a temporary `JamendoTrack[]` hook input adapter for the existing App; remove it once App passes nested playlists.

- [ ] **Step 1: Write failing controller tests** for next/previous crossing collection boundaries and wrapping, repeat looping current collection, shuffle isolation and non-repeat, empty-collection skip/all-empty, hash in a later collection/unknown hash, manual pause and stale ended. Run `bun test src/lib/native-player.test.ts`; expected RED.
- [ ] **Step 2: Implement playlist segment navigation** while retaining one audio element, milliseconds for seek, existing volume and event behavior. Run focused/full tests, typecheck and lint; expected green (Task 4 App may need temporary compatibility; keep app compiling).
- [ ] **Step 3: Commit** `feat: add playlist-aware playback and repeat`.

### Task 4: Integrate accordion, repeat control and documentation

**Files:**
- Modify: `src/App.tsx`, `src/index.css` (only as needed), `README.md`, `src/components/catalog-status.tsx` (only if empty-state copy needs it)
- Create: `src/lib/playlist-runtime.ts`, `src/lib/playlist-runtime.test.ts` (if duration formatting is nontrivial)

**Interfaces:** Consumes nested `/api/tracks`, playlist-aware hook and durationSeconds. Shows all nine collections with current track count and approximate duration; auto-expands when playback crosses into another collection. Repeat toggle next to shuffle, `aria-pressed`, `R` shortcut; keep favorites, seek, attribution and mobile behavior.

- [ ] **Step 1: Write failing tests** in `src/lib/playlist-runtime.test.ts` for a hand-calculated `mm:ss` total from returned `durationSeconds`, and `src/components/playlist-accordion.test.tsx` for static rendering of nine titles/counts/runtimes and the active collection's expanded track list. Run focused tests and confirm RED. Controller tests from Task 3 cover repeat action; browser Step 3 covers the button and `R` shortcut.
- [ ] **Step 2: Implement `formatPlaylistRuntime(tracks: JamendoTrack[]): string` in `src/lib/playlist-runtime.ts` and `PlaylistAccordion` in `src/components/playlist-accordion.tsx`**. Its props are `{playlists: JamendoPlaylist[]; selectedIndex: number; expandedPlaylistId: string | null; isPlaying: boolean; playedTrackIds: Set<string>; favorites: string[]; onExpand: (id: string) => void; onPlay: (index: number) => void}`; global index follows flattened playlist order, with empty collections shown but not playable. In App load nested catalog, auto-expand on `selectedPlaylistId` change, mount the new accordion and repeat UI with `aria-pressed` and `R`; remove the transitional flat hook input. Update README with playlist data model, repeat semantics and metadata-only selection caveat. Run `bun test`, `bun run check`, `git diff --check`; expected green.
- [ ] **Step 3: Run `vercel dev` locally**, verify nine valid collections and runtimes, repeat off/on, shuffle, keyboard, favorites, artist/license links and desktop/390px screenshots. Seek near a boundary and confirm transition; only call it hidden-tab verification if `document.hidden` was truly observed. Report any browser/Dia/phone gaps.
- [ ] **Step 4: Commit** `feat: display nine mood playlists and repeat control`.
