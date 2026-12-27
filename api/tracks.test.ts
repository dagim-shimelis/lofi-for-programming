import { afterEach, expect, test } from "bun:test"

import handler from "./tracks"

const originalFetch = globalThis.fetch
const originalClientId = process.env.JAMENDO_CLIENT_ID

afterEach(() => {
  globalThis.fetch = originalFetch
  if (originalClientId === undefined) delete process.env.JAMENDO_CLIENT_ID
  else process.env.JAMENDO_CLIENT_ID = originalClientId
})

test("returns a non-secret configuration error when client ID is absent", async () => {
  delete process.env.JAMENDO_CLIENT_ID
  const response = await handler(new Request("http://localhost/api/tracks"))
  const body = await response.json()
  expect(response.status).toBe(503)
  expect(body).toEqual({ error: "Music catalog unavailable" })
})

test("serves only curated metadata even when the request contains arbitrary IDs", async () => {
  process.env.JAMENDO_CLIENT_ID = "test-secret"
  let upstreamUrl = ""
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    upstreamUrl = String(input)
    return Response.json({ headers: { status: "success" }, results: [] })
  }) as typeof fetch
  const response = await handler(new Request("http://localhost/api/tracks?id[]=999&url=https://evil.example"))
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ tracks: [] })
  expect(upstreamUrl).not.toContain("999")
  expect(upstreamUrl).not.toContain("evil.example")
})

test("hides upstream errors and credentials from clients", async () => {
  process.env.JAMENDO_CLIENT_ID = "test-secret"
  globalThis.fetch = (async () => { throw new Error("test-secret upstream failure") }) as typeof fetch
  const response = await handler(new Request("http://localhost/api/tracks"))
  expect(response.status).toBe(502)
  expect(await response.text()).not.toContain("test-secret")
})
