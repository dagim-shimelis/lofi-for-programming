import type { JamendoTrack } from "../data/jamendo-catalog"

export function formatPlaylistRuntime(tracks: JamendoTrack[]): string {
  const minutes = Math.round(tracks.reduce((total, track) => total + track.durationSeconds, 0) / 60)
  if (!minutes) return "0 min"
  if (minutes < 60) return `~${minutes} min`
  const hours = Math.floor(minutes / 60)
  return `~${hours} hr ${String(minutes % 60).padStart(2, "0")} min`
}
