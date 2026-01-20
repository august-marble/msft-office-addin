// DialogDetail - Legacy component (to be removed in future)
// This is kept for backward compatibility but is not used in the chat UI
import { useCallback } from 'react'
import type { DialogMessage } from '../../taskpane/types'

/* global Office */

export default function DialogDetail() {
  const sendMessageToParent = useCallback((message: DialogMessage) => {
    Office.context.ui.messageParent(JSON.stringify(message))
  }, [])

  const handleClose = useCallback(() => {
    sendMessageToParent({ action: 'CLOSE' })
  }, [sendMessageToParent])

  return (
    <div className="h-screen flex items-center justify-center bg-white p-6">
      <div className="text-center">
        <p className="text-gray-900 font-medium mb-4">Legacy Dialog</p>
        <p className="text-sm text-gray-500 mb-4">
          This dialog is no longer in use.
        </p>
        <button
          onClick={handleClose}
          className="px-4 py-2 bg-[#1a1f36] text-white rounded-lg"
        >
          Close
        </button>
      </div>
    </div>
  )
}
