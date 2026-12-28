import { expect, test } from "bun:test"

import type { JamendoTrack } from "../data/jamendo-catalog"
import { createNativePlayer } from "./native-player"

const tracks: JamendoTrack[] = [0, 1, 2].map((i) => ({
  id: `jamendo-${i + 1}`, number: i + 1, title: `Track ${i + 1}`,
  artist: `Artist ${i + 1}`, url: `https://www.jamendo.com/track/${i + 1}`,
  artwork: "/assets/meadow-cover.webp", licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
  streamUrl: `https://prod-1.storage.jamendo.com/?trackid=${i + 1}`,
  durationSeconds: 180,
}))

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

function setup(initialId = "", random = () => 0) {
  const audio = new FakeAudio()
  const controller = createNativePlayer(audio, tracks, initialId, () => {}, random)
  return { audio, controller }
}

test("starts paused on the requested track and falls back for an old hash", () => {
  const { audio, controller } = setup("sc-old-id")
  expect(controller.getState().selectedIndex).toBe(0)
  expect(controller.getState().isReady).toBe(true)
  expect(audio.playCount).toBe(0)
  expect(audio.src).toBe(tracks[0]?.streamUrl)
  controller.destroy()
  const chosen = setup("jamendo-2")
  expect(chosen.controller.getState().selectedIndex).toBe(1)
  chosen.controller.destroy()
})

test("advances on ended using the same audio element and starts the next track", async () => {
  const { audio, controller } = setup()
  await controller.togglePlayback()
  audio.finish()
  await Promise.resolve()
  expect(controller.getState().selectedIndex).toBe(1)
  expect(audio.src).toBe(tracks[1]?.streamUrl)
  expect(audio.playCount).toBe(2)
  expect(controller.getState().isPlaying).toBe(true)
  controller.destroy()
})

test("manual pause never advances, even if an ended event arrives afterward", async () => {
  const { audio, controller } = setup()
  await controller.togglePlayback()
  await controller.togglePlayback()
  audio.finish()
  expect(controller.getState().selectedIndex).toBe(0)
  expect(audio.playCount).toBe(1)
  controller.destroy()
})

test("shuffle selects another track without retry loops", async () => {
  const { audio, controller } = setup("jamendo-1", () => 0)
  controller.setIsShuffling(true)
  controller.playNext()
  await Promise.resolve()
  expect(controller.getState().selectedIndex).toBe(1)
  expect(audio.src).toBe(tracks[1]?.streamUrl)
  controller.destroy()
})

test("seeks in milliseconds and applies volume and mute to the native element", async () => {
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

test("ignores a late ended event from a previously selected track", async () => {
  const { audio, controller } = setup()
  await controller.togglePlayback()
  controller.playIndex(2)
  audio.dispatchEvent(new Event("ended"))
  expect(controller.getState().selectedIndex).toBe(2)
  controller.destroy()
})

test("empty catalog stays unready and never attempts playback", async () => {
  const audio = new FakeAudio()
  const controller = createNativePlayer(audio, [], "", () => {})
  await controller.togglePlayback()
  expect(controller.getState().isReady).toBe(false)
  expect(audio.playCount).toBe(0)
  controller.destroy()
})
