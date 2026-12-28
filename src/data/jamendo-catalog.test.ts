import { expect, test } from "bun:test"

import * as catalog from "./jamendo-catalog"

const JAMENDO_PLAYLISTS = (catalog as typeof catalog & { JAMENDO_PLAYLISTS?: { id: string; title: string; trackIds: readonly string[] }[] }).JAMENDO_PLAYLISTS ?? []
const { JAMENDO_TRACK_IDS } = catalog

const originalIds = [
  "2211573", "2238548", "2288532", "2150923", "2243600", "2279232",
  "2325073", "2262302", "2304350", "2312533", "2176800", "2300796",
]

test("provides nine named, populated mood collections with stable identities", () => {
  expect(JAMENDO_PLAYLISTS.map((playlist) => playlist.title)).toEqual([
    "Lofi for Programming", "Morning Light", "Deep Focus", "Rainy Window",
    "Coffee Break", "Golden Hour", "Pixel Drift", "Night Shift", "Slow Orbit",
  ])
  expect(new Set(JAMENDO_PLAYLISTS.map((playlist) => playlist.id)).size).toBe(9)
  expect(JAMENDO_PLAYLISTS.every((playlist) => playlist.trackIds.length > 0)).toBe(true)
})

test("retains all existing Jamendo favorites and hashes in the first collection", () => {
  expect(JAMENDO_PLAYLISTS[0]?.trackIds.slice(0, originalIds.length)).toEqual(originalIds)
})

test("uses each track once and exposes exactly the ordered allowlist", () => {
  const ids = JAMENDO_PLAYLISTS.flatMap((playlist) => playlist.trackIds)
  expect(new Set(ids).size).toBe(ids.length)
  expect([...JAMENDO_TRACK_IDS]).toEqual(ids)
})
