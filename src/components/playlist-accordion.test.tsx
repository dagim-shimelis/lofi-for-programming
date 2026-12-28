import { expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"

import type { JamendoPlaylist, JamendoTrack } from "../data/jamendo-catalog"
import { PlaylistAccordion } from "./playlist-accordion"

function track(id: number, title: string): JamendoTrack {
  return {
    id: `jamendo-${id}`, number: 1, title, artist: "Artist",
    url: `https://www.jamendo.com/track/${id}`, artwork: "/assets/meadow-cover.webp",
    licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
    streamUrl: `https://prod-1.storage.jamendo.com/?trackid=${id}`, durationSeconds: 180,
  }
}

const names = ["Morning", "Night", "Deep", "Rain", "Coffee", "Golden", "Pixel", "Slow", "Quiet"]
const playlists: JamendoPlaylist[] = names.map((title, index) => ({
  id: `mood-${index}`, title, creator: "Independent artists", artwork: "",
  tracks: index === 8 ? [] : [track(index + 1, index === 1 ? "Moonlight" : "Sunrise")],
}))

test("shows nine separate moods with runtime and only the expanded collection's tracks", () => {
  const html = renderToStaticMarkup(<PlaylistAccordion
    playlists={playlists} selectedIndex={1} expandedPlaylistId="mood-1" isPlaying
    playedTrackIds={new Set(["jamendo-2"])} favorites={["jamendo-2"]}
    onExpand={() => {}} onPlay={() => {}}
  />)
  for (const title of names) expect(html).toContain(title)
  expect(html).toContain("1 track · ~3 min")
  expect(html).toContain("0 tracks · 0 min")
  expect(html).toContain("Moonlight")
  expect(html).not.toContain("Sunrise")
  expect(html).toContain('aria-current="true"')
  expect(html).toContain('aria-expanded="true"')
  expect(html).toContain("Favorite")
})

test("an expanded empty mood says why it has no playable rows", () => {
  const html = renderToStaticMarkup(<PlaylistAccordion
    playlists={playlists} selectedIndex={0} expandedPlaylistId="mood-8" isPlaying={false}
    playedTrackIds={new Set()} favorites={[]} onExpand={() => {}} onPlay={() => {}}
  />)
  expect(html).toContain("No playable tracks right now")
})
