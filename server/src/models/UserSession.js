const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

// One signed-in browser tab. The tab holds the session id; its refresh token
// lives in an httpOnly cookie and only its SHA-256 hash is stored here.
const UserSession = sequelize.define(
  'UserSession',
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'user_id',
    },
    refreshTokenHash: {
      type: DataTypes.STRING(64),
      allowNull: false,
      field: 'refresh_token_hash',
    },
    // The token it replaced, accepted for a short grace after rotation
    previousTokenHash: {
      type: DataTypes.STRING(64),
      allowNull: true,
      field: 'previous_token_hash',
    },
    rotatedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'rotated_at',
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'expires_at',
    },
    revokedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'revoked_at',
    },
    revokedReason: {
      type: DataTypes.STRING(40),
      allowNull: true,
      field: 'revoked_reason',
    },
    ipAddress: {
      type: DataTypes.STRING(64),
      allowNull: true,
      field: 'ip_address',
    },
    userAgent: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'user_agent',
    },
  },
  {
    tableName: 'tbl_user_session',
    underscored: true,
    timestamps: true,
    indexes: [{ name: 'tbl_user_session_user_id', fields: ['user_id'] }],
  }
)

UserSession.prototype.isUsable = function isUsable(now = new Date()) {
  return !this.revokedAt && this.expiresAt > now
}

module.exports = UserSession
