const { MASTERS } = require('../models')
const { badRequest } = require('../utils/httpError')

// Checks that each given value is an in-use row of its master table.
// checks: [[value, mastersKey, label], ...]; empty values are skipped.
async function checkMasterValues(checks) {
  for (const [value, key, label] of checks) {
    if (value === undefined || value === null || value === '') continue
    const found = await MASTERS[key].findOne({ where: { name: value, status: true }, attributes: ['id'] })
    if (!found) throw badRequest(`${label} "${value}" is not one of the listed choices`)
  }
}

module.exports = { checkMasterValues }
