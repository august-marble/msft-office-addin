// FullResponseDialog - Shows full chat message content in modal overlay
import { useState, useEffect, useCallback } from 'react'
import type { DialogMessage } from '../../taskpane/types'

/* global Office */

export default function FullResponseDialog() {
  const [content, setContent] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [feedback, setFeedback] = useState<'UP' | 'DOWN' | null>(null)

  useEffect(() => {
    // Get content from URL params (base64 encoded to handle special chars)
    const urlParams = new URLSearchParams(window.location.search)
    const encodedContent = urlParams.get('content')

    if (encodedContent) {
      try {
        const decoded = atob(encodedContent)
        setContent(decoded)
      } catch {
        setContent('Failed to load content')
      }
    }
    setIsLoading(false)
  }, [])

  const sendMessageToParent = useCallback((message: DialogMessage) => {
    Office.context.ui.messageParent(JSON.stringify(message))
  }, [])

  const handleClose = useCallback(() => {
    sendMessageToParent({ action: 'CLOSE' })
  }, [sendMessageToParent])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      console.error('Failed to copy')
    }
  }

  const handleThumbsUp = () => {
    if (!feedback) {
      setFeedback('UP')
      sendMessageToParent({ action: 'FEEDBACK', payload: { type: 'UP' } })
    }
  }

  const handleThumbsDown = () => {
    if (!feedback) {
      setFeedback('DOWN')
      sendMessageToParent({ action: 'FEEDBACK', payload: { type: 'DOWN' } })
    }
  }

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#1a1f36] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 shrink-0 bg-[#1a1f36]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-white/30" />
          <div>
            <h1 className="font-semibold text-white">Full Response</h1>
            <p className="text-xs text-white/60">Marble Tax Research</p>
          </div>
        </div>
        <button
          onClick={handleClose}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          aria-label="Close dialog"
        >
          <svg
            className="w-5 h-5 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5">
        <FormattedContent content={content} />
      </div>

      {/* Footer with actions */}
      <div className="shrink-0 px-5 py-3 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Copy button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {copied ? (
              <>
                <CheckIcon className="w-4 h-4 text-green-600" />
                <span className="text-green-600">Copied!</span>
              </>
            ) : (
              <>
                <CopyIcon className="w-4 h-4" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Thumbs up */}
          <button
            onClick={handleThumbsUp}
            disabled={feedback !== null}
            className={`p-2 rounded-lg transition-colors ${
              feedback === 'UP'
                ? 'text-green-600 bg-green-50'
                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
            } ${feedback && feedback !== 'UP' ? 'opacity-50' : ''}`}
            title="Helpful"
          >
            <ThumbsUpIcon className="w-5 h-5" />
          </button>

          {/* Thumbs down */}
          <button
            onClick={handleThumbsDown}
            disabled={feedback !== null}
            className={`p-2 rounded-lg transition-colors ${
              feedback === 'DOWN'
                ? 'text-red-600 bg-red-50'
                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
            } ${feedback && feedback !== 'DOWN' ? 'opacity-50' : ''}`}
            title="Not helpful"
          >
            <ThumbsDownIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  )
}

// Format content with sections
function FormattedContent({ content }: { content: string }) {
  const sections = content.split(/\n\n+/)

  return (
    <div className="space-y-4">
      {sections.map((section, idx) => {
        // Check if it's a header (UPPERCASE:)
        const headerMatch = section.match(/^([A-Z][A-Z\s]+):?\s*\n?/)
        if (headerMatch) {
          const header = headerMatch[1]
          const body = section.slice(headerMatch[0].length)
          return (
            <div key={idx}>
              <h3 className="text-xs font-bold text-[#4472C4] uppercase tracking-wide mb-2 pb-1 border-b border-gray-200">
                {header}
              </h3>
              <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                {body}
              </div>
            </div>
          )
        }

        // Check if it's a bullet list
        if (section.includes('\n- ') || section.startsWith('- ')) {
          const lines = section.split('\n')
          return (
            <ul key={idx} className="list-disc list-inside space-y-1 text-sm text-gray-700">
              {lines.map((line, lineIdx) => {
                const bulletContent = line.replace(/^-\s*/, '')
                return bulletContent ? (
                  <li key={lineIdx}>{bulletContent}</li>
                ) : null
              })}
            </ul>
          )
        }

        // Regular paragraph
        return (
          <p key={idx} className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
            {section}
          </p>
        )
      })}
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

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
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
