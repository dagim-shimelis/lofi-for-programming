import type { JamendoTrack } from "../data/jamendo-catalog"

function licenseName(url: string) {
  const match = new URL(url).pathname.match(/^\/licenses\/([^/]+)\/([^/]+)/)
  return match ? `CC ${match[1].toUpperCase()} ${match[2]}` : "Creative Commons license"
}

export function JamendoAttribution({ track }: { track: JamendoTrack }) {
  return (
    <div className="jamendo-credit" aria-label="Music attribution">
      <span>Music by <a href={track.url} target="_blank" rel="noreferrer">{track.artist}</a></span>
      <span><a href={track.url} target="_blank" rel="noreferrer">{track.title}</a> on <a href="https://www.jamendo.com/" target="_blank" rel="noreferrer">Jamendo</a></span>
      <a href={track.licenseUrl} target="_blank" rel="noreferrer">{licenseName(track.licenseUrl)}</a>
    </div>
  )
}
