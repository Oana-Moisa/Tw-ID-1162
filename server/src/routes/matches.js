const express = require('express')
const router = express.Router()

const { Match, Tournament, User } = require('../models')
const { authRequired, requireRole } = require('../middleware/auth')

router.get('/tournaments/:id/matches', async (req, res) => {
  try {
    const tournamentId = Number(req.params.id)
    const tournament = await Tournament.findByPk(tournamentId)
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' })

    const matches = await Match.findAll({
      where: { tournamentId },
      include: [
        { model: User, as: 'player1', attributes: ['id', 'username'] },
        { model: User, as: 'player2', attributes: ['id', 'username'] }
      ]
    })
    res.json(matches)
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

router.post('/tournaments/:id/matches', authRequired, requireRole('ORGANIZER'), async (req, res) => {
  try {
    const tournamentId = Number(req.params.id)
    const tournament = await Tournament.findByPk(tournamentId)
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' })
    if (tournament.organizerId !== req.user.id) return res.status(403).json({ error: 'Forbidden' })

    const { player1Id, player2Id, score1, score2, playedAt } = req.body
    const created = await Match.create({
      tournamentId,
      player1Id: player1Id !== undefined ? player1Id : null,
      player2Id: player2Id !== undefined ? player2Id : null,
      score1: score1 !== undefined ? score1 : null,
      score2: score2 !== undefined ? score2 : null,
      playedAt: playedAt !== undefined ? playedAt : null
    })

    res.status(201).json(created)
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

router.put('/matches/:id', authRequired, requireRole('ORGANIZER'), async (req, res) => {
  try {
    const id = Number(req.params.id)
    const match = await Match.findByPk(id)
    if (!match) return res.status(404).json({ error: 'Match not found' })

    const tournament = await Tournament.findByPk(match.tournamentId)
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' })
    if (tournament.organizerId !== req.user.id) return res.status(403).json({ error: 'Forbidden' })

    const { player1Id, player2Id, score1, score2, playedAt } = req.body

    const hasScore1 = score1 !== undefined
    const hasScore2 = score2 !== undefined

    if (hasScore1 || hasScore2) {
      const next1 = hasScore1 ? score1 : match.score1
      const next2 = hasScore2 ? score2 : match.score2

      const oneNull = (next1 === null || next1 === undefined) !== (next2 === null || next2 === undefined)
      if (oneNull) return res.status(400).json({ error: 'Both scores must be provided' })

      if (next1 !== null && next1 !== undefined) {
        if (!Number.isInteger(next1) || next1 < 0) return res.status(400).json({ error: 'Invalid score1' })
      }
      if (next2 !== null && next2 !== undefined) {
        if (!Number.isInteger(next2) || next2 < 0) return res.status(400).json({ error: 'Invalid score2' })
      }
    }

    await match.update({
      player1Id: player1Id !== undefined ? player1Id : match.player1Id,
      player2Id: player2Id !== undefined ? player2Id : match.player2Id,
      score1: score1 !== undefined ? score1 : match.score1,
      score2: score2 !== undefined ? score2 : match.score2,
      playedAt: playedAt !== undefined ? playedAt : match.playedAt
    })

    res.json(match)
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

router.delete('/matches/:id', authRequired, requireRole('ORGANIZER'), async (req, res) => {
  try {
    const id = Number(req.params.id)
    const match = await Match.findByPk(id)
    if (!match) return res.status(404).json({ error: 'Match not found' })

    const tournament = await Tournament.findByPk(match.tournamentId)
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' })
    if (tournament.organizerId !== req.user.id) return res.status(403).json({ error: 'Forbidden' })

    await match.destroy()
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

module.exports = router
