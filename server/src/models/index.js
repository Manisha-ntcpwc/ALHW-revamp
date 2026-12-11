const sequelize = require('../config/database')
const User = require('./User')
const UserSession = require('./UserSession')
const PasswordResetToken = require('./PasswordResetToken')
const Project = require('./Project')
const DropRequest = require('./DropRequest')

// Associations without database-level cascades: SQL Server refuses multiple
// cascade paths, and rows here are never hard-deleted anyway.
const noCascade = { onDelete: 'NO ACTION', onUpdate: 'NO ACTION' }

User.hasMany(UserSession, { foreignKey: 'userId', ...noCascade })
UserSession.belongsTo(User, { foreignKey: 'userId', ...noCascade })

User.hasMany(PasswordResetToken, { foreignKey: 'userId', ...noCascade })
PasswordResetToken.belongsTo(User, { foreignKey: 'userId', ...noCascade })

Project.hasMany(DropRequest, { foreignKey: 'projectId', as: 'dropRequests', ...noCascade })
DropRequest.belongsTo(Project, { foreignKey: 'projectId', as: 'project', ...noCascade })
DropRequest.belongsTo(User, { foreignKey: 'requestedBy', as: 'requester', ...noCascade })
DropRequest.belongsTo(User, { foreignKey: 'decidedBy', as: 'decider', ...noCascade })
Project.belongsTo(User, { foreignKey: 'updatedBy', as: 'editor', ...noCascade })

module.exports = { sequelize, User, UserSession, PasswordResetToken, Project, DropRequest }
