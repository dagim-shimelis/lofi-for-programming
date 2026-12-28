import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { SetStateAction } from "react"

import { JAMENDO_PLAYLIST } from "../data/jamendo-catalog"
import type { JamendoPlaylist, JamendoTrack } from "../data/jamendo-catalog"
import { createNativePlayer, initialNativePlayerState } from "../lib/native-player"
import type { NativePlayerState } from "../lib/native-player"

export function useJamendoPlayer(input: JamendoPlaylist[] | JamendoTrack[]) {
  // The flat input remains until App switches to the nested API in Task 4.
  const playlists = useMemo<JamendoPlaylist[]>(() =>
    input.length && "tracks" in input[0]
      ? input as JamendoPlaylist[]
      : [{ ...JAMENDO_PLAYLIST, tracks: input as JamendoTrack[] }],
  [input])
  const tracks = useMemo(() => playlists.flatMap((playlist) => playlist.tracks), [playlists])
  const audioRef = useRef<HTMLAudioElement>(null)
  const controllerRef = useRef<ReturnType<typeof createNativePlayer> | null>(null)
  const [state, setState] = useState<NativePlayerState>(initialNativePlayerState)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const controller = createNativePlayer(audio, playlists, window.location.hash.slice(1), (next) => {
      setState(next)
      const selected = tracks[next.selectedIndex]
      if (selected && window.location.hash.slice(1) !== selected.id) {
        window.history.replaceState(null, "", `#${selected.id}`)
      }
    })
    controllerRef.current = controller
    setState(controller.getState())
    return () => {
      controller.destroy()
      controllerRef.current = null
    }
  }, [playlists, tracks])

  const playIndex = useCallback((index: number, autoplay = true) => controllerRef.current?.playIndex(index, autoplay), [])
  const playNext = useCallback(() => controllerRef.current?.playNext(), [])
  const playPrevious = useCallback(() => controllerRef.current?.playPrevious(), [])
  const togglePlayback = useCallback(() => controllerRef.current?.togglePlayback(), [])
  const seekTo = useCallback((milliseconds: number) => controllerRef.current?.seekTo(milliseconds), [])
  const seekBy = useCallback((seconds: number) => controllerRef.current?.seekBy(seconds), [])
  const setVolume = useCallback((volume: number) => controllerRef.current?.setVolume(volume), [])
  const toggleMute = useCallback(() => controllerRef.current?.toggleMute(), [])
  const setIsShuffling = useCallback((value: SetStateAction<boolean>) => {
    const controller = controllerRef.current
    if (!controller) return
    controller.setIsShuffling(typeof value === "function" ? value(controller.getState().isShuffling) : value)
  }, [])
  const setIsRepeating = useCallback((value: SetStateAction<boolean>) => {
    const controller = controllerRef.current
    if (!controller) return
    controller.setIsRepeating(typeof value === "function" ? value(controller.getState().isRepeating) : value)
  }, [])

  return {
    audioRef,
    player: {
      ...state,
      selectedMix: tracks[state.selectedIndex],
      playIndex, playNext, playPrevious, togglePlayback, seekTo, seekBy,
      setVolume, toggleMute, setIsShuffling, setIsRepeating,
    },
  }
}
