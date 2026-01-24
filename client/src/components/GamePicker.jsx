import React, { useState } from 'react'
import { apiGet } from '../api/api'

function GamePicker({ value, onChange }) {
  const [q, setQ] = useState(value?.game || '')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSearch(e) {
    e?.preventDefault?.()

    const term = q.trim()
    if (!term) {
      setError('Please type a game name')
      return
    }

    setError('')
    setLoading(true)
    setResults([])

    try {
      const data = await apiGet(
        `/igdb/games/search?q=${encodeURIComponent(term)}&limit=10`
      )

      if (Array.isArray(data)) {
        setResults(data)
        if (data.length === 0) setError('No games found')
      } else {
        setResults([])
        setError('Unexpected response from IGDB')
      }
    } catch (err) {
      const msg = String(err?.message || err)

      if (msg.toLowerCase().includes('invalid token') || msg.includes('401')) {
        setError('Authentication error. Please logout and login again.')
      } else if (msg.toLowerCase().includes('failed to fetch')) {
        setError('Cannot reach server.')
      } else {
        setError(msg)
      }
    } finally {
      setLoading(false)
    }
  }

  function selectGame(g) {
    onChange?.({
      igdbGameId: g.igdbId,
      game: g.name,
      coverUrl: g.coverUrl || null
    })
    setResults([])
  }

  return (
    <div>
      <label>Game (IGDB)</label><br />

      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder='Search game name…'
          style={{ flex: 1 }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSearch(e)
          }}
        />
        <button
          type='button'
          onClick={handleSearch}
          disabled={loading || !q.trim()}
        >
          Search
        </button>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loading && <p>Searching…</p>}

      {value?.game && (
        <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {value.coverUrl && <img src={value.coverUrl} alt='' style={{ width: 60, borderRadius: 6 }} />}
          <div>
            <b>Selected:</b> {value.game}
            {value.igdbGameId && <div style={{ fontSize: 12, opacity: 0.7 }}>IGDB ID: {value.igdbGameId}</div>}
          </div>
          <button type='button' onClick={() => onChange?.({ igdbGameId: null, game: '', coverUrl: null })}>
            Clear
          </button>
        </div>
      )}

      {results.length > 0 && (
        <div style={{ marginTop: '0.75rem', border: '1px solid #ddd', borderRadius: 8, padding: '0.5rem' }}>
          {results.map(g => (
            <div key={g.igdbId} style={{ display: 'flex', gap: '0.75rem', padding: '0.5rem', borderBottom: '1px solid #eee' }}>
              {g.coverUrl && <img src={g.coverUrl} alt='' style={{ width: 60, borderRadius: 6 }} />}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <b>{g.name}</b>
                  {g.firstReleaseDate && <span style={{ fontSize: 12, opacity: 0.7 }}>{g.firstReleaseDate}</span>}
                </div>
                {g.genres?.length > 0 && <div style={{ fontSize: 12, opacity: 0.7 }}>Genres: {g.genres.join(', ')}</div>}
                {g.platforms?.length > 0 && <div style={{ fontSize: 12, opacity: 0.7 }}>Platforms: {g.platforms.join(', ')}</div>}
                {g.summary && (
                  <div style={{ fontSize: 12, opacity: 0.85, marginTop: 4 }}>
                    {g.summary.slice(0, 140)}{g.summary.length > 140 ? '…' : ''}
                  </div>
                )}
              </div>
              <button type='button' onClick={() => selectGame(g)}>Select</button>
            </div>
          ))}
        </div>
      )}

      <p style={{ fontSize: 12, opacity: 0.7, marginTop: '0.5rem' }}>
        If IGDB is not configured on the server, you can still type a game name manually below.
      </p>
    </div>
  )
}

export default GamePicker
