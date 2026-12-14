const { MASTERS } = require('../models')

// GET /api/masters: the choices of the project form, from the master tables
// (mmt_), in use only, in their sort order. Each list is of names.
exports.listMasters = async (req, res) => {
  const entries = await Promise.all(
    Object.entries(MASTERS).map(async ([key, Model]) => {
      const rows = await Model.findAll({
        where: { status: true },
        attributes: ['name'],
        order: [['sortOrder', 'ASC'], ['name', 'ASC']],
      })
      return [key, rows.map((r) => r.name)]
    })
  )
  res.json(Object.fromEntries(entries))
}
