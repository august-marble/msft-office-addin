// MessageBubble - Renders individual message (user or assistant)
import { useState } from 'react'
import type { Message } from '../../types'
import { useChatMessages, useModals } from '../../hooks'
import StreamingMessage from './StreamingMessage'

interface MessageBubbleProps {
  message: Message
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  if (message.type === 'user') {
    return <UserMessageBubble message={message} />
  }
  return <AssistantMessageBubble message={message} />
}

function UserMessageBubble({ message }: MessageBubbleProps) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[85%] bg-white border border-gray-200 rounded-2xl px-4 py-3 shadow-sm">
        <p className="text-sm text-gray-800 whitespace-pre-wrap">
          {message.content}
        </p>
      </div>
    </div>
  )
}

function AssistantMessageBubble({ message }: MessageBubbleProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const { addThumbsUp } = useChatMessages()
  const { openFeedbackModal, openFullResponseModal } = useModals()

  const hasFeedback = message.feedback && message.feedback.length > 0
  const hasThumbsUp = message.feedback?.some((f) => f.type === 'UP')
  const hasThumbsDown = message.feedback?.some((f) => f.type === 'DOWN')

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content)
      // TODO: Show toast notification
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const handleThumbsUp = () => {
    if (!hasFeedback) {
      addThumbsUp(message.id)
    }
  }

  const handleThumbsDown = () => {
    if (!hasFeedback) {
      openFeedbackModal(message.id)
    }
  }

  const handleSeeFullResponse = () => {
    openFullResponseModal(message.id)
  }

  return (
    <div className="flex justify-start">
      <div className="max-w-[95%] w-full">
        {/* Message content */}
        <div className="bg-white border-l-4 border-[#4472C4] rounded-r-lg px-4 py-3 shadow-sm">
          {/* Collapsible header (when collapsed) */}
          {isCollapsed ? (
            <button
              onClick={() => setIsCollapsed(false)}
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800"
            >
              <ChevronRightIcon className="w-4 h-4" />
              <span>Show response</span>
            </button>
          ) : (
            <>
              {/* Content */}
              <StreamingMessage
                content={message.content}
                isStreaming={message.isStreaming}
              />

              {/* See full response link */}
              {!message.isStreaming && message.content.length > 200 && (
                <button
                  onClick={handleSeeFullResponse}
                  className="mt-3 text-xs text-[#3b82f6] hover:underline"
                >
                  See full response →
                </button>
              )}
            </>
          )}
        </div>

        {/* Action bar */}
        {!message.isStreaming && (
          <div className="flex items-center gap-1 mt-2 px-1">
            {/* Collapse button */}
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
              title={isCollapsed ? 'Expand' : 'Collapse'}
            >
              {isCollapsed ? (
                <ChevronDownIcon className="w-4 h-4" />
              ) : (
                <ChevronUpIcon className="w-4 h-4" />
              )}
            </button>

            {/* Copy button */}
            <button
              onClick={handleCopy}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
              title="Copy to clipboard"
            >
              <CopyIcon className="w-4 h-4" />
            </button>

            {/* Spacer */}
            <div className="flex-1" />

            {/* Thumbs up */}
            <button
              onClick={handleThumbsUp}
              disabled={hasFeedback}
              className={`p-1.5 rounded transition-colors ${
                hasThumbsUp
                  ? 'text-green-600 bg-green-50'
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              } ${hasFeedback && !hasThumbsUp ? 'opacity-50 cursor-not-allowed' : ''}`}
              title="Helpful"
            >
              <ThumbsUpIcon className="w-4 h-4" />
            </button>

            {/* Thumbs down */}
            <button
              onClick={handleThumbsDown}
              disabled={hasFeedback}
              className={`p-1.5 rounded transition-colors ${
                hasThumbsDown
                  ? 'text-red-600 bg-red-50'
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              } ${hasFeedback && !hasThumbsDown ? 'opacity-50 cursor-not-allowed' : ''}`}
              title="Not helpful"
            >
              <ThumbsDownIcon className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// Icons
function CopyIcon({ className }: { className?: string }) {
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
        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
      />
    </svg>
  )
}

function ThumbsUpIcon({ className }: { className?: string }) {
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
        d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"
      />
    </svg>
  )
}

function ThumbsDownIcon({ className }: { className?: string }) {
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
        d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018a2 2 0 01.485.06l3.76.94m-7 10v5a2 2 0 002 2h.096c.5 0 .905-.405.905-.904 0-.715.211-1.413.608-2.008L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5"
      />
    </svg>
  )
}

function ChevronUpIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
    </svg>
  )
}

function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  )
}

function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  )
}
