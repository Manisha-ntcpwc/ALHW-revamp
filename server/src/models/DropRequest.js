const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')
const { DROP_REQUEST_STATUS } = require('../constants/projects')

// A Nodal Officer's request to drop a project, decided by an Admin
const DropRequest = sequelize.define(
  'DropRequest',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    projectId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'project_id',
    },
    requestedBy: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'requested_by',
    },
    reason: {
      type: DataTypes.STRING(1000),
      allowNull: false,
      validate: { len: { args: [10, 1000], msg: 'Reason must be 10 to 1000 characters' } },
    },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: DROP_REQUEST_STATUS.PENDING,
      validate: { isIn: [Object.values(DROP_REQUEST_STATUS)] },
    },
    decidedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'decided_by',
    },
    decidedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'decided_at',
    },
    decisionRemarks: {
      type: DataTypes.STRING(1000),
      allowNull: true,
      field: 'decision_remarks',
    },
  },
  {
    tableName: 'tbl_project_drop_request',
    underscored: true,
    timestamps: true,
    indexes: [
      { name: 'tbl_project_drop_request_project_id', fields: ['project_id'] },
      { name: 'tbl_project_drop_request_status', fields: ['status'] },
    ],
  }
)

module.exports = DropRequest
