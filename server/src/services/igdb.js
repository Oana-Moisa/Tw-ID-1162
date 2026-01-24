const IGDB_BASE = 'https://api.igdb.com/v4'
const TWITCH_TOKEN_URL = 'https://id.twitch.tv/oauth2/token'

let cachedToken = null
let cachedTokenExpiryMs = 0

function readEnv(name) {
  const v = process.env[name]
  if (!v) return null
  const s = String(v).trim()
  return s.length ? s : null
}

function igdbEnabled() {
  return Boolean(readEnv('TWITCH_CLIENT_ID') && readEnv('TWITCH_CLIENT_SECRET'))
}

async function getAppAccessToken() {
  const clientId = readEnv('TWITCH_CLIENT_ID')
  const clientSecret = readEnv('TWITCH_CLIENT_SECRET')

  if (!clientId || !clientSecret) {
    throw new Error('IGDB not configured: missing TWITCH_CLIENT_ID/TWITCH_CLIENT_SECRET')
  }

  const now = Date.now()
  if (cachedToken && cachedTokenExpiryMs - now > 60_000) return cachedToken

  const url = new URL(TWITCH_TOKEN_URL)
  url.searchParams.set('client_id', clientId)
  url.searchParams.set('client_secret', clientSecret)
  url.searchParams.set('grant_type', 'client_credentials')

  const resp = await fetch(url.toString(), { method: 'POST' })
  if (!resp.ok) {
    const text = await resp.text().catch(() => '')
    throw new Error('Failed to get Twitch token: ' + resp.status + ' ' + text)
  }

  const data = await resp.json()
  cachedToken = data.access_token
  const expiresIn = Number(data.expires_in || 0)
  cachedTokenExpiryMs = Date.now() + expiresIn * 1000

  return cachedToken
}

function buildCoverUrl(imageId, size = 't_cover_big') {
  if (!imageId) return null
  return `https://images.igdb.com/igdb/image/upload/${size}/${imageId}.jpg`
}

async function igdbPost(path, body) {
  const token = await getAppAccessToken()
  const clientId = readEnv('TWITCH_CLIENT_ID')

  const resp = await fetch(`${IGDB_BASE}${path}`, {
    method: 'POST',
    headers: {
      'Client-ID': clientId,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'text/plain'
    },
    body
  })

  if (!resp.ok) {
    const text = await resp.text().catch(() => '')
    throw new Error('IGDB request failed: ' + resp.status + ' ' + text)
  }

  return resp.json()
}

async function searchGames(q, limit = 10) {
  const query = String(q || '').trim()
  if (!query) return []

  const safe = query.replace(/"/g, '\\"')

  const body = [
    'fields id, name, summary, first_release_date, cover.image_id, genres.name, platforms.name;',
    `search "${safe}";`,
    'where version_parent = null;',
    `limit ${Math.max(1, Math.min(50, Number(limit) || 10))};`
  ].join(' ')

  const games = await igdbPost('/games', body)

  return (games || []).map(g => ({
    igdbId: g.id,
    name: g.name || '',
    summary: g.summary || '',
    firstReleaseDate: g.first_release_date ? new Date(g.first_release_date * 1000).toISOString().slice(0, 10) : null,
    coverUrl: g.cover && g.cover.image_id ? buildCoverUrl(g.cover.image_id, 't_cover_big') : null,
    genres: Array.isArray(g.genres) ? g.genres.map(x => x.name).filter(Boolean) : [],
    platforms: Array.isArray(g.platforms) ? g.platforms.map(x => x.name).filter(Boolean) : []
  }))
}

module.exports = {
  igdbEnabled,
  searchGames
}
