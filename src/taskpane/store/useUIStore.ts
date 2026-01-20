// UI store mirroring assistant-frontend useUIStore (simplified)
import { create } from 'zustand'

export interface SessionUIState {
  inputValue: string
  // selectedModel: string (Phase 3)
  // researchMode: boolean (Phase 3)
}

export interface ModalState {
  messageFeedback: { messageId: string } | null
  fullResponse: { messageId: string } | null
}

interface UIState {
  sessionUI: SessionUIState
  modals: ModalState
}

interface UIActions {
  updateSessionUI: (updates: Partial<SessionUIState>) => void
  openModal: <K extends keyof ModalState>(modal: K, data: ModalState[K]) => void
  closeModal: (modal: keyof ModalState) => void
  resetSessionUI: () => void
}

type UIStore = UIState & UIActions

const initialSessionUI: SessionUIState = {
  inputValue: '',
}

const initialModals: ModalState = {
  messageFeedback: null,
  fullResponse: null,
}

export const useUIStore = create<UIStore>((set) => ({
  sessionUI: initialSessionUI,
  modals: initialModals,

  updateSessionUI: (updates) =>
    set((state) => ({
      sessionUI: { ...state.sessionUI, ...updates },
    })),

  openModal: (modal, data) =>
    set((state) => ({
      modals: { ...state.modals, [modal]: data },
    })),

  closeModal: (modal) =>
    set((state) => ({
      modals: { ...state.modals, [modal]: null },
    })),

  resetSessionUI: () =>
    set({ sessionUI: initialSessionUI }),
}))

// Selectors
export const useInputValue = () =>
  useUIStore((state) => state.sessionUI.inputValue)

export const useMessageFeedbackModal = () =>
  useUIStore((state) => state.modals.messageFeedback)

export const useFullResponseModal = () =>
  useUIStore((state) => state.modals.fullResponse)
