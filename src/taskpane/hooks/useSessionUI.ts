// useSessionUI hook - wraps useUIStore
// Mirrors assistant-frontend useSessionUI pattern
import { useCallback } from 'react'
import { useUIStore } from '../store'

export function useSessionUI() {
  const sessionUI = useUIStore((state) => state.sessionUI)
  const updateSessionUI = useUIStore((state) => state.updateSessionUI)
  const resetSessionUI = useUIStore((state) => state.resetSessionUI)

  const setInputValue = useCallback(
    (value: string) => updateSessionUI({ inputValue: value }),
    [updateSessionUI]
  )

  const resetInput = useCallback(() => {
    updateSessionUI({ inputValue: '' })
  }, [updateSessionUI])

  return {
    ...sessionUI,
    setInputValue,
    resetInput,
    resetSessionUI,
    updateSessionUI,
  }
}

// Modal hooks
export function useModals() {
  const modals = useUIStore((state) => state.modals)
  const openModal = useUIStore((state) => state.openModal)
  const closeModal = useUIStore((state) => state.closeModal)

  const openFeedbackModal = useCallback(
    (messageId: string) => openModal('messageFeedback', { messageId }),
    [openModal]
  )

  const closeFeedbackModal = useCallback(
    () => closeModal('messageFeedback'),
    [closeModal]
  )

  const openFullResponseModal = useCallback(
    (messageId: string) => openModal('fullResponse', { messageId }),
    [openModal]
  )

  const closeFullResponseModal = useCallback(
    () => closeModal('fullResponse'),
    [closeModal]
  )

  return {
    modals,
    openFeedbackModal,
    closeFeedbackModal,
    openFullResponseModal,
    closeFullResponseModal,
  }
}
