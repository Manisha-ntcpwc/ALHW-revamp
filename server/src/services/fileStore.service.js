const crypto = require('crypto')
const fs = require('fs/promises')
const path = require('path')
const { badRequest } = require('../utils/httpError')

// Uploaded project files live on disk under UPLOAD_DIR; the database keeps
// their names. In Docker, mount a volume here so files survive a rebuild.
const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads'))
const MAX_UPLOAD_MB = Number(process.env.UPLOAD_MAX_MB) || 10
const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024

// The file's first bytes must match its extension, so a renamed file of
// another kind (an HTML page called report.pdf) is refused
const ZIP = (b) => b.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]))
const OLE = (b) => b.subarray(0, 8).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]))
const TYPES = {
  '.pdf': { mime: 'application/pdf', test: (b) => b.subarray(0, 5).toString('latin1') === '%PDF-' },
  '.jpg': { mime: 'image/jpeg', image: true, test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  '.jpeg': { mime: 'image/jpeg', image: true, test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  '.png': { mime: 'image/png', image: true, test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  '.webp': {
    mime: 'image/webp',
    image: true,
    test: (b) => b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP',
  },
  '.doc': { mime: 'application/msword', test: OLE },
  '.xls': { mime: 'application/vnd.ms-excel', test: OLE },
  '.docx': { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', test: ZIP },
  '.xlsx': { mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', test: ZIP },
}

// Checks an upload and returns its extension and content type
function checkUpload(buffer, originalName, { imagesOnly = false } = {}) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) throw badRequest('The file is empty')
  if (buffer.length > MAX_UPLOAD_BYTES) throw badRequest(`Files can be at most ${MAX_UPLOAD_MB} MB`)
  const ext = path.extname(originalName).toLowerCase()
  const type = TYPES[ext]
  const allowed = Object.entries(TYPES)
    .filter(([, t]) => !imagesOnly || t.image)
    .map(([e]) => e)
    .join(', ')
  if (!type || (imagesOnly && !type.image)) throw badRequest(`Only these files can be uploaded here: ${allowed}`)
  if (!type.test(buffer)) throw badRequest(`The file's content does not match its ${ext} extension`)
  return { ext, mimeType: type.mime }
}

// Saves the bytes under a random name in the project's folder; returns the
// stored name, relative to UPLOAD_DIR
async function saveFile(projectId, ext, buffer) {
  const storedName = `project-${projectId}/${crypto.randomUUID()}${ext}`
  const full = path.join(UPLOAD_DIR, storedName)
  await fs.mkdir(path.dirname(full), { recursive: true })
  await fs.writeFile(full, buffer, { flag: 'wx' })
  return storedName
}

async function removeFile(storedName) {
  try {
    await fs.unlink(path.join(UPLOAD_DIR, storedName))
  } catch (err) {
    if (err.code !== 'ENOENT') throw err
  }
}

module.exports = { UPLOAD_DIR, MAX_UPLOAD_BYTES, checkUpload, saveFile, removeFile }
