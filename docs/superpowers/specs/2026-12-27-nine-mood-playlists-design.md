# Nine mood playlists for the Jamendo player

## Intent
Give programming listeners nine distinct, mostly instrumental listening moods, each targeting roughly one hour of actual music. Keep the existing meadow/CRT interface, native audio element, seek timeline, favorites, controls, attribution, and server-only Jamendo client ID. The existing **Lofi for Programming** collection remains one of the nine.

## The nine collections
1. **Lofi for Programming** — the existing balanced, general-purpose sequence, extended to roughly an hour.
2. **Morning Light** — warm, gentle starts, soft acoustic and mellow beats.
3. **Deep Focus** — restrained, low-distraction instrumental loops.
4. **Rainy Window** — softer, reflective piano and downtempo textures.
5. **Coffee Break** — relaxed jazzy rhythms and playful warmth.
6. **Golden Hour** — organic guitar and sunlit, unhurried grooves.
7. **Pixel Drift** — light electronic and nostalgic synth textures.
8. **Night Shift** — darker, steady late-night beats without a jarring energy spike.
9. **Slow Orbit** — spacious ambient-leaning music for winding down.

These are curation briefs, not claims that Jamendo tags perfectly identify a sound. Select distinct, available Jamendo tracks for each collection by metadata, tags, duration, streamability, and exact license. Do not duplicate tracks between collections. Aim for about 55–65 minutes of valid tracks per collection, using actual metadata durations rather than a fixed track count; typical collections may need roughly 18–28 tracks. Metadata and availability can change, so show the runtime of currently resolved tracks rather than promising a permanent exact hour. Subjective listening/fit should be checked by a human; metadata-only selection is not an audition.

## Playback behavior
The playlist accordion shows all nine collections with name, track count, and approximate total runtime. One expands at a time; selecting a track starts it and makes that collection active. When a track ends, use the same persistent native audio element to move through its collection. At a collection boundary, **repeat off** advances to the first available track of the next collection. After the ninth it wraps to the first. **Repeat playlist on** wraps to the first track of the current collection instead. A repeat button beside the existing shuffle control reflects its pressed state; `R` toggles it. This is a playlist-repeat toggle, not single-song repeat. Manual next/previous follows the same collection boundary rule in both directions. Shuffle remains scoped to the active collection and avoids repeating the current track. An automatic transition to another collection changes the active/expanded collection in the UI. Pause never advances music.

## Catalog and API
Keep checked-in, ordered Jamendo ID allowlists grouped by playlist, with distinct stable playlist IDs and existing `jamendo-<id>` track IDs for favorites and hashes. Extend the metadata boundary to resolve all allowlisted IDs in bounded read-only Jamendo API batches, normalize title, artist, artwork, direct track URL, exact CC license URL, duration, and HTTPS stream URL, and return ordered `{ playlists: [{ id, title, creator, tracks: [...] }] }`. Never take client-supplied IDs or URLs, expose the client ID, download/proxy/cache audio, or commit stream URLs. Skip removed/invalid tracks; skip empty collections during navigation and show honest empty/error states if nothing playable remains. Keep artist, Jamendo, track and exact license attribution for the playing track. Old `#sc-…` hashes still fall back safely; existing Jamendo hashes resolve across all collections.

## Alternatives considered
- **Fixed curated collections (chosen):** consistent moods, order, length, stable links and reviewable attribution; requires manual selection and maintenance.
- **Live search by mood tag:** less curation work, but variable quality, duration, licenses and order on each load; not suited to deliberate hour-long collections.
- **Use third-party playlist embeds:** easier catalog management, but brings back the hidden-tab playback uncertainty that motivated the native player.

## Verification and limits
Test per-collection ordering/runtime, duplicate IDs, batching and missing metadata, playlist-boundary next/previous, repeat on/off, shuffle isolation, and hash/favorite stability. Browser-test the accordion, repeat control and keyboard shortcut, attribution, desktop/mobile layout, and end-of-track advancement. A hidden-tab test must observe actual `document.hidden === true` before claiming that behavior; phone screen-lock remains unverified. No deployment or merge without the user's approval.
