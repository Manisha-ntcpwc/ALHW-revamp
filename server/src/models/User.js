const { DataTypes } = require('sequelize')
const bcrypt = require('bcryptjs')
const sequelize = require('../config/database')
const { ALL_ROLES, ROLES } = require('../constants/roles')

const BCRYPT_ROUNDS = 12

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    loginId: {
      type: DataTypes.STRING(20),
      unique: true,
      field: 'login_id',
    },
    password: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    userName: {
      type: DataTypes.STRING(120),
      allowNull: false,
      field: 'user_name',
    },
    designation: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    // A plain string checked by the model (not a database ENUM), so adding a
    // role later needs no schema change
    role: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: ROLES.NODAL_OFFICER,
      validate: { isIn: { args: [ALL_ROLES], msg: `Role must be one of: ${ALL_ROLES.join(', ')}` } },
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    failedLoginCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'failed_login_count',
    },
    lockedUntil: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'locked_until',
    },
    lastLoginAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'last_login_at',
    },
    passwordChangedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'password_changed_at',
    },
  },
  {
    tableName: 'tbl_user',
    underscored: true,
    timestamps: true,
    defaultScope: {
      attributes: { exclude: ['password', 'failedLoginCount', 'lockedUntil'] },
    },
    scopes: {
      withSecrets: { attributes: {} },
    },
    hooks: {
      beforeSave: async (user) => {
        if (user.changed('password')) {
          user.password = await bcrypt.hash(user.password, BCRYPT_ROUNDS)
          if (!user.isNewRecord) user.passwordChangedAt = new Date()
        }
      },
    },
  }
)

User.prototype.checkPassword = function checkPassword(plain) {
  return bcrypt.compare(plain, this.password)
}

User.prototype.isLocked = function isLocked(now = new Date()) {
  return !!this.lockedUntil && this.lockedUntil > now
}

// The fields any API response may carry about a user
User.prototype.toPublic = function toPublic() {
  const { id, loginId, title, userName, designation, role, email, phone, active, lastLoginAt, createdAt, updatedAt } =
    this.get({ plain: true })
  return { id, loginId, title, userName, designation, role, email, phone, active, lastLoginAt, createdAt, updatedAt }
}

module.exports = User
