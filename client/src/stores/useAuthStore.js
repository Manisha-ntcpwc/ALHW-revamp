import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { resetAllStores } from './resetRegistry'
import { clearActivity, markActivity } from '../lib/activity'

const signedOut = { accessToken: null, sessionId: null, user: null }

/**
 * The signed-in session of THIS browser tab.
 *
 * Kept in sessionStorage, so each tab signs in on its own (as in
 * Sagarmanthan 3.0) and a reload keeps the tab signed in. The refresh token
 * is never here: it is an httpOnly cookie the server sets, which JavaScript
 * cannot read.
 */
export const useAuthStore = create(
  persist(
    (set) => ({
      ...signedOut,
      // Shown on the login page after an automatic sign-out
      notice: '',

      signIn: ({ accessToken, sessionId, user }) => {
        markActivity() // the idle clock starts at sign-in
        set({ accessToken, sessionId, user, notice: '' })
      },

      setAccessToken: (accessToken, user) => set((s) => ({ accessToken, user: user ?? s.user })),

      setUser: (user) => set({ user }),

      // Local sign-out only; api/auth.js ends the server session
      clearSession: (notice = '') => {
        clearActivity()
        resetAllStores()
        set({ ...signedOut, notice })
      },

      clearNotice: () => set({ notice: '' }),
    }),
    {
      name: 'alhw-session',
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ accessToken, sessionId, user }) => ({ accessToken, sessionId, user }),
    }
  )
)

export const selectIsSignedIn = (s) => !!s.accessToken && !!s.user

// For code outside React (the API client)
export const getAuthState = () => useAuthStore.getState()
