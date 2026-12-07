const API_KEY = import.meta.env.QCLI_AUDIUS_API_KEY || ''
const API_BASE = 'https://api.audius.co/v1'

async function audiusFetch(endpoint, params = {}) {
  if (!API_KEY) {
    throw new Error(
      'Audius API key is missing. Add QCLI_AUDIUS_API_KEY to the project .env file.'
    )
  }

  const url = new URL(`${API_BASE}${endpoint}`)
  url.searchParams.set('api_key', API_KEY)

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value))
    }
  })

  const response = await fetch(url.toString())

  if (!response.ok) {
    throw new Error(`Audius API error: ${response.status}`)
  }

  const payload = await response.json()
  return payload
}

export async function getTrendingTracks(limit = 12) {
  const result = await audiusFetch('/tracks/trending', { limit })
  return Array.isArray(result.data) ? result.data : []
}

export async function searchTracks(query, limit = 15) {
  const cleanQuery = String(query || '').trim()
  if (!cleanQuery) return []

  const result = await audiusFetch('/tracks/search', {
    query: cleanQuery,
    limit,
    sort_method: 'relevant'
  })

  return Array.isArray(result.data) ? result.data : []
}

export function getStreamUrl(trackId) {
  if (!trackId || !API_KEY) return ''

  const url = new URL(
    `${API_BASE}/tracks/${encodeURIComponent(trackId)}/stream`
  )
  url.searchParams.set('api_key', API_KEY)
  return url.toString()
}

export function getArtwork(track) {
  const artwork = track?.artwork

  if (!artwork) return ''
  if (typeof artwork === 'string') return artwork

  return (
    artwork?.['_1000x1000'] ||
    artwork?.['_480x480'] ||
    artwork?.['_150x150'] ||
    artwork?.['1000x1000'] ||
    artwork?.['480x480'] ||
    artwork?.['150x150'] ||
    ''
  )
}

export function getArtist(track) {
  return track?.user?.name || track?.artist || 'Unknown Artist'
}

export function formatDuration(seconds = 0) {
  const safeSeconds = Number.isFinite(Number(seconds))
    ? Math.max(0, Number(seconds))
    : 0

  const minutes = Math.floor(safeSeconds / 60)
  const remaining = Math.floor(safeSeconds % 60)

  return `${minutes}:${String(remaining).padStart(2, '0')}`
}
