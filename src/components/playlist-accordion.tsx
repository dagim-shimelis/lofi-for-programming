import { useEffect, useRef } from "react"
import { ChevronDownIcon } from "lucide-react"

import type { JamendoPlaylist } from "../data/jamendo-catalog"
import { formatPlaylistRuntime } from "../lib/playlist-runtime"
import { scrollPlaylistHeaderIntoView } from "../lib/playlist-visibility"

type PlaylistAccordionProps = {
  playlists: JamendoPlaylist[]
  selectedIndex: number
  expandedPlaylistId: string | null
  isPlaying: boolean
  playedTrackIds: Set<string>
  favorites: string[]
  onExpand: (id: string) => void
  onPlay: (index: number) => void
}

export function PlaylistAccordion({
  playlists, selectedIndex, expandedPlaylistId, isPlaying,
  playedTrackIds, favorites, onExpand, onPlay,
}: PlaylistAccordionProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const previousActiveId = useRef<string | null>(null)
  const activePlaylistId = playlists.find((playlist, index) => {
    const start = playlists.slice(0, index).reduce((total, item) => total + item.tracks.length, 0)
    return selectedIndex >= start && selectedIndex < start + playlist.tracks.length
  })?.id ?? null

  useEffect(() => {
    if (previousActiveId.current && activePlaylistId !== previousActiveId.current && activePlaylistId) {
      const container = containerRef.current
      const header = container?.querySelector<HTMLElement>('.playlist-trigger[data-active="true"]')
      if (container && header) scrollPlaylistHeaderIntoView(container, header)
    }
    previousActiveId.current = activePlaylistId
  }, [activePlaylistId])

  return (
    <div className="playlist-accordion" ref={containerRef}>
      {playlists.map((playlist, playlistIndex) => {
        const start = playlists.slice(0, playlistIndex).reduce((total, item) => total + item.tracks.length, 0)
        const expanded = expandedPlaylistId === playlist.id
        const activePlaylist = playlist.tracks.length > 0 && selectedIndex >= start && selectedIndex < start + playlist.tracks.length
        const selectedTrack = activePlaylist ? playlist.tracks[selectedIndex - start] : undefined
        const showCollapsedTrack = !expanded && selectedTrack && playedTrackIds.has(selectedTrack.id)
        const panelId = `${playlist.id}-tracks`
        return (
          <section className="playlist-group" key={playlist.id}>
            <button
              className="playlist-trigger"
              type="button"
              aria-expanded={expanded}
              aria-controls={panelId}
              data-active={activePlaylist ? "true" : undefined}
              onClick={() => onExpand(playlist.id)}
            >
              <span className="playlist-copy">
                <strong>{playlist.title}</strong>
                {showCollapsedTrack ? (
                  <small className="playlist-now-playing" data-playing={isPlaying ? "true" : undefined}>
                    <span className="levels" aria-hidden="true"><i /><i /><i /></span>
                    <span>{isPlaying ? "Playing" : "Paused"} · {selectedTrack.title}</span>
                  </small>
                ) : (
                  <small>{playlist.creator} · {playlist.tracks.length} {playlist.tracks.length === 1 ? "track" : "tracks"} · {formatPlaylistRuntime(playlist.tracks)}</small>
                )}
              </span>
              <ChevronDownIcon className="playlist-chevron" aria-hidden="true" />
            </button>
            {expanded && (playlist.tracks.length ? (
              <ol className="tracks" id={panelId}>
                {playlist.tracks.map((mix, index) => {
                  const globalIndex = start + index
                  const active = globalIndex === selectedIndex
                  return (
                    <li key={mix.id}>
                      <button
                        className="track"
                        type="button"
                        aria-current={active ? "true" : undefined}
                        data-playing={active && isPlaying ? "true" : undefined}
                        data-has-played={active && playedTrackIds.has(mix.id) ? "true" : undefined}
                        onClick={() => onPlay(globalIndex)}
                      >
                        <span className="track-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                        <span className="track-current levels" aria-hidden="true"><i /><i /><i /></span>
                        <span className="track-name">{mix.title}</span>
                        <span className="track-favorite" aria-label={favorites.includes(mix.id) ? "Favorite" : undefined}>
                          {favorites.includes(mix.id) ? "♥" : ""}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            ) : <p className="catalog-status" id={panelId}>No playable tracks right now.</p>)}
          </section>
        )
      })}
    </div>
  )
}
