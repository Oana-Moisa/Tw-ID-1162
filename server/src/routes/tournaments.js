const express = require('express')
const router = express.Router()

const { Tournament } = require('../models')
const { authRequired, requireRole } = require('../middleware/auth')

router.get('/', async (req, res) => {
  try {
    const tournaments = await Tournament.findAll()
    res.json(tournaments)
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

router.get('/mine', authRequired, requireRole('ORGANIZER'), async (req, res) => {
  try {
    const tournaments = await Tournament.findAll({ where: { organizerId: req.user.id } })
    res.json(tournaments)
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id)
    const tournament = await Tournament.findByPk(id)
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' })
    res.json(tournament)
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

router.post('/', authRequired, requireRole('ORGANIZER'), async (req, res) => {
  try {
    const { name, game, igdbGameId, coverUrl, startDate, status } = req.body
    if (!name || !game || !startDate) return res.status(400).json({ error: 'Missing required fields' })

    const created = await Tournament.create({
      name,
      game,
      igdbGameId: igdbGameId !== undefined ? igdbGameId : null,
      coverUrl: coverUrl !== undefined ? coverUrl : null,
      startDate,
      status: status || 'DRAFT',
      organizerId: req.user.id
    })

    res.status(201).json(created)
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

router.put('/:id', authRequired, requireRole('ORGANIZER'), async (req, res) => {
  try {
    const id = Number(req.params.id)
    const tournament = await Tournament.findByPk(id)
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' })
    if (tournament.organizerId !== req.user.id) return res.status(403).json({ error: 'Forbidden' })

    const { name, game, igdbGameId, coverUrl, startDate, status } = req.body
    await tournament.update({
      name: name !== undefined ? name : tournament.name,
      game: game !== undefined ? game : tournament.game,
      igdbGameId: igdbGameId !== undefined ? igdbGameId : tournament.igdbGameId,
      coverUrl: coverUrl !== undefined ? coverUrl : tournament.coverUrl,
      startDate: startDate !== undefined ? startDate : tournament.startDate,
      status: status !== undefined ? status : tournament.status
    })

    res.json(tournament)
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

router.delete('/:id', authRequired, requireRole('ORGANIZER'), async (req, res) => {
  try {
    const id = Number(req.params.id)
    const tournament = await Tournament.findByPk(id)
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' })
    if (tournament.organizerId !== req.user.id) return res.status(403).json({ error: 'Forbidden' })

    await tournament.destroy()
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

module.exports = router
