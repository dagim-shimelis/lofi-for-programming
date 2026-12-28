# Jamendo native-player migration

## Intent
Replace the SoundCloud-based catalog and widget so a track can end and the next track can begin while the browser tab is hidden. Keep the existing meadow/CRT player, keyboard controls, seek timeline, shuffle, favorites, and responsive layout. The site is non-commercial and deployed on Vercel.

## Evidence and limits
In a throwaway Jamendo proof of concept, one native `<audio>` element advanced between two Jamendo streams while hidden in Chrome and Dia. The existing SoundCloud widget, SoundCloud's own playlist embed, and a preloaded second widget stalled at 0:00 until the tab became visible. One Jamendo test had a brief buffering pause before continuing. This supports a migration but is not a guarantee on every device, especially locked phones.

## Approaches
- **Replace SoundCloud with Jamendo (chosen):** one provider and one coherent playback path, but the 317 SoundCloud tracks and their 11 collections cannot be carried across automatically.
- Keep both providers: preserves the old catalog but retains its off-screen limitation and complicates the controls; rejected by the user.
- Put a Jamendo client ID directly in the Vite bundle: preserves fully static hosting but exposes the app credential to every browser and lets others consume its quota; rejected in favor of a Vercel function.

## Proposed experience
Launch with **one focused, mostly instrumental lofi playlist of roughly 12–18 individually reviewed Jamendo tracks**, not an automatic search result or a recreation of the 11 prior collections. Keep the existing playlist, artwork, playback controls, and slim timeline layout. Show each playing track's artist, a direct Jamendo track link, Jamendo provider credit, and its exact Creative Commons license link. No download or offline feature, no audio files committed or cached by the app.

Playback is driven by a single persistent native `HTMLAudioElement`: on `ended`, advance to the next curated track (or choose within that playlist when shuffle is on), assign the new stream URL, and call `play()`. A track selection or previous/next button follows the same flow. The timeline uses the native element's duration/currentTime and seeks within it. Volume/mute, pause/resume, favorite IDs, keyboard shortcuts, artwork and title all continue to work. Handle loading, buffering, blocked `play()` promises, removed tracks, and network errors without falsely showing “playing.” A manual pause must not trigger automatic next-track playback.

## Data and Vercel boundary
Keep a small checked-in allowlist of Jamendo track IDs and playlist order, not stream URLs or the client ID. A Vercel serverless endpoint fetches current metadata for only those IDs via Jamendo's read-only tracks API, using `JAMENDO_CLIENT_ID` from the Vercel environment (and an ignored local `.env.local`). It returns only the metadata needed by the UI (title, artist, artwork, direct track URL, license URL, duration and stream URL) and excludes unavailable/unstreamable tracks. The endpoint is not an arbitrary Jamendo proxy. No bearer token or ID is sent from the frontend to Jamendo. Local integration uses `vercel dev` or an equivalent local function runner; plain `vite` alone cannot serve the endpoint.

Jamendo's API terms currently permit non-commercial use, require creator and Jamendo attribution with a direct backlink per track, and prohibit app-designed offline caching. Before shipping, review every chosen track's license and ensure the hosted Vercel environment has the client ID. Do not download, copy, or reconstruct the old SoundCloud music. Existing SoundCloud hash links cannot map to new songs and should fall back safely to the first Jamendo track; old favorite IDs may remain in storage but should not appear as current favorites.

## Verification
Unit-test playlist advancement, shuffle boundary, end/pause distinction, seek/volume mapping, stale metadata handling, and API response validation. Browser-test play/pause/seek and two-track hidden-tab advancement in Chrome and Dia, plus responsive desktop/mobile layout. Test Vercel local and deployed endpoint configuration. Phone screen-lock behavior remains an explicit follow-up check, not a promised outcome.

## Non-goals
No restoration of the SoundCloud catalog, no dual-provider toggle, no backend user accounts, no offline downloads, no new music generation, and no guarantee against OS-level audio suspension.
