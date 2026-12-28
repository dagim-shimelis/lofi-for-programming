import { expect, test } from "bun:test"

import type { JamendoPlaylist, JamendoTrack } from "../data/jamendo-catalog"
import { createNativePlayer } from "./native-player"

const tracks: JamendoTrack[] = [0, 1, 2].map((i) => ({
  id: `jamendo-${i + 1}`, number: i + 1, title: `Track ${i + 1}`,
  artist: `Artist ${i + 1}`, url: `https://www.jamendo.com/track/${i + 1}`,
  artwork: "/assets/meadow-cover.webp", licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
  streamUrl: `https://prod-1.storage.jamendo.com/?trackid=${i + 1}`,
  durationSeconds: 180,
}))

const playlists: JamendoPlaylist[] = [
  { id: "morning", title: "Morning", creator: "Test", artwork: "", tracks: tracks.slice(0, 2) },
  { id: "empty", title: "Empty", creator: "Test", artwork: "", tracks: [] },
  { id: "night", title: "Night", creator: "Test", artwork: "", tracks: tracks.slice(2) },
]

class FakeAudio extends EventTarget {
  private source = ""
  currentTime = 0
  duration = 180
  volume = 1
  muted = false
  paused = true
  ended = false
  playCount = 0
  rejectPlay = false

  get src() { return this.source }
  set src(value: string) { this.source = value; this.currentTime = 0; this.ended = false }
  load() { this.dispatchEvent(new Event("durationchange")) }
  async play() {
    this.playCount++
    if (this.rejectPlay) throw new DOMException("blocked", "NotAllowedError")
    this.paused = false
    this.dispatchEvent(new Event("playing"))
  }
  pause() { this.paused = true; this.dispatchEvent(new Event("pause")) }
  finish() { this.ended = true; this.paused = true; this.dispatchEvent(new Event("ended")) }
}

function setup(initialId = "", random = () => 0, catalog = playlists) {
  const audio = new FakeAudio()
  const controller = createNativePlayer(audio, catalog, initialId, () => {}, random)
  return { audio, controller }
}

test("starts paused on first playable playlist and resolves hashes across all collections", () => {
  const fallback = setup("sc-old-id")
  expect(fallback.controller.getState().selectedIndex).toBe(0)
  expect(fallback.controller.getState().selectedPlaylistId).toBe("morning")
  expect(fallback.audio.playCount).toBe(0)
  expect(fallback.audio.src).toBe(tracks[0]?.streamUrl)
  fallback.controller.destroy()
  const chosen = setup("jamendo-3")
  expect(chosen.controller.getState().selectedIndex).toBe(2)
  expect(chosen.controller.getState().selectedPlaylistId).toBe("night")
  chosen.controller.destroy()
})

test("ended advances over empty collections using the same audio element", async () => {
  const { audio, controller } = setup("jamendo-2")
  await controller.togglePlayback()
  audio.finish()
  await Promise.resolve()
  expect(controller.getState().selectedIndex).toBe(2)
  expect(controller.getState().selectedPlaylistId).toBe("night")
  expect(audio.src).toBe(tracks[2]?.streamUrl)
  expect(audio.playCount).toBe(2)
  controller.destroy()
})

test("repeat off wraps from the last collection to the first", async () => {
  const { audio, controller } = setup("jamendo-3")
  await controller.togglePlayback()
  audio.finish()
  await Promise.resolve()
  expect(controller.getState().selectedIndex).toBe(0)
  expect(audio.src).toBe(tracks[0]?.streamUrl)
  controller.destroy()
})

test("repeat on loops the active collection instead of advancing to the next", async () => {
  const { audio, controller } = setup("jamendo-2")
  controller.setIsRepeating(true)
  await controller.togglePlayback()
  audio.finish()
  await Promise.resolve()
  expect(controller.getState().selectedIndex).toBe(0)
  expect(controller.getState().selectedPlaylistId).toBe("morning")
  expect(audio.src).toBe(tracks[0]?.streamUrl)
  controller.destroy()
})

test("manual next and previous respect both boundary policies", () => {
  const { audio, controller } = setup("jamendo-1")
  controller.playPrevious()
  expect(controller.getState().selectedIndex).toBe(2)
  expect(controller.getState().selectedPlaylistId).toBe("night")
  controller.playNext()
  expect(controller.getState().selectedIndex).toBe(0)
  controller.setIsRepeating(true)
  controller.playPrevious()
  expect(controller.getState().selectedIndex).toBe(1)
  expect(audio.src).toBe(tracks[1]?.streamUrl)
  controller.destroy()
})

test("shuffle picks only another track in the active collection without retry loops", async () => {
  const { audio, controller } = setup("jamendo-1", () => 0)
  controller.setIsShuffling(true)
  controller.playNext()
  await Promise.resolve()
  expect(controller.getState().selectedIndex).toBe(1)
  controller.playNext()
  expect(controller.getState().selectedIndex).toBe(0)
  expect(audio.src).toBe(tracks[0]?.streamUrl)
  controller.destroy()
})

test("single-track collection stays within itself when shuffle is on", () => {
  const { audio, controller } = setup("jamendo-3")
  controller.setIsShuffling(true)
  controller.playNext()
  expect(controller.getState().selectedIndex).toBe(2)
  expect(audio.src).toBe(tracks[2]?.streamUrl)
  controller.destroy()
})

test("manual pause never advances even if an ended event arrives afterward", async () => {
  const { audio, controller } = setup()
  await controller.togglePlayback()
  await controller.togglePlayback()
  audio.finish()
  expect(controller.getState().selectedIndex).toBe(0)
  expect(audio.playCount).toBe(1)
  controller.destroy()
})

test("ignores a late ended event from a previously selected playlist", async () => {
  const { audio, controller } = setup()
  await controller.togglePlayback()
  controller.playIndex(2)
  audio.dispatchEvent(new Event("ended"))
  expect(controller.getState().selectedIndex).toBe(2)
  controller.destroy()
})

test("seeks in milliseconds and applies volume and mute to the native element", () => {
  const { audio, controller } = setup()
  controller.seekTo(90_000)
  expect(audio.currentTime).toBe(90)
  controller.seekBy(-10)
  expect(audio.currentTime).toBe(80)
  controller.setVolume(30)
  expect(audio.volume).toBe(0.3)
  controller.toggleMute()
  expect(audio.muted).toBe(true)
  controller.toggleMute()
  expect(audio.muted).toBe(false)
  controller.destroy()
})

test("a rejected play attempt reports an error without phantom playing", async () => {
  const { audio, controller } = setup()
  audio.rejectPlay = true
  await controller.togglePlayback()
  expect(controller.getState().isPlaying).toBe(false)
  expect(controller.getState().hasError).toBe(true)
  controller.destroy()
})

test("all-empty catalogs remain unready and never attempt playback", async () => {
  const { audio, controller } = setup("", () => 0, [playlists[1]])
  await controller.togglePlayback()
  expect(controller.getState().isReady).toBe(false)
  expect(controller.getState().selectedPlaylistId).toBe(null)
  expect(audio.playCount).toBe(0)
  controller.destroy()
})
