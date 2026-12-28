import { expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"

import type { JamendoTrack } from "../data/jamendo-catalog"
import { JamendoAttribution } from "./jamendo-attribution"

const track: JamendoTrack = {
  id: "jamendo-123", number: 1, title: "Quiet Keys", artist: "River Glass",
  url: "https://www.jamendo.com/track/123", artwork: "/assets/meadow-cover.webp",
  licenseUrl: "https://creativecommons.org/licenses/by-nc-nd/3.0/",
  streamUrl: "https://prod-1.storage.jamendo.com/?trackid=123", durationSeconds: 150,
}

test("credits the playing artist and track with direct Jamendo and exact CC license links", () => {
  const html = renderToStaticMarkup(<JamendoAttribution track={track} />)
  expect(html).toContain("River Glass")
  expect(html).toContain("Quiet Keys")
  expect(html).toContain('href="https://www.jamendo.com/track/123"')
  expect(html).toContain('href="https://www.jamendo.com/"')
  expect(html).toContain('href="https://creativecommons.org/licenses/by-nc-nd/3.0/"')
  expect(html).toContain("CC BY-NC-ND 3.0")
})
