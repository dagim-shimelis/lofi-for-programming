import type { IncomingMessage, ServerResponse } from "node:http"

import { loadJamendoPlaylists } from "../src/lib/jamendo-api"

export default async function handler(request: IncomingMessage, response: ServerResponse): Promise<void> {
  response.setHeader("Content-Type", "application/json; charset=utf-8")
  response.setHeader("Cache-Control", "no-store")
  const send = (status: number, body: unknown) => {
    response.statusCode = status
    response.end(JSON.stringify(body))
  }

  if (request.method !== "GET") return send(405, { error: "Method not allowed" })

  const clientId = process.env.JAMENDO_CLIENT_ID
  if (!clientId) return send(503, { error: "Music catalog unavailable" })

  try {
    const playlists = await loadJamendoPlaylists(clientId)
    send(200, { playlists })
  } catch {
    send(502, { error: "Music catalog unavailable" })
  }
}
