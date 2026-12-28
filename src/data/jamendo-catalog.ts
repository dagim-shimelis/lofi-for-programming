export type JamendoTrack = {
  id: string
  number: number
  title: string
  artist: string
  url: string
  artwork: string
  licenseUrl: string
  streamUrl: string
  durationSeconds: number
}

export type JamendoPlaylist = {
  id: string
  title: string
  creator: string
  artwork: string
  tracks: JamendoTrack[]
}

// Fixed, metadata-curated IDs. Each group was selected from Jamendo's
// instrumental classification and checked for a current CC license and HTTPS
// stream; subjective sound/fit still needs a human listening review. No audio
// or stream URLs are stored here. Runtime metadata is revalidated by the API.
export const JAMENDO_PLAYLISTS = [
  {
    id: "lofi-for-programming", title: "Lofi for Programming",
    creator: "Independent artists on Jamendo", artwork: "/assets/meadow-cover.webp",
    trackIds: [
      "2211573", "2238548", "2288532", "2150923", "2243600", "2279232",
      "2325073", "2262302", "2304350", "2312533", "2176800", "2300796",
      "2134592", "1593988", "1995456", "2251807", "2268530", "2183641",
      "2201203", "1723225", "1826187",
    ],
  },
  {
    id: "morning-light", title: "Morning Light",
    creator: "Warm starts and mellow beats", artwork: "/assets/meadow-cover.webp",
    trackIds: [
      "2314238", "2163961", "2283042", "1909568", "2253487", "2255785",
      "2298349", "2316317", "2325074", "1357809", "1381394", "2061435",
      "2152284", "2163954", "2191686", "2191788", "2257021", "2288511",
      "2308205",
    ],
  },
  {
    id: "deep-focus", title: "Deep Focus",
    creator: "Restrained, low-distraction loops", artwork: "/assets/meadow-cover.webp",
    trackIds: [
      "2191684", "2288494", "1846869", "2308707", "2325070", "1798944",
      "1861716", "2253475", "2253478", "2255757", "2255761", "2314357",
      "2314359", "1856692", "1857348", "1864107", "1864218", "1881109",
      "1913990",
    ],
  },
  {
    id: "rainy-window", title: "Rainy Window",
    creator: "Reflective piano and soft textures", artwork: "/assets/meadow-cover.webp",
    trackIds: [
      "2240108", "1777569", "2255768", "2308769", "2310986", "1541507",
      "1779269", "2020538", "2266113", "2253485", "1767912", "2204969",
      "2255754", "1143647", "1258566", "1258567", "1503419", "1642016",
      "1706171",
    ],
  },
  {
    id: "coffee-break", title: "Coffee Break",
    creator: "Jazzy rhythms and easy warmth", artwork: "/assets/meadow-cover.webp",
    trackIds: [
      "1872480", "2157153", "1703366", "1779244", "1779248", "1849052",
      "1861741", "1861775", "1880957", "2253482", "2270525", "1651825",
      "1835005", "1861843", "2355526", "1792185", "1793041", "1796752",
      "1906633", "1924426",
    ],
  },
  {
    id: "golden-hour", title: "Golden Hour",
    creator: "Sunlit guitars and unhurried grooves", artwork: "/assets/meadow-cover.webp",
    trackIds: [
      "1780139", "2357093", "1926102", "2262733", "2149172", "2259370",
      "2266837", "1703816", "1985923", "2057904", "2090938", "2257592",
      "2308669", "1886305", "2195654", "1710961", "1876318", "1923045",
      "1964140", "2136638",
    ],
  },
  {
    id: "pixel-drift", title: "Pixel Drift",
    creator: "Nostalgic synths and light electronics", artwork: "/assets/meadow-cover.webp",
    trackIds: [
      "2357001", "1652970", "1749652", "2239323", "1710344", "2158430",
      "2215909", "2237464", "2244344", "2301571", "2339061", "1789886",
      "1789887", "1085393", "2270030", "2325518", "1862208", "2162249",
    ],
  },
  {
    id: "night-shift", title: "Night Shift",
    creator: "Steady beats for the late hours", artwork: "/assets/meadow-cover.webp",
    trackIds: [
      "2259922", "1862911", "1895715", "2298162", "1840754", "1694257",
      "1694258", "1840755", "1862166", "1769144", "1828853", "1861638",
      "1891023", "1894378", "1910056", "2060607", "2261576", "1290234",
      "1767644", "1834938",
    ],
  },
  {
    id: "slow-orbit", title: "Slow Orbit",
    creator: "Spacious, ambient-leaning music", artwork: "/assets/meadow-cover.webp",
    trackIds: [
      "2275366", "2327590", "939986", "1095109", "2314360", "873884",
      "1090947", "113478", "1540801", "1540806", "1544243", "1874547",
      "1947142", "225133", "2327556",
    ],
  },
] as const

export const JAMENDO_TRACK_IDS = JAMENDO_PLAYLISTS.flatMap((playlist) => playlist.trackIds)

// Temporary compatibility for the existing single-playlist App until its
// accordion migrates to the grouped response.
export const JAMENDO_PLAYLIST = JAMENDO_PLAYLISTS[0]
