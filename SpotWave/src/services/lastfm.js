const API_KEY = import.meta.env.QCLI_LASTFM_API_KEY || ''
const API_URL = 'https://ws.audioscrobbler.com/2.0/'

async function lastfmFetch(method, params = {}) {
  if (!API_KEY) {
    throw new Error(
      'Last.fm API key is missing. Add QCLI_LASTFM_API_KEY to the project .env file.'
    )
  }

  const query = new URLSearchParams({
    method,
    api_key: API_KEY,
    format: 'json',
    ...Object.fromEntries(
      Object.entries(params).map(([key, value]) => [key, String(value)])
    )
  })

  const response = await fetch(`${API_URL}?${query.toString()}`)

  if (!response.ok) {
    throw new Error(`Last.fm API error: ${response.status}`)
  }

  const data = await response.json()

  if (data.error) {
    throw new Error(data.message || 'Last.fm API error')
  }

  return data
}

export async function getGlobalTopTracks(limit = 12) {
  const data = await lastfmFetch('chart.getTopTracks', { limit })
  return data.tracks?.track || []
}

export async function getGlobalTopArtists(limit = 12) {
  const data = await lastfmFetch('chart.getTopArtists', { limit })
  return data.artists?.artist || []
}

export async function getArtistTopTracks(artist, limit = 12) {
  const cleanArtist = String(artist || '').trim()
  if (!cleanArtist) return []

  const data = await lastfmFetch('artist.getTopTracks', {
    artist: cleanArtist,
    limit
  })

  return data.toptracks?.track || []
}

export async function getTrackInfo(artist, track) {
  const cleanArtist = String(artist || '').trim()
  const cleanTrack = String(track || '').trim()
  if (!cleanArtist || !cleanTrack) return null

  const data = await lastfmFetch('track.getInfo', {
    artist: cleanArtist,
    track: cleanTrack
  })

  return data.track || null
}

export function getLastfmImage(images = []) {
  if (!Array.isArray(images)) return ''

  return (
    images.find(image => image.size === 'extralarge')?.['#text'] ||
    images.find(image => image.size === 'large')?.['#text'] ||
    images.find(image => image.size === 'medium')?.['#text'] ||
    ''
  )
}
