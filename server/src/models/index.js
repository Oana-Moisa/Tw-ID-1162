const { sequelize } = require('../config/db')

const User = require('./User')
const Tournament = require('./Tournament')
const Enrollment = require('./Enrollment')
const Match = require('./Match')

User.hasMany(Tournament, { foreignKey: 'organizerId', as: 'organizedTournaments' })
Tournament.belongsTo(User, { foreignKey: 'organizerId', as: 'organizer' })

User.hasMany(Enrollment, { foreignKey: 'playerId', as: 'enrollments' })
Enrollment.belongsTo(User, { foreignKey: 'playerId', as: 'player' })

Tournament.hasMany(Enrollment, { foreignKey: 'tournamentId', as: 'enrollments' })
Enrollment.belongsTo(Tournament, { foreignKey: 'tournamentId', as: 'tournament' })

Tournament.hasMany(Match, { foreignKey: 'tournamentId', as: 'matches' })
Match.belongsTo(Tournament, { foreignKey: 'tournamentId', as: 'tournament' })

Match.belongsTo(User, { foreignKey: 'player1Id', as: 'player1' })
Match.belongsTo(User, { foreignKey: 'player2Id', as: 'player2' })

module.exports = { sequelize, User, Tournament, Enrollment, Match }
