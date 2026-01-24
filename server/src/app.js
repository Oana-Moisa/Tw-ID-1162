const express = require('express')
const cors = require('cors')

const authRoutes = require('./routes/auth')
const tournamentsRoutes = require('./routes/tournaments')
const matchesRoutes = require('./routes/matches')
const enrollmentsRoutes = require('./routes/enrollments')
const standingsRoutes = require('./routes/standings')
const igdbRoutes = require('./routes/igdb')

 

const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ ok: true })
})

app.use('/api/auth', authRoutes)
app.use('/api/tournaments', tournamentsRoutes)
app.use('/api', matchesRoutes)
app.use('/api', enrollmentsRoutes)
app.use('/api', standingsRoutes)
app.use('/api/igdb', igdbRoutes)

module.exports = app
