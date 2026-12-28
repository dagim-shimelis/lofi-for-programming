# Floating Song Timeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a separate, slim, seekable timeline dock centered below the playback controls, about twice their width.

**Architecture:** Keep the SoundCloud hook as the playback source. Add a small time-formatting utility and a timeline view that consumes `position`, `duration`, and `seekTo` from the hook. Measure the controls dock with `ResizeObserver` for a 2× timeline width capped by viewport CSS, and group both docks in a bottom-centered stack without altering playback behavior.

**Tech Stack:** React 19, TypeScript, existing `GlassSlider`/`GlassPanel`, CSS, Bun test.

**Spec:** `docs/superpowers/specs/2026-12-27-floating-song-timeline-design.md`

## Global Constraints

- Separate timeline dock **below** controls; both horizontally centered.
- Timeline targets **twice the control dock width**, capped to fit small viewports, and is visibly slimmer.
- Show elapsed time, draggable/keyboard-accessible progress and total time; disable seeking until duration is known.
- Preserve the SoundCloud playback and auto-next mechanism; no new audio source or dependencies.

## Review Focus

- Duration 0 or unknown: show `0:00` and disable the slider (test in Task 1).
- Negative, non-finite or beyond-duration widget position: clamp displayed/seekable time (test in Task 1).
- Long mixes over an hour: use `h:mm:ss` rather than wrapping minutes (test in Task 1).
- New track selected: no stale time or slider range from previous track (manual check in Task 1).
- Phone viewport: two docks remain centered, fit screen width, and don't obstruct each other or footer (browser check in Task 1).

---

### Task 1: Floating timeline dock

**Files:**
- Create: `src/lib/playback-time.ts` — `formatPlaybackTime(milliseconds: number): string` and `clampPlaybackPosition(position: number, duration: number): number`.
- Create: `src/lib/playback-time.test.ts` — Bun unit coverage for formatting and clamping.
- Create: `src/components/song-timeline.tsx` — presentation and seek interactions.
- Modify: `src/App.tsx` — render separate dock below controls, wire hook values, measure dock width.
- Modify: `src/index.css` — slim dock styling, centered stack, mobile spacing.

**Interfaces:**
- Consumes: `player.position`, `player.duration`, `player.seekTo(milliseconds)` from `useSoundCloudPlayer`; `GlassSlider` from `src/components/glassyui/glass-slider.tsx`.
- Produces: `SongTimeline({position, duration, onSeek}: {position: number; duration: number; onSeek: (milliseconds: number) => void})` and `formatPlaybackTime(milliseconds: number): string`.

- [ ] **Step 1: Write failing Bun tests** for `formatPlaybackTime(0) === "0:00"`, `formatPlaybackTime(62000) === "1:02"`, `formatPlaybackTime(3661000) === "1:01:01"`, non-finite/negative values returning `"0:00"`; `clampPlaybackPosition` returns 0 for unknown duration/negative position, duration for overrun, and preserves an in-range value.
- [ ] **Step 2: Run `bun test src/lib/playback-time.test.ts` and confirm expected assertion/import failure.**
- [ ] **Step 3: Implement the two functions in `src/lib/playback-time.ts`** with millisecond input, seconds display precision, and finite nonnegative clamping.
- [ ] **Step 4: Run `bun test src/lib/playback-time.test.ts` and confirm green.**
- [ ] **Step 5: Implement `SongTimeline`** with elapsed/total times and a labeled `GlassSlider` (`min=0`, `max=duration`, disabled when unknown). Clamp position for display and seek on slider change; ensure dragging doesn't jump backwards while widget progress updates (local drag preview until commit). Use existing visual tokens and keyboard semantics.
- [ ] **Step 6: Integrate in `App.tsx` and CSS.** Put controls and timeline in a fixed, centered vertical dock stack; measure control width with `ResizeObserver`, set timeline width to `min(2 × measured width, viewport minus margins)`, and preserve mobile/footer spacing. Don't change `use-soundcloud-player.ts`.
- [ ] **Step 7: Verify** `bun test`, `bun run lint`, `bun run build`; in browser at desktop and ~390px check centering/width/slimness, keyboard seeking, track change/reset, and no overlap. Report any live SoundCloud limitations.
- [ ] **Step 8: Commit** the spec, plan, tests, and implementation in one focused commit after review.
