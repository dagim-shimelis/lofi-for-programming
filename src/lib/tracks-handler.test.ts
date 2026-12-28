import { afterEach, expect, test } from "bun:test"
import { createServer } from "node:http"

import handler from "../../api/tracks"

const originalFetch = globalThis.fetch
const originalClientId = process.env.JAMENDO_CLIENT_ID

afterEach(() => {
  globalThis.fetch = originalFetch
  if (originalClientId === undefined) delete process.env.JAMENDO_CLIENT_ID
  else process.env.JAMENDO_CLIENT_ID = originalClientId
})

async function request(path = "/api/tracks") {
  const server = createServer((req, res) => { void handler(req, res) })
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  const address = server.address()
  if (!address || typeof address === "string") throw new Error("No local port")
  try {
    return await originalFetch(`http://127.0.0.1:${address.port}${path}`, { signal: AbortSignal.timeout(1500) })
  } finally {
    server.closeAllConnections()
    server.close()
  }
}

test("returns a non-secret configuration error when client ID is absent", async () => {
  delete process.env.JAMENDO_CLIENT_ID
  const response = await request()
  expect(response.status).toBe(503)
  expect(await response.json()).toEqual({ error: "Music catalog unavailable" })
})

test("serves only curated metadata even when the request contains arbitrary IDs", async () => {
  process.env.JAMENDO_CLIENT_ID = "test-secret"
  let upstreamUrl = ""
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    upstreamUrl = String(input)
    const ids = new URL(upstreamUrl).searchParams.getAll("id[]")
    const results = ids.includes("2211573") ? [{
      id: 2211573, name: "earlgrey", artist_name: "Lofi-fe", duration: 147,
      shareurl: "https://www.jamendo.com/track/2211573",
      image: "https://usercontent.jamendo.com/cover.jpg",
      license_ccurl: "http://creativecommons.org/licenses/by-nc-nd/3.0/",
      audio: "https://prod-1.storage.jamendo.com/?trackid=2211573",
    }] : []
    return Response.json({ headers: { status: "success" }, results })
  }) as typeof fetch
  const response = await request("/api/tracks?id[]=999&url=https://evil.example")
  expect(response.status).toBe(200)
  const body = await response.json()
  expect(body.playlists).toHaveLength(9)
  expect(body.playlists[0].tracks[0]).toMatchObject({ id: "jamendo-2211573", durationSeconds: 147 })
  expect(upstreamUrl).not.toContain("999")
  expect(upstreamUrl).not.toContain("evil.example")
})

test("hides upstream errors and credentials from clients", async () => {
  process.env.JAMENDO_CLIENT_ID = "test-secret"
  globalThis.fetch = (async () => { throw new Error("test-secret upstream failure") }) as typeof fetch
  const response = await request()
  expect(response.status).toBe(502)
  expect(await response.text()).not.toContain("test-secret")
})
