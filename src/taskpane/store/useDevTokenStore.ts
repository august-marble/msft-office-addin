// Dev token store - for injecting auth tokens during development
// This allows testing with real API without going through Auth0 login flow
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface DevTokenState {
  token: string | null
  isDevMode: boolean
}

interface DevTokenActions {
  setToken: (token: string | null) => void
  clearToken: () => void
}

type DevTokenStore = DevTokenState & DevTokenActions

export const useDevTokenStore = create<DevTokenStore>()(
  persist(
    (set) => ({
      token: null,
      isDevMode: true, // Always true for now, could be controlled by env var

      setToken: (token) => set({ token }),
      clearToken: () => set({ token: null }),
    }),
    {
      name: 'marble-dev-token', // localStorage key
    }
  )
)

// Selectors
export const useDevToken = () => useDevTokenStore((state) => state.token)
export const useIsDevMode = () => useDevTokenStore((state) => state.isDevMode)
export const useHasDevToken = () => useDevTokenStore((state) => !!state.token)
