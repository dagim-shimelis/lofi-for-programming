import { expect, test } from "bun:test"

import { JAMENDO_TRACK_IDS } from "../data/jamendo-catalog"
import { loadJamendoTracks } from "./jamendo-api"

const [firstId, secondId] = JAMENDO_TRACK_IDS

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

test("requests only curated IDs and preserves curated order despite API response order", async () => {
  let requested = ""
  const fetcher = (async (input: RequestInfo | URL) => {
    requested = String(input)
    return Response.json({ headers: { status: "success" }, results: [track(secondId), track(firstId)] })
  }) as typeof fetch
  const result = await loadJamendoTracks("test-id", fetcher)
  const query = new URL(requested).searchParams

  expect(query.get("client_id")).toBe("test-id")
  expect(query.get("limit")).toBe(String(JAMENDO_TRACK_IDS.length))
  expect(query.getAll("id[]")).toEqual([...JAMENDO_TRACK_IDS])
  expect(result.map((t) => t.id)).toEqual([`jamendo-${firstId}`, `jamendo-${secondId}`])
  expect(result[0]?.licenseUrl).toBe("https://creativecommons.org/licenses/by-nc-nd/3.0/")
  expect(result[0]?.artist).toBe(`Artist ${firstId}`)
  expect(result[0]?.number).toBe(1)
  expect(result[1]?.number).toBe(2)
})

test("skips removed, unstreamable and invalid tracks without reordering survivors", async () => {
  const result = await loadJamendoTracks("test-id", respond([
    track(firstId, { audio: "" }),
    track(secondId),
    track("9999999"),
  ]))
  expect(result.map((t) => t.id)).toEqual([`jamendo-${secondId}`])
  expect(result[0]?.number).toBe(1)
})

test("rejects unsafe streams, unknown licenses and empty metadata", async () => {
  const result = await loadJamendoTracks("test-id", respond([
    track(firstId, { audio: "http://untrusted.example/song.mp3" }),
    track(secondId, { license_ccurl: "https://example.com/license" }),
    track(JAMENDO_TRACK_IDS[2], { artist_name: "" }),
  ]))
  expect(result).toEqual([])
})

test("throws on failed upstream response rather than treating it as an empty playlist", async () => {
  expect(loadJamendoTracks("test-id", respond([], false))).rejects.toThrow()
})
