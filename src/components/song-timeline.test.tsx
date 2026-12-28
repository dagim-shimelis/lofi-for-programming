import { expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"

import { SongTimeline } from "./song-timeline"

test("shows the current song time and an accessible seek control", () => {
  const html = renderToStaticMarkup(
    <SongTimeline position={62_000} duration={148_000} onSeek={() => {}} />,
  )

  expect(html).toContain("1:02")
  expect(html).toContain("2:28")
  expect(html).toContain('aria-label="Seek within song"')
  expect(html).toContain('aria-valuemax="148000"')
})

test("does not offer seeking before the song duration is known", () => {
  const html = renderToStaticMarkup(
    <SongTimeline position={62_000} duration={0} onSeek={() => {}} />,
  )

  expect(html).toContain("0:00")
  expect(html).toContain('data-disabled=""')
  expect(html).toContain('aria-disabled="true"')
})

test("does not show stale progress after duration resets for a new song", () => {
  const html = renderToStaticMarkup(
    <SongTimeline position={62_000} duration={Number.NaN} onSeek={() => {}} />,
  )

  expect(html).not.toContain("1:02")
  expect(html).toContain("0:00")
})
