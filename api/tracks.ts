import { loadJamendoTracks } from "../src/lib/jamendo-api"

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== "GET") return Response.json({ error: "Method not allowed" }, { status: 405 })

  const clientId = process.env.JAMENDO_CLIENT_ID
  if (!clientId) return Response.json({ error: "Music catalog unavailable" }, { status: 503 })

  try {
    const tracks = await loadJamendoTracks(clientId)
    return Response.json({ tracks }, { headers: { "Cache-Control": "no-store" } })
  } catch {
    return Response.json({ error: "Music catalog unavailable" }, { status: 502 })
  }
}
