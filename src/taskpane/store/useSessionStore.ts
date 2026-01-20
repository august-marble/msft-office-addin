// Session store mirroring assistant-frontend useSessionStore
import { create } from 'zustand'

interface SessionState {
  currentSessionId: string | null
  isProcessing: boolean
  processingUser?: string
}

interface SessionActions {
  setCurrentSession: (sessionId: string | null) => void
  setProcessing: (isProcessing: boolean, user?: string) => void
  clear: () => void
}

type SessionStore = SessionState & SessionActions

const initialState: SessionState = {
  currentSessionId: null,
  isProcessing: false,
  processingUser: undefined,
}

export const useSessionStore = create<SessionStore>((set) => ({
  ...initialState,

  setCurrentSession: (sessionId) =>
    set({ currentSessionId: sessionId }),

  setProcessing: (isProcessing, user) =>
    set({ isProcessing, processingUser: user }),

  clear: () => set(initialState),
}))

// Selectors for common access patterns
export const useCurrentSessionId = () =>
  useSessionStore((state) => state.currentSessionId)

export const useIsProcessing = () =>
  useSessionStore((state) => state.isProcessing)
