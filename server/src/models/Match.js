const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')

const Match = sequelize.define('Match', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  tournamentId: { type: DataTypes.INTEGER, allowNull: false },
  player1Id: { type: DataTypes.INTEGER, allowNull: true },
  player2Id: { type: DataTypes.INTEGER, allowNull: true },
  score1: { type: DataTypes.INTEGER, allowNull: true },
  score2: { type: DataTypes.INTEGER, allowNull: true },
  playedAt: { type: DataTypes.STRING, allowNull: true },
  status: {
    type: DataTypes.VIRTUAL,
    get() {
      const p1 = this.getDataValue('player1Id')
      const p2 = this.getDataValue('player2Id')
      const s1 = this.getDataValue('score1')
      const s2 = this.getDataValue('score2')

      if (s1 !== null && s1 !== undefined && s2 !== null && s2 !== undefined) return 'FINISHED'
      if (p1 !== null && p1 !== undefined && p2 !== null && p2 !== undefined) return 'SCHEDULED'
      return 'CREATED'
    }
  }
}, {
  tableName: 'matches',
  timestamps: true
})

module.exports = Match
