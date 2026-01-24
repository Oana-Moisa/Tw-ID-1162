const JWT_SECRET = process.env.JWT_SECRET
if (!JWT_SECRET) {
  throw new Error('Missing JWT_SECRET. Create server/.env from server/.env.example and set JWT_SECRET.')
}

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '2h'

module.exports = { JWT_SECRET, JWT_EXPIRES_IN }
