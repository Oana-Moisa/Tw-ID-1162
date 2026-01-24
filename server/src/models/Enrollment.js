const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')

const Enrollment = sequelize.define('Enrollment', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  tournamentId: { type: DataTypes.INTEGER, allowNull: false },
  playerId: { type: DataTypes.INTEGER, allowNull: false }
}, {
  tableName: 'enrollments',
  timestamps: true
})

module.exports = Enrollment
