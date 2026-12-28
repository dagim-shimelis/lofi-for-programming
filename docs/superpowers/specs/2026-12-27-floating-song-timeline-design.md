# Floating song timeline

## Intent
Make it easy to see where the current song is and jump to a point near its end without opening SoundCloud. The tracker should feel clean and intuitive in the existing meadow player.

## Approaches
- A second row inside the bottom playback dock: compact, but rejected because the user prefers a separate floating strip.
- A separate floating strip directly below the bottom playback controls: chosen by the user; it gives the seek control more width while remaining visually tied to the controls.
- Progress in the playlist row: rejected because it is harder to scrub and may be out of view when a different playlist is expanded.

## Design
A separate, slim, rounded floating timeline dock centered directly below the existing bottom control dock. Both docks share the same horizontal center; the timeline dock targets twice the controls' rendered width, capped to fit the viewport on smaller screens. It shows elapsed time, a clearly draggable seek track with a visible thumb and progress fill, and total time. It uses the existing green/cream/glass visual language. The two docks have a modest vertical gap and neither obscures the other; reserve enough bottom space so they do not overlap the footer or content on phones.

```text
                 [previous] [play] [next] ...
       0:42  ━━━━━━━━━━━━━●────────────────  2:28
```

The slider is keyboard-operable and labeled for assistive technology. It shows 0:00 and a disabled track while duration is unknown, then becomes usable when SoundCloud reports duration. Position is clamped to the current duration; seeking updates the same player state as the existing J/L skip shortcuts. Changing songs resets the display until the new duration arrives. No change to the SoundCloud playback/auto-next mechanism is included.

## Scope and verification
Add the strip in the existing React player view, reusing the current `position`, `duration`, and `seekTo` hook API. Style it alongside the existing dock and its mobile breakpoints, with the controls raised enough to leave room for the slim timeline below. Add focused regression coverage for time formatting and seek behavior, then verify typecheck/lint/build and visually inspect desktop and phone widths. No playlist-level per-row progress, waveform, or changes to the background-playback issue.
