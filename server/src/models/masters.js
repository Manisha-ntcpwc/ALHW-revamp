const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

// Master tables (mmt_): the choices of the project form, kept in the
// database so they can be changed without a release. Laid out as in the
// Sagarmanthan Portal: <key>_id, <key>_name and status (1 = in use).
//
// Projects store the chosen name (not the id), so a project keeps its value
// if a master row is later renamed or switched off.

function defineMaster(modelName, tableName, key, extra = {}) {
  return sequelize.define(
    modelName,
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: `${key}_id` },
      name: { type: DataTypes.STRING(200), allowNull: false, unique: true, field: `${key}_name` },
      sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      status: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      createdBy: { type: DataTypes.INTEGER, allowNull: true },
      updatedBy: { type: DataTypes.INTEGER, allowNull: true },
      ...extra,
    },
    { tableName, underscored: true, timestamps: true }
  )
}

// Short code of a master row, as in the master table spec. Optional until
// codes are agreed for the existing rows.
const code = (field) => ({ code: { type: DataTypes.STRING(10), allowNull: true, field } })

const MmtFundingCategory = defineMaster('MmtFundingCategory', 'mmt_funding_category', 'funding_category')
const MmtPlan = defineMaster('MmtPlan', 'mmt_plan', 'plan')
const MmtDivision = defineMaster('MmtDivision', 'mmt_division', 'division', code('division_code'))
const MmtDepartment = defineMaster('MmtDepartment', 'mmt_department', 'department', code('department_code'))
const MmtIslandGroup = defineMaster('MmtIslandGroup', 'mmt_island_group', 'island_group', code('group_code'))
// The old portal did not tie islands to a group, so island_group_id may be empty
const MmtIsland = defineMaster('MmtIsland', 'mmt_island', 'island', {
  islandGroupId: { type: DataTypes.INTEGER, allowNull: true },
  ...code('island_code'),
})
const MmtOutcomeType = defineMaster('MmtOutcomeType', 'mmt_outcome_type', 'outcome_type')
const MmtOutcomeUnit = defineMaster('MmtOutcomeUnit', 'mmt_outcome_unit', 'outcome_unit')

// Lookup tables of the master table spec, laid out as it gives them. The app
// still stores the stage and role as text on the project and user rows; these
// hold the agreed lists and their ids.
const lookupOptions = (tableName) => ({
  tableName,
  underscored: true,
  timestamps: true,
  createdAt: 'created_date',
  updatedAt: 'updated_date',
})

const MmtProjectStage = sequelize.define(
  'MmtProjectStage',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: 'stage_id' },
    name: { type: DataTypes.STRING(100), allowNull: false, field: 'stage_name' },
    status: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    createdBy: { type: DataTypes.INTEGER, allowNull: true },
    updatedBy: { type: DataTypes.INTEGER, allowNull: true },
  },
  lookupOptions('mmt_project_stage')
)

const MmtUserRole = sequelize.define(
  'MmtUserRole',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: 'role_id' },
    name: { type: DataTypes.STRING(100), allowNull: false, field: 'role_name' },
    code: { type: DataTypes.STRING(10), allowNull: false, field: 'role_code' },
    status: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    createdBy: { type: DataTypes.INTEGER, allowNull: true },
    updatedBy: { type: DataTypes.INTEGER, allowNull: true },
  },
  lookupOptions('mmt_user_role')
)

// Response key → model, as GET /api/masters returns them
const MASTERS = {
  fundingCategories: MmtFundingCategory,
  plans: MmtPlan,
  divisions: MmtDivision,
  departments: MmtDepartment,
  islandGroups: MmtIslandGroup,
  islands: MmtIsland,
  outcomeTypes: MmtOutcomeType,
  outcomeUnits: MmtOutcomeUnit,
}

module.exports = {
  MASTERS,
  MmtFundingCategory,
  MmtPlan,
  MmtDivision,
  MmtDepartment,
  MmtIslandGroup,
  MmtIsland,
  MmtOutcomeType,
  MmtOutcomeUnit,
  MmtProjectStage,
  MmtUserRole,
}
