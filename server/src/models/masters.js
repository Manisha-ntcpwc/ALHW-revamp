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
      ...extra,
    },
    { tableName, underscored: true, timestamps: true }
  )
}

const MmtFundingCategory = defineMaster('MmtFundingCategory', 'mmt_funding_category', 'funding_category')
const MmtPlan = defineMaster('MmtPlan', 'mmt_plan', 'plan')
const MmtDivision = defineMaster('MmtDivision', 'mmt_division', 'division')
const MmtDepartment = defineMaster('MmtDepartment', 'mmt_department', 'department')
const MmtIslandGroup = defineMaster('MmtIslandGroup', 'mmt_island_group', 'island_group')
// The old portal did not tie islands to a group, so island_group_id may be empty
const MmtIsland = defineMaster('MmtIsland', 'mmt_island', 'island', {
  islandGroupId: { type: DataTypes.INTEGER, allowNull: true },
})
const MmtOutcomeType = defineMaster('MmtOutcomeType', 'mmt_outcome_type', 'outcome_type')
const MmtOutcomeUnit = defineMaster('MmtOutcomeUnit', 'mmt_outcome_unit', 'outcome_unit')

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
}
