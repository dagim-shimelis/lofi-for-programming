import { expect, test } from "bun:test"

import { scrollPlaylistHeaderIntoView } from "./playlist-visibility"

function element(top: number, bottom: number) {
  return { getBoundingClientRect: () => ({ top, bottom }) }
}

test("scrolls a newly active playlist header into the accordion viewport", () => {
  const container = { ...element(200, 630), scrollTop: 699 }
  scrollPlaylistHeaderIntoView(container, element(-360, -306))
  expect(container.scrollTop).toBe(139)
})

test("does not shift a playlist header already visible in the accordion", () => {
  const container = { ...element(200, 630), scrollTop: 90 }
  scrollPlaylistHeaderIntoView(container, element(260, 314))
  expect(container.scrollTop).toBe(90)
})

test("scrolls down when the next playlist header is below the viewport", () => {
  const container = { ...element(200, 630), scrollTop: 90 }
  scrollPlaylistHeaderIntoView(container, element(700, 754))
  expect(container.scrollTop).toBe(214)
})
