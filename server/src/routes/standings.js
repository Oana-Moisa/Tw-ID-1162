const express = require('express')
const router = express.Router()

const { Tournament, Match, Enrollment, User } = require('../models')

router.get('/tournaments/:id/standings', async (req, res) => {
  try {
    const tournamentId = Number(req.params.id)

    const tournament = await Tournament.findByPk(tournamentId)
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' })

    const enrollments = await Enrollment.findAll({
      where: { tournamentId },
      include: [{ model: User, as: 'player', attributes: ['id', 'username'] }]
    })

    const table = {}
    for (const e of enrollments) {
      if (!e.player) continue
      table[e.player.id] = {
        playerId: e.player.id,
        username: e.player.username,
        points: 0,
        played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        scored: 0,
        conceded: 0,
        diff: 0,
        unplayed: 0
      }
    }

    const matches = await Match.findAll({ where: { tournamentId } })

    for (const m of matches) {
      if (m.player1Id == null || m.player2Id == null) continue

      const p1 = table[m.player1Id]
      const p2 = table[m.player2Id]
      if (!p1 || !p2) continue

      
      if (m.score1 == null || m.score2 == null) {
        p1.unplayed += 1
        p2.unplayed += 1
        continue
      }

      const s1 = Number(m.score1)
      const s2 = Number(m.score2)

      p1.played += 1
      p2.played += 1

      p1.scored += s1
      p1.conceded += s2
      p2.scored += s2
      p2.conceded += s1

      if (s1 > s2) {
        p1.wins += 1
        p2.losses += 1
        p1.points += 3
      } else if (s1 < s2) {
        p2.wins += 1
        p1.losses += 1
        p2.points += 3
      } else {
        p1.draws += 1
        p2.draws += 1
        p1.points += 1
        p2.points += 1
      }
    }

    const rows = Object.values(table).map(r => ({ ...r, diff: r.scored - r.conceded }))

    rows.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points
      if (b.diff !== a.diff) return b.diff - a.diff
      if (b.scored !== a.scored) return b.scored - a.scored
      return a.username.localeCompare(b.username)
    })

    res.json(rows)
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

module.exports = router
