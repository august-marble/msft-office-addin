// Socket connection state store
import { create } from 'zustand'

type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

interface SocketState {
  status: ConnectionStatus
  error: string | null
  joinedSessionId: string | null
}

interface SocketActions {
  setStatus: (status: ConnectionStatus, error?: string) => void
  setJoinedSession: (sessionId: string | null) => void
  reset: () => void
}

type SocketStore = SocketState & SocketActions

const initialState: SocketState = {
  status: 'disconnected',
  error: null,
  joinedSessionId: null,
}

export const useSocketStore = create<SocketStore>((set) => ({
  ...initialState,

  setStatus: (status, error) =>
    set({ status, error: error ?? null }),

  setJoinedSession: (sessionId) =>
    set({ joinedSessionId: sessionId }),

  reset: () => set(initialState),
}))

// Selectors
export const useSocketStatus = () =>
  useSocketStore((state) => state.status)

export const useIsSocketConnected = () =>
  useSocketStore((state) => state.status === 'connected')

export const useSocketError = () =>
  useSocketStore((state) => state.error)

export const useJoinedSessionId = () =>
  useSocketStore((state) => state.joinedSessionId)
