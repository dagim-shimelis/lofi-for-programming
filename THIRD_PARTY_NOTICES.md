# Third-party notices

This project includes and interacts with third-party software and services.

## Glassy UI

Source files under `src/components/glassyui/` are derived from [Glassy UI](https://github.com/alexburlis/glassyui), licensed under the MIT License.

Copyright (c) 2026 Glassy UI contributors

The Glassy UI copyright and permission notice are retained under the terms of its MIT License.

## Jamendo and artists

Playback uses a native HTML audio element and streams directly from Jamendo. The server-side [Jamendo tracks API](https://developer.jamendo.com/v3.0/tracks) resolves current metadata for a small fixed catalog. Each playing track has artist, track, provider and exact Creative Commons license links in the player. Individual licenses vary (including non-commercial and no-derivatives terms); the project's MIT license does not cover the music or artwork. No audio files are bundled, cached, proxied or redistributed by this project. This project is not affiliated with or endorsed by Jamendo.

## Other dependencies

Runtime and development dependencies are listed in `package.json` and locked in `bun.lock`. Each dependency remains subject to its own license.
