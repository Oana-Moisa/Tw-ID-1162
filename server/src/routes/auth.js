const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { Op } = require('sequelize')

const { User } = require('../models')
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/jwt')
const { authRequired } = require('../middleware/auth')

const router = express.Router()

router.post('/register', async (req, res) => {
  try {
    const { username, email, password, role } = req.body

    if (!username || !email || !password || !role) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    if (role !== 'ORGANIZER' && role !== 'PLAYER') {
      return res.status(400).json({ error: 'Invalid role' })
    }

    const existing = await User.findOne({ where: { email } })
    if (existing) return res.status(400).json({ error: 'Email already used' })

    const passwordHash = await bcrypt.hash(password, 10)

    const created = await User.create({ username, email, passwordHash, role })

    res.status(201).json({ id: created.id, username: created.username, email: created.email, role: created.role })
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ error: 'Missing email or password' })

    const user = await User.findOne({ where: { [Op.or]: [{ email }, { username: email }] } })
    if (!user) return res.status(401).json({ error: 'Invalid credentials' })

    const ok = await bcrypt.compare(password, user.passwordHash)
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' })

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
    res.json({ token })
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

router.get('/me', authRequired, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id)
    if (!user) return res.status(404).json({ error: 'User not found' })

    res.json({ id: user.id, username: user.username, email: user.email, role: user.role })
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

module.exports = router
