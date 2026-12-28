import { expect, test } from "bun:test"

import type { JamendoTrack } from "../data/jamendo-catalog"
import { formatPlaylistRuntime } from "./playlist-runtime"

function track(durationSeconds: number): JamendoTrack {
  return {
    id: "jamendo-test", number: 1, title: "Test", artist: "Artist",
    url: "https://www.jamendo.com/track/123", artwork: "/assets/meadow-cover.webp",
    licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
    streamUrl: "https://prod-1.storage.jamendo.com/?trackid=123", durationSeconds,
  }
}

test("labels a playlist from the sum of playable track durations", () => {
  expect(formatPlaylistRuntime([track(1900), track(1620)])).toBe("~59 min")
  expect(formatPlaylistRuntime([track(3600), track(120)])).toBe("~1 hr 02 min")
})

test("an unavailable collection does not claim an hour of music", () => {
  expect(formatPlaylistRuntime([])).toBe("0 min")
})
