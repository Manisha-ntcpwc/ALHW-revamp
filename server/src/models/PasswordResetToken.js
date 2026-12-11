const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

// A one-time password reset link. Only the SHA-256 hash of the token is
// stored, so a database leak does not hand out working links.
const PasswordResetToken = sequelize.define(
  'PasswordResetToken',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'user_id',
    },
    tokenHash: {
      type: DataTypes.STRING(64),
      allowNull: false,
      unique: true,
      field: 'token_hash',
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'expires_at',
    },
    usedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'used_at',
    },
  },
  {
    tableName: 'password_reset_tokens',
    underscored: true,
    timestamps: true,
    indexes: [{ fields: ['user_id'] }],
  }
)

module.exports = PasswordResetToken
