const express = require('express')
const router = express.Router()

const { Enrollment, Tournament, User } = require('../models')
const { authRequired, requireRole } = require('../middleware/auth')

router.get('/tournaments/:id/enrollments', authRequired, requireRole('ORGANIZER'), async (req, res) => {
  try {
    const tournamentId = Number(req.params.id)

    const tournament = await Tournament.findByPk(tournamentId)
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' })
    if (tournament.organizerId !== req.user.id) return res.status(403).json({ error: 'Forbidden' })

    const enrollments = await Enrollment.findAll({
      where: { tournamentId },
      include: [{ model: User, as: 'player', attributes: ['id', 'username', 'email', 'role'] }]
    })

    res.json(enrollments)
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

router.get('/tournaments/:id/enrollments/me', authRequired, requireRole('PLAYER'), async (req, res) => {
  try {
    const tournamentId = Number(req.params.id)
    const playerId = req.user.id

    const tournament = await Tournament.findByPk(tournamentId)
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' })

    const enrollment = await Enrollment.findOne({ where: { tournamentId, playerId } })
    res.json({ enrolled: Boolean(enrollment), enrollmentId: enrollment ? enrollment.id : null })
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

router.post('/tournaments/:id/enrollments', authRequired, requireRole('PLAYER'), async (req, res) => {
  try {
    const tournamentId = Number(req.params.id)
    const playerId = req.user.id

    const tournament = await Tournament.findByPk(tournamentId)
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' })

    const status = String(tournament.status || '').trim().toUpperCase()
    if (status !== 'OPEN') {
      return res.status(400).json({ error: 'Tournament is not open for enrollments' })
    }

    const existing = await Enrollment.findOne({ where: { tournamentId, playerId } })
    if (existing) return res.status(400).json({ error: 'Already enrolled' })

    const created = await Enrollment.create({ tournamentId, playerId })
    res.status(201).json(created)
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

router.delete('/tournaments/:id/enrollments', authRequired, requireRole('PLAYER'), async (req, res) => {
  try {
    const tournamentId = Number(req.params.id)
    const playerId = req.user.id

    const enrollment = await Enrollment.findOne({ where: { tournamentId, playerId } })
    if (!enrollment) return res.status(404).json({ error: 'Enrollment not found' })

    await enrollment.destroy()
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

router.delete('/tournaments/:id/enrollments/:enrollmentId', authRequired, requireRole('ORGANIZER'), async (req, res) => {
  try {
    const tournamentId = Number(req.params.id)
    const enrollmentId = Number(req.params.enrollmentId)

    const tournament = await Tournament.findByPk(tournamentId)
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' })
    if (tournament.organizerId !== req.user.id) return res.status(403).json({ error: 'Forbidden' })

    const enrollment = await Enrollment.findByPk(enrollmentId)
    if (!enrollment || enrollment.tournamentId !== tournamentId) {
      return res.status(404).json({ error: 'Enrollment not found' })
    }

    await enrollment.destroy()
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

module.exports = router
