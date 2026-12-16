import { useMemo, useState } from 'react'
import { saveBlob } from '../../lib/download'

const MAX_FILE_MB = 10

// The picked file itself: it has not been sent to the server yet
const blob = async (entry) => entry.file

const toEntry = (file, category, extra) => ({
  ...extra,
  id: crypto.randomUUID(),
  pending: true,
  file,
  category,
  originalName: file.name,
  sizeBytes: file.size,
  createdAt: new Date().toISOString(),
})

// Files picked for a project that does not exist yet. Has the shape of
// ProjectFilesContext, so the same screens work; the files stay in the browser
// until the project is created.
export function usePendingFiles() {
  const [files, setFiles] = useState([])
  return useMemo(
    () => ({
      files,
      upload: async (category, fileList, extra = {}) => {
        const unusable = fileList.find((f) => f.size === 0 || f.size > MAX_FILE_MB * 1024 * 1024)
        if (unusable) throw new Error(`"${unusable.name}" ${unusable.size === 0 ? 'is empty' : `is larger than ${MAX_FILE_MB} MB`}.`)
        setFiles((current) => [...current, ...fileList.map((file) => toEntry(file, category, extra))])
      },
      remove: async (entry) => setFiles((current) => current.filter((f) => f.id !== entry.id)),
      open: async (entry) => saveBlob(entry.file, entry.originalName),
      blob,
    }),
    [files]
  )
}
