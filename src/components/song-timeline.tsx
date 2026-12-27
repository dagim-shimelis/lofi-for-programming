import { useRef, useState } from "react"

import { GlassSlider } from "@/components/glassyui/glass-slider"
import { clampPlaybackPosition, formatPlaybackTime } from "@/lib/playback-time"

type SongTimelineProps = {
  position: number
  duration: number
  onSeek: (milliseconds: number) => void
}

export function SongTimeline({ position, duration, onSeek }: SongTimelineProps) {
  const playableDuration = Number.isFinite(duration) && duration > 0 ? duration : 0
  const pointerSeeking = useRef(false)
  const [preview, setPreview] = useState<{ duration: number; value: number } | null>(null)
  const currentPosition = clampPlaybackPosition(
    preview?.duration === playableDuration ? preview.value : position,
    playableDuration,
  )

  return (
    <div className="timeline-content">
      <time className="timeline-time">{formatPlaybackTime(currentPosition)}</time>
      <GlassSlider
        className="song-seek"
        aria-label="Seek within song"
        min={0}
        max={playableDuration || 1}
        step={1000}
        value={[currentPosition]}
        disabled={!playableDuration}
        onPointerDown={() => { pointerSeeking.current = true }}
        onPointerUp={() => { pointerSeeking.current = false }}
        onPointerCancel={() => {
          pointerSeeking.current = false
          setPreview(null)
        }}
        onValueChange={([value]) => {
          const target = clampPlaybackPosition(value ?? 0, playableDuration)
          if (pointerSeeking.current) setPreview({ duration: playableDuration, value: target })
          else onSeek(target)
        }}
        onValueCommit={([value]) => {
          onSeek(clampPlaybackPosition(value ?? 0, playableDuration))
          setPreview(null)
        }}
      />
      <time className="timeline-time timeline-total">{formatPlaybackTime(playableDuration)}</time>
    </div>
  )
}
