type MeasuredElement = { getBoundingClientRect: () => { top: number; bottom: number } }
type ScrollContainer = MeasuredElement & { scrollTop: number }

export function scrollPlaylistHeaderIntoView(container: ScrollContainer, header: MeasuredElement): void {
  const viewport = container.getBoundingClientRect()
  const bounds = header.getBoundingClientRect()
  if (bounds.top < viewport.top) container.scrollTop += bounds.top - viewport.top
  else if (bounds.bottom > viewport.bottom) container.scrollTop += bounds.bottom - viewport.bottom
}
