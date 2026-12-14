import { createContext, useContext } from 'react'

// Uploaded files of the project open in the workbench, and what can be done
// with them: { files, upload(category, fileList, extra), remove(file), open(file), blob(file) }.
// Provided by the project edit page.
export const ProjectFilesContext = createContext(null)

export function useProjectFiles() {
  const value = useContext(ProjectFilesContext)
  if (!value) throw new Error('useProjectFiles needs a ProjectFilesContext provider')
  return value
}

// Display ids of server rows: ACT-0007, EXP-0012 …
export const rowCode = (prefix, id) => `${prefix}-${String(id).padStart(4, '0')}`

export function formatBytes(bytes) {
  if (!(bytes > 0)) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
