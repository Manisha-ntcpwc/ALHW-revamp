import { create } from 'zustand'
import { listProjects } from '../api/projects'
import { registerStoreReset } from './resetRegistry'

const initialState = { projects: [], loaded: false, loading: false, error: null }

// The project list, shared by the list and edit pages so returning to the
// list after an edit needs no reload
export const useProjectStore = create((set, get) => ({
  ...initialState,

  fetchProjects: async ({ force = false } = {}) => {
    if (get().loading || (get().loaded && !force)) return
    set({ loading: true, error: null })
    try {
      set({ projects: await listProjects(), loaded: true })
    } catch (err) {
      set({ error: err.message })
    } finally {
      set({ loading: false })
    }
  },

  // Puts a fresh copy of one project (from an edit or a decision) in the list
  upsertProject: (project) =>
    set((s) => ({
      projects: s.projects.some((p) => p.id === project.id)
        ? s.projects.map((p) => (p.id === project.id ? project : p))
        : [...s.projects, project],
    })),

  reset: () => set(initialState),
}))

registerStoreReset(() => useProjectStore.getState().reset())
