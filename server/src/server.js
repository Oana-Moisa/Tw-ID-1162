require('dotenv').config()

const app = require('./app')
const { sequelize } = require('./config/db')

const PORT = process.env.PORT || 3001

async function start() {
  try {
    await sequelize.authenticate()
    await sequelize.sync()
    console.log('DB connected & synced')

    app.listen(PORT, () => {
      console.log('Server running on port', PORT)
    })
  } catch (err) {
    console.log('Server start error:', err)
  }
}

start()
