import type { JamendoPlaylist } from "../data/jamendo-catalog"

export type AudioPort = Pick<HTMLAudioElement, "src" | "currentTime" | "duration" | "volume" | "muted" | "paused" | "ended" | "play" | "pause" | "load" | "addEventListener" | "removeEventListener">

export type NativePlayerState = {
  selectedIndex: number
  selectedPlaylistId: string | null
  isRepeating: boolean
  isReady: boolean
  isPlaying: boolean
  hasPlayed: boolean
  isChangingTrack: boolean
  trackChangeToken: number
  duration: number
  position: number
  volume: number
  isMuted: boolean
  isShuffling: boolean
  hasError: boolean
}

export const initialNativePlayerState: NativePlayerState = {
  selectedIndex: 0, selectedPlaylistId: null, isRepeating: false,
  isReady: false, isPlaying: false, hasPlayed: false,
  isChangingTrack: false, trackChangeToken: 0, duration: 0, position: 0,
  volume: 72, isMuted: false, isShuffling: false, hasError: false,
}

export function createNativePlayer(
  audio: AudioPort,
  playlists: JamendoPlaylist[],
  initialId: string,
  onChange: (state: NativePlayerState) => void,
  random: () => number = Math.random,
) {
  const tracks = playlists.flatMap((playlist) => playlist.tracks)
  let offset = 0
  const segments = playlists.flatMap((playlist) => {
    const start = offset
    offset += playlist.tracks.length
    return playlist.tracks.length ? [{ id: playlist.id, start, end: offset }] : []
  })
  const segmentFor = (index: number) => segments.find((segment) => index >= segment.start && index < segment.end)
  const initialIndex = Math.max(0, tracks.findIndex((track) => track.id === initialId))
  let state: NativePlayerState = {
    ...initialNativePlayerState,
    selectedIndex: initialIndex,
    selectedPlaylistId: segmentFor(initialIndex)?.id ?? null,
    isReady: tracks.length > 0,
  }
  let wantsPlayback = false
  let generation = 0
  let destroyed = false
  let lastAudibleVolume = 72

  const update = (change: Partial<NativePlayerState>) => {
    if (destroyed) return
    state = { ...state, ...change }
    onChange(state)
  }

  audio.volume = 0.72
  if (tracks[state.selectedIndex]) audio.src = tracks[state.selectedIndex].streamUrl

  const startPlayback = async () => {
    if (!tracks[state.selectedIndex] || destroyed) return
    const request = ++generation
    wantsPlayback = true
    update({ isChangingTrack: true, hasError: false })
    try {
      await audio.play()
    } catch {
      if (request !== generation || destroyed) return
      wantsPlayback = false
      update({ isPlaying: false, isChangingTrack: false, hasError: true })
    }
  }

  const playIndex = (index: number, autoplay = true) => {
    if (!tracks.length || destroyed || !Number.isFinite(index)) return
    const safeIndex = ((Math.trunc(index) % tracks.length) + tracks.length) % tracks.length
    const changing = safeIndex !== state.selectedIndex
    const wasPlaying = wantsPlayback
    generation++
    wantsPlayback = autoplay
    audio.pause()
    audio.src = tracks[safeIndex].streamUrl
    audio.load()
    update({
      selectedIndex: safeIndex, selectedPlaylistId: segmentFor(safeIndex)?.id ?? null,
      isPlaying: false, isChangingTrack: autoplay,
      trackChangeToken: state.trackChangeToken + (changing && wasPlaying ? 1 : 0),
      duration: 0, position: 0, hasError: false,
    })
    if (autoplay) void startPlayback()
  }

  const playNext = () => {
    const segment = segmentFor(state.selectedIndex)
    if (!segment) return
    const count = segment.end - segment.start
    if (state.isShuffling) {
      if (count === 1) return playIndex(state.selectedIndex)
      // Choose among all other tracks in this collection, without retries.
      const offset = 1 + Math.min(count - 2, Math.floor(Math.max(0, random()) * (count - 1)))
      return playIndex(segment.start + (state.selectedIndex - segment.start + offset) % count)
    }
    if (state.selectedIndex + 1 < segment.end) return playIndex(state.selectedIndex + 1)
    if (state.isRepeating) return playIndex(segment.start)
    const next = segments[(segments.indexOf(segment) + 1) % segments.length]
    playIndex(next.start)
  }
  const playPrevious = () => {
    const segment = segmentFor(state.selectedIndex)
    if (!segment) return
    if (state.selectedIndex > segment.start) return playIndex(state.selectedIndex - 1)
    if (state.isRepeating) return playIndex(segment.end - 1)
    const previous = segments[(segments.indexOf(segment) - 1 + segments.length) % segments.length]
    playIndex(previous.end - 1)
  }
  const togglePlayback = async () => {
    if (!tracks.length) return
    if (wantsPlayback) {
      generation++
      wantsPlayback = false
      audio.pause()
      update({ isPlaying: false, isChangingTrack: false })
    } else await startPlayback()
  }
  const seekTo = (milliseconds: number) => {
    if (!Number.isFinite(milliseconds) || !tracks.length) return
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration * 1000 : state.duration
    const position = Math.max(0, Math.min(milliseconds, duration || milliseconds))
    audio.currentTime = position / 1000
    update({ position })
  }
  const seekBy = (seconds: number) => seekTo(audio.currentTime * 1000 + seconds * 1000)
  const setVolume = (volume: number) => {
    if (!Number.isFinite(volume)) return
    const safeVolume = Math.max(0, Math.min(100, volume))
    if (safeVolume > 0) lastAudibleVolume = safeVolume
    audio.volume = safeVolume / 100
    audio.muted = safeVolume === 0
    update({ volume: safeVolume, isMuted: safeVolume === 0 })
  }
  const toggleMute = () => {
    if (state.isMuted) {
      const volume = state.volume || lastAudibleVolume
      audio.volume = volume / 100
      audio.muted = false
      update({ volume, isMuted: false })
    } else {
      audio.muted = true
      update({ isMuted: true })
    }
  }
  const setIsShuffling = (isShuffling: boolean) => update({ isShuffling })
  const setIsRepeating = (isRepeating: boolean) => update({ isRepeating })

  const listeners: Record<string, EventListener> = {
    playing: () => {
      if (!wantsPlayback) return
      update({ isPlaying: true, hasPlayed: true, isChangingTrack: false, hasError: false })
    },
    pause: () => update({ isPlaying: false }),
    waiting: () => { if (wantsPlayback) update({ isPlaying: false, isChangingTrack: true }) },
    timeupdate: () => {
      const position = audio.currentTime * 1000
      if (Number.isFinite(position)) update({ position })
    },
    durationchange: () => update({ duration: Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration * 1000 : 0 }),
    ended: () => { if (wantsPlayback && audio.ended) playNext() },
    error: () => {
      wantsPlayback = false
      generation++
      update({ isPlaying: false, isChangingTrack: false, hasError: true })
    },
  }
  for (const [event, listener] of Object.entries(listeners)) audio.addEventListener(event, listener)

  return {
    getState: () => state,
    playIndex, playNext, playPrevious, togglePlayback, seekTo, seekBy,
    setVolume, toggleMute, setIsShuffling, setIsRepeating,
    destroy: () => {
      if (destroyed) return
      destroyed = true
      generation++
      for (const [event, listener] of Object.entries(listeners)) audio.removeEventListener(event, listener)
      audio.pause()
    },
  }
}
