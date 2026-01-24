const express = require('express')
const router = express.Router()

const { authRequired } = require('../middleware/auth')
const { igdbEnabled, searchGames } = require('../services/igdb')

router.get('/games/search', authRequired, async (req, res) => {
  try {
    if (!igdbEnabled()) {
      return res.status(503).json({ error: 'IGDB is not configured on the server' })
    }

    const q = String(req.query.q || '').trim()
    const limit = req.query.limit

    const games = await searchGames(q, limit)
    res.json(games)
  } catch (err) {
    res.status(500).json({ error: 'IGDB error' })
  }
})

module.exports = router
