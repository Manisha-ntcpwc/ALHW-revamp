const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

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
    role: {
      type: DataTypes.ENUM('Nodal Officer', 'Site Officer'),
      allowNull: false,
      defaultValue: 'Site Officer',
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
  },
  {
    tableName: 'users',
    underscored: true,
    timestamps: true,
  }
)

module.exports = User
