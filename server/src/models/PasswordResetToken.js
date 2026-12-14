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
    tableName: 'tbl_password_reset_token',
    underscored: true,
    timestamps: true,
    indexes: [{ name: 'tbl_password_reset_token_user_id', fields: ['user_id'] }],
  }
)

module.exports = PasswordResetToken
