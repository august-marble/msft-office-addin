// MessageFeedbackDialog - Modal for collecting detailed feedback after thumbs down
import { useState } from 'react'
import { useChatMessages, useModals } from '../../hooks'
import { useMessageFeedbackModal } from '../../store'

const FEEDBACK_CATEGORIES = [
  { id: 'inaccurate', label: 'Inaccurate information' },
  { id: 'incomplete', label: 'Incomplete answer' },
  { id: 'citations', label: 'Missing or wrong citations' },
  { id: 'unclear', label: 'Unclear or confusing' },
  { id: 'irrelevant', label: 'Not relevant to my question' },
  { id: 'other', label: 'Other' },
]

export default function MessageFeedbackDialog() {
  const modal = useMessageFeedbackModal()
  const { closeFeedbackModal } = useModals()
  const { addThumbsDown } = useChatMessages()

  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [feedbackText, setFeedbackText] = useState('')

  if (!modal) return null

  const handleCategoryToggle = (categoryId: string) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    )
  }

  const handleSubmit = () => {
    addThumbsDown(modal.messageId, feedbackText, selectedCategories)
    handleClose()
  }

  const handleClose = () => {
    setSelectedCategories([])
    setFeedbackText('')
    closeFeedbackModal()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={handleClose}
      />

      {/* Dialog */}
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md mx-4 p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            What went wrong?
          </h3>
          <button
            onClick={handleClose}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Categories */}
        <div className="space-y-2 mb-4">
          <p className="text-sm text-gray-600 mb-2">
            Select all that apply:
          </p>
          {FEEDBACK_CATEGORIES.map((category) => (
            <label
              key={category.id}
              className="flex items-center gap-3 p-2 rounded hover:bg-gray-50 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedCategories.includes(category.id)}
                onChange={() => handleCategoryToggle(category.id)}
                className="w-4 h-4 text-[#4472C4] border-gray-300 rounded focus:ring-[#4472C4]"
              />
              <span className="text-sm text-gray-700">{category.label}</span>
            </label>
          ))}
        </div>

        {/* Additional feedback */}
        <div className="mb-4">
          <label className="block text-sm text-gray-600 mb-2">
            Additional comments (optional):
          </label>
          <textarea
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
            placeholder="Tell us more about what went wrong..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4472C4] focus:border-transparent resize-none"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 text-sm text-white bg-[#1a1f36] rounded-lg hover:bg-[#2a3046] transition-colors"
          >
            Submit Feedback
          </button>
        </div>
      </div>
    </div>
  )
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  )
}
