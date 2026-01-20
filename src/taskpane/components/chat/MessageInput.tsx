// MessageInput - Contenteditable div with send button (like Slack/Discord)
// Layout based on Figma design: vertical stack with input on top, buttons below
import { forwardRef, useEffect, useRef } from 'react'

const MAX_HEIGHT = 200

interface MessageInputProps {
  value: string
  onChange: (value: string) => void
  onSend: () => void
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void
  disabled?: boolean
  placeholder?: string
}

const MessageInput = forwardRef<HTMLDivElement, MessageInputProps>(
  ({ value, onChange, onSend, onKeyDown, disabled, placeholder }, ref) => {
    const internalRef = useRef<HTMLDivElement>(null)
    const editableRef = (ref as React.RefObject<HTMLDivElement>) || internalRef

    // Sync external value changes to contenteditable
    useEffect(() => {
      const el = editableRef.current
      if (!el) return

      // Only update DOM if value differs (preserves cursor position during typing)
      const currentText = el.innerText
      if (currentText !== value) {
        el.innerText = value
        // Move cursor to end after external update
        if (value) {
          const range = document.createRange()
          const sel = window.getSelection()
          range.selectNodeContents(el)
          range.collapse(false)
          sel?.removeAllRanges()
          sel?.addRange(range)
        }
      }
    }, [value, editableRef])

    const handleInput = () => {
      const el = editableRef.current
      if (!el) return
      // Get text content, normalize line breaks
      const text = el.innerText
      onChange(text)
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      // Enter without shift sends the message
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        if (value.trim()) {
          onSend()
        }
        return
      }
      // Pass through other key events
      onKeyDown?.(e)
    }

    const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
      // Paste as plain text only
      e.preventDefault()
      const text = e.clipboardData.getData('text/plain')
      document.execCommand('insertText', false, text)
    }

    const canSend = value.trim().length > 0 && !disabled
    const showPlaceholder = !value

    return (
      <div className="flex flex-col bg-white border border-gray-200 rounded-2xl p-1 shadow-[0px_0px_29px_0px_rgba(0,0,0,0.04),0px_0px_4px_0px_rgba(0,0,0,0.02)]">
        {/* Input field - top row */}
        <div className="w-full pt-4 px-4 relative">
          {/* Placeholder (shown when empty) */}
          {showPlaceholder && (
            <div
              className="absolute top-4 left-4 text-sm text-gray-400 pointer-events-none select-none"
              aria-hidden="true"
            >
              {placeholder}
            </div>
          )}

          {/* Contenteditable input */}
          <div
            ref={editableRef}
            contentEditable={!disabled}
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            role="textbox"
            aria-multiline="true"
            aria-placeholder={placeholder}
            className={`w-full text-sm text-gray-800 focus:outline-none break-words ${
              disabled ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            style={{
              minHeight: '1.5em',
              maxHeight: MAX_HEIGHT,
              overflowY: 'auto',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          />
        </div>

        {/* Lower buttons row */}
        <div className="flex items-center justify-between w-full">
          {/* Attach button (placeholder) - left side */}
          <button
            type="button"
            disabled={disabled}
            className="p-3 text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
            title="Attach file (coming soon)"
          >
            <PaperclipIcon className="w-5 h-5" />
          </button>

          {/* Send button - right side */}
          <button
            type="button"
            onClick={onSend}
            disabled={!canSend}
            className={`m-1 p-3 rounded-full transition-colors ${
              canSend
                ? 'bg-[#144c82] text-white hover:bg-[#0f3d6a]'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
            title="Send message"
          >
            <ArrowRightIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    )
  }
)

MessageInput.displayName = 'MessageInput'

export default MessageInput

// Icons
function PaperclipIcon({ className }: { className?: string }) {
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
        d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
      />
    </svg>
  )
}

function ArrowRightIcon({ className }: { className?: string }) {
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
        d="M14 5l7 7m0 0l-7 7m7-7H3"
      />
    </svg>
  )
}
