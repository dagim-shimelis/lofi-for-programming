import { expect, test } from "bun:test"

import { JAMENDO_PLAYLISTS, JAMENDO_TRACK_IDS } from "../data/jamendo-catalog"
import * as api from "./jamendo-api"

const loadJamendoPlaylists = (api as typeof api & { loadJamendoPlaylists?: (clientId: string, fetcher?: typeof fetch) => Promise<{ id: string; tracks: { id: string; number: number; durationSeconds: number; licenseUrl: string }[] }[]> }).loadJamendoPlaylists ?? (async () => [])

const [firstId, secondId] = JAMENDO_TRACK_IDS
const laterId = JAMENDO_PLAYLISTS[1].trackIds[0]

function track(id: string, overrides: Record<string, unknown> = {}) {
  return {
    id: Number(id), name: `Song ${id}`, artist_name: `Artist ${id}`,
    duration: 150, shareurl: `https://www.jamendo.com/track/${id}`,
    image: "https://usercontent.jamendo.com/cover.jpg",
    license_ccurl: "http://creativecommons.org/licenses/by-nc-nd/3.0/",
    audio: `https://prod-1.storage.jamendo.com/?trackid=${id}`,
    ...overrides,
  }
}

function respond(results: unknown[], ok = true): typeof fetch {
  return (async () => Response.json({ headers: { status: ok ? "success" : "failed" }, results }, { status: ok ? 200 : 503 })) as typeof fetch
}

test("batches allowlisted IDs and returns nested playlists in curated order", async () => {
  const requests: URL[] = []
  const selected = new Set([firstId, secondId, laterId])
  const fetcher = (async (input: RequestInfo | URL) => {
    const url = new URL(String(input))
    requests.push(url)
    const results = url.searchParams.getAll("id[]").filter((id) => selected.has(id)).reverse().map((id) => track(id))
    return Response.json({ headers: { status: "success" }, results })
  }) as typeof fetch
  const playlists = await loadJamendoPlaylists("test-id", fetcher)

  expect(requests.length).toBe(4)
  expect(requests.flatMap((url) => url.searchParams.getAll("id[]"))).toEqual([...JAMENDO_TRACK_IDS])
  expect(requests.every((url) => url.searchParams.getAll("id[]").length <= 50 && url.searchParams.get("limit") === String(url.searchParams.getAll("id[]").length))).toBe(true)
  expect(requests.every((url) => url.searchParams.get("client_id") === "test-id")).toBe(true)
  expect(playlists.map((p) => p.id)).toEqual(JAMENDO_PLAYLISTS.map((p) => p.id))
  expect(playlists[0]?.tracks.map((t) => t.id)).toEqual([`jamendo-${firstId}`, `jamendo-${secondId}`])
  expect(playlists[1]?.tracks.map((t) => t.id)).toEqual([`jamendo-${laterId}`])
  expect(playlists[0]?.tracks[0]?.durationSeconds).toBe(150)
  expect(playlists[1]?.tracks[0]?.number).toBe(1)
  expect(playlists[0]?.tracks[0]?.licenseUrl).toBe("https://creativecommons.org/licenses/by-nc-nd/3.0/")
})

test("skips removed and unstreamable tracks without renumbering the survivors", async () => {
  const playlists = await loadJamendoPlaylists("test-id", respond([
    track(firstId, { audio: "" }), track(secondId), track("9999999"),
  ]))
  expect(playlists[0]?.tracks.map((t) => t.id)).toEqual([`jamendo-${secondId}`])
  expect(playlists[0]?.tracks[0]?.number).toBe(1)
})

test("rejects unsafe streams, unknown licenses, zero duration and empty artist", async () => {
  const playlists = await loadJamendoPlaylists("test-id", respond([
    track(firstId, { audio: "http://untrusted.example/song.mp3" }),
    track(secondId, { license_ccurl: "https://example.com/license" }),
    track(JAMENDO_TRACK_IDS[2], { duration: 0 }),
    track(JAMENDO_TRACK_IDS[3], { artist_name: "" }),
  ]))
  expect(playlists.flatMap((p) => p.tracks)).toEqual([])
})

test("a failed metadata batch fails the catalog instead of silently shortening every mood", async () => {
  let calls = 0
  const fetcher = (async () => {
    calls++
    return Response.json({ headers: { status: calls === 2 ? "failed" : "success" }, results: [] }, { status: calls === 2 ? 503 : 200 })
  }) as typeof fetch
  expect(loadJamendoPlaylists("test-id", fetcher)).rejects.toThrow()
})
