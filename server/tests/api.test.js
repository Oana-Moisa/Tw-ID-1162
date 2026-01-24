process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret'

const request = require('supertest')
const app = require('../src/app')
const { sequelize } = require('../src/config/db')

describe('API integration tests', () => {
  beforeAll(async () => {
    await sequelize.sync({ force: true })
  })

  afterAll(async () => {
    await sequelize.close()
  })

  test('Health works', async () => {
    const res = await request(app).get('/api/health')
    expect(res.statusCode).toBe(200)
    expect(res.body.ok).toBe(true)
  })

  test('Register/Login/Me works for organizer and player', async () => {
    let res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'org', email: 'org@test.com', password: '1234', role: 'ORGANIZER' })
    expect(res.statusCode).toBe(201)

    res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'p1', email: 'p1@test.com', password: '1234', role: 'PLAYER' })
    expect(res.statusCode).toBe(201)

    res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'org@test.com', password: '1234' })
    expect(res.statusCode).toBe(200)
    const orgToken = res.body.token
    expect(orgToken).toBeTruthy()

    res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer ' + orgToken)
    expect(res.statusCode).toBe(200)
    expect(res.body.role).toBe('ORGANIZER')

    res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'p1@test.com', password: '1234' })
    expect(res.statusCode).toBe(200)
    const playerToken = res.body.token
    expect(playerToken).toBeTruthy()

    res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer ' + playerToken)
    expect(res.statusCode).toBe(200)
    expect(res.body.role).toBe('PLAYER')
  })

  test('Organizer can create tournament, player cannot', async () => {
    let res = await request(app).post('/api/auth/login').send({ email: 'org@test.com', password: '1234' })
    const orgToken = res.body.token

    res = await request(app)
      .post('/api/tournaments')
      .set('Authorization', 'Bearer ' + orgToken)
      .send({ name: 'Cupa', game: 'CS2', startDate: '2026-02-01', status: 'OPEN' })
    expect(res.statusCode).toBe(201)

    res = await request(app).post('/api/auth/login').send({ email: 'p1@test.com', password: '1234' })
    const playerToken = res.body.token

    res = await request(app)
      .post('/api/tournaments')
      .set('Authorization', 'Bearer ' + playerToken)
      .send({ name: 'Bad', game: 'X', startDate: '2026-02-01', status: 'OPEN' })
    expect(res.statusCode).toBe(403)
  })

  test('Enrollments: player can enroll, cannot double enroll, can unenroll; CLOSED blocks enroll', async () => {
    let res = await request(app).post('/api/auth/login').send({ email: 'org@test.com', password: '1234' })
    const orgToken = res.body.token
    res = await request(app).post('/api/auth/login').send({ email: 'p1@test.com', password: '1234' })
    const playerToken = res.body.token

    res = await request(app)
      .post('/api/tournaments')
      .set('Authorization', 'Bearer ' + orgToken)
      .send({ name: 'OpenT', game: 'Dota', startDate: '2026-03-01', status: 'OPEN' })
    const openTournamentId = res.body.id

    res = await request(app)
      .post(`/api/tournaments/${openTournamentId}/enrollments`)
      .set('Authorization', 'Bearer ' + playerToken)
      .send({})
    expect(res.statusCode).toBe(201)

    res = await request(app)
      .post(`/api/tournaments/${openTournamentId}/enrollments`)
      .set('Authorization', 'Bearer ' + playerToken)
      .send({})
    expect(res.statusCode).toBe(400)

    res = await request(app)
      .delete(`/api/tournaments/${openTournamentId}/enrollments`)
      .set('Authorization', 'Bearer ' + playerToken)
    expect(res.statusCode).toBe(200)

    res = await request(app)
      .post('/api/tournaments')
      .set('Authorization', 'Bearer ' + orgToken)
      .send({ name: 'ClosedT', game: 'LOL', startDate: '2026-04-01', status: 'CLOSED' })
    const closedTournamentId = res.body.id

    res = await request(app)
      .post(`/api/tournaments/${closedTournamentId}/enrollments`)
      .set('Authorization', 'Bearer ' + playerToken)
      .send({})
    expect(res.statusCode).toBe(400)
  })

  test('Matches + standings (3-1-0) + NJ works', async () => {
    let res = await request(app).post('/api/auth/login').send({ email: 'org@test.com', password: '1234' })
    const orgToken = res.body.token

    res = await request(app)
      .post('/api/tournaments')
      .set('Authorization', 'Bearer ' + orgToken)
      .send({ name: 'StandingsT', game: 'Rocket', startDate: '2026-06-01', status: 'OPEN' })
    const tId = res.body.id

    await request(app).post('/api/auth/register').send({ username: 'p3', email: 'p3@test.com', password: '1234', role: 'PLAYER' })
    await request(app).post('/api/auth/register').send({ username: 'p4', email: 'p4@test.com', password: '1234', role: 'PLAYER' })

    res = await request(app).post('/api/auth/login').send({ email: 'p3@test.com', password: '1234' })
    const p3Token = res.body.token
    const p3Me = await request(app).get('/api/auth/me').set('Authorization', 'Bearer ' + p3Token)

    res = await request(app).post('/api/auth/login').send({ email: 'p4@test.com', password: '1234' })
    const p4Token = res.body.token
    const p4Me = await request(app).get('/api/auth/me').set('Authorization', 'Bearer ' + p4Token)

    const p3Id = p3Me.body.id
    const p4Id = p4Me.body.id

    await request(app).post(`/api/tournaments/${tId}/enrollments`).set('Authorization', 'Bearer ' + p3Token).send({})
    await request(app).post(`/api/tournaments/${tId}/enrollments`).set('Authorization', 'Bearer ' + p4Token).send({})

    res = await request(app)
      .post(`/api/tournaments/${tId}/matches`)
      .set('Authorization', 'Bearer ' + orgToken)
      .send({ player1Id: p3Id, player2Id: p4Id })
    expect(res.statusCode).toBe(201)
    const matchId = res.body.id

    res = await request(app).get(`/api/tournaments/${tId}/standings`)
    expect(res.statusCode).toBe(200)
    const rowP3a = res.body.find(r => r.playerId === p3Id)
    const rowP4a = res.body.find(r => r.playerId === p4Id)
    expect(rowP3a.unplayed).toBe(1)
    expect(rowP4a.unplayed).toBe(1)
    expect(rowP3a.points).toBe(0)

    res = await request(app)
      .put(`/api/matches/${matchId}`)
      .set('Authorization', 'Bearer ' + orgToken)
      .send({ score1: 2, score2: 1 })
    expect(res.statusCode).toBe(200)

    res = await request(app).get(`/api/tournaments/${tId}/standings`)
    const rowP3b = res.body.find(r => r.playerId === p3Id)
    const rowP4b = res.body.find(r => r.playerId === p4Id)
    expect(rowP3b.points).toBe(3)
    expect(rowP4b.points).toBe(0)
    expect(rowP3b.unplayed).toBe(0)
    expect(rowP3b.played).toBe(1)
  })
})
