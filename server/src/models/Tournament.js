const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')

const Tournament = sequelize.define('Tournament', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },

  game: { type: DataTypes.STRING, allowNull: false },
  igdbGameId: { type: DataTypes.INTEGER, allowNull: true },
  coverUrl: { type: DataTypes.STRING, allowNull: true },

  startDate: { type: DataTypes.STRING, allowNull: false },
  status: { type: DataTypes.ENUM('DRAFT', 'OPEN', 'CLOSED'), allowNull: false, defaultValue: 'DRAFT' },
  organizerId: { type: DataTypes.INTEGER, allowNull: false }
}, {
  tableName: 'tournaments',
  timestamps: true
})

module.exports = Tournament
