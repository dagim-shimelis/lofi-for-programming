import { describe, expect, test } from "bun:test"

import { clampPlaybackPosition, formatPlaybackTime } from "./playback-time"

describe("formatPlaybackTime", () => {
  test("shows elapsed time as minutes and padded seconds", () => {
    expect(formatPlaybackTime(0)).toBe("0:00")
    expect(formatPlaybackTime(62_000)).toBe("1:02")
  })

  test("includes hours for long mixes", () => {
    expect(formatPlaybackTime(3_661_000)).toBe("1:01:01")
  })

  test("does not show invalid or negative widget times", () => {
    expect(formatPlaybackTime(-1_000)).toBe("0:00")
    expect(formatPlaybackTime(Number.NaN)).toBe("0:00")
    expect(formatPlaybackTime(Number.POSITIVE_INFINITY)).toBe("0:00")
  })
})

describe("clampPlaybackPosition", () => {
  test("keeps elapsed position within the current song", () => {
    expect(clampPlaybackPosition(30_000, 60_000)).toBe(30_000)
    expect(clampPlaybackPosition(70_000, 60_000)).toBe(60_000)
    expect(clampPlaybackPosition(-1_000, 60_000)).toBe(0)
  })

  test("does not expose a position without a valid duration", () => {
    expect(clampPlaybackPosition(30_000, 0)).toBe(0)
    expect(clampPlaybackPosition(30_000, Number.NaN)).toBe(0)
    expect(clampPlaybackPosition(Number.NaN, 60_000)).toBe(0)
  })
})
