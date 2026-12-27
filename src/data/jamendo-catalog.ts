export type JamendoTrack = {
  id: string
  number: number
  title: string
  artist: string
  url: string
  artwork: string
  licenseUrl: string
  streamUrl: string
}

// Curated, mostly instrumental tracks. Metadata and stream URLs are resolved
// at runtime so removed tracks and changed licenses do not linger in the app.
export const JAMENDO_TRACK_IDS = [
  "2211573", // Lofi-fe — earlgrey
  "2238548", // Buurd — Subway Dreams
  "2288532", // Cephas — Peaceflow
  "2150923", // Crystal Wave — Chill
  "2243600", // BJBeats — Peaceful Retreat
  "2279232", // Janevo — Star Glow (Lofi Calm)
  "2325073", // Deeper Nova — Floating Mind
  "2262302", // Oswaldo Dubon — Rosas
  "2304350", // greenflac — Positive Slow Lofi Smooth Sound
  "2312533", // BlackSmith Sundays — Sunk in the Waves
  "2176800", // NxSG — Everything We Need Is A Touch
  "2300796", // Waveloom — Instagram
] as const

export const JAMENDO_PLAYLIST = {
  id: "lofi-for-programming",
  title: "Lofi for Programming",
  creator: "Independent artists on Jamendo",
  artwork: "/assets/meadow-cover.webp",
}
