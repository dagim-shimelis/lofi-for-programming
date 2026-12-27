import { JAMENDO_TRACK_IDS } from "../data/jamendo-catalog"
import type { JamendoTrack } from "../data/jamendo-catalog"

function secureUrl(value: unknown, hostname: (host: string) => boolean): string | null {
  if (typeof value !== "string") return null
  try {
    const url = new URL(value)
    if (url.protocol === "http:" && url.hostname === "creativecommons.org") url.protocol = "https:"
    return url.protocol === "https:" && hostname(url.hostname) ? url.toString() : null
  } catch {
    return null
  }
}

function normalizeTrack(value: unknown, number: number): JamendoTrack | null {
  if (!value || typeof value !== "object") return null
  const track = value as Record<string, unknown>
  const id = String(track.id)
  if (!JAMENDO_TRACK_IDS.some((allowed) => allowed === id)) return null
  const title = typeof track.name === "string" ? track.name.trim() : ""
  const artist = typeof track.artist_name === "string" ? track.artist_name.trim() : ""
  const url = secureUrl(track.shareurl, (host) => host === "www.jamendo.com" || host === "jamendo.com")
  const licenseUrl = secureUrl(track.license_ccurl, (host) => host === "creativecommons.org")
  const streamUrl = secureUrl(track.audio, (host) => host === "jamendo.com" || host.endsWith(".jamendo.com"))
  const artwork = secureUrl(track.image || track.album_image, (host) => host === "usercontent.jamendo.com")
  if (!title || !artist || !url || !licenseUrl || !new URL(licenseUrl).pathname.startsWith("/licenses/") || !streamUrl || !Number.isFinite(track.duration) || Number(track.duration) <= 0) return null
  return { id: `jamendo-${id}`, number, title, artist, url, licenseUrl, streamUrl, artwork: artwork ?? "/assets/meadow-cover.webp" }
}

export async function loadJamendoTracks(clientId: string, fetcher: typeof fetch = fetch): Promise<JamendoTrack[]> {
  const url = new URL("https://api.jamendo.com/v3.0/tracks/")
  url.searchParams.set("client_id", clientId)
  url.searchParams.set("format", "json")
  url.searchParams.set("limit", String(JAMENDO_TRACK_IDS.length))
  url.searchParams.set("audioformat", "mp31")
  for (const id of JAMENDO_TRACK_IDS) url.searchParams.append("id[]", id)

  const response = await fetcher(url.toString(), { signal: AbortSignal.timeout(10_000) })
  if (!response.ok) throw new Error("Jamendo catalog request failed")
  const body: unknown = await response.json()
  if (!body || typeof body !== "object") throw new Error("Invalid Jamendo catalog")
  const data = body as { headers?: { status?: string }; results?: unknown }
  if (data.headers?.status !== "success" || !Array.isArray(data.results)) throw new Error("Invalid Jamendo catalog")

  const byId = new Map<string, unknown>()
  for (const value of data.results) {
    if (value && typeof value === "object" && "id" in value) byId.set(String(value.id), value)
  }
  const tracks: JamendoTrack[] = []
  for (const id of JAMENDO_TRACK_IDS) {
    const candidate = normalizeTrack(byId.get(id), tracks.length + 1)
    if (candidate) tracks.push(candidate)
  }
  return tracks
}
