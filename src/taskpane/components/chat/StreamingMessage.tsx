// StreamingMessage - Handles streaming content display
interface StreamingMessageProps {
  content: string
  isStreaming?: boolean
}

export default function StreamingMessage({
  content,
  isStreaming,
}: StreamingMessageProps) {
  // Show thinking indicator when streaming starts with no content
  if (isStreaming && !content) {
    return (
      <div className="flex items-center gap-2 text-gray-500">
        <ThinkingDots />
        <span className="text-sm">Thinking...</span>
      </div>
    )
  }

  return (
    <div className="text-sm text-gray-800">
      {/* Render content with basic formatting */}
      <FormattedContent content={content} />

      {/* Show streaming cursor */}
      {isStreaming && (
        <span className="inline-block w-2 h-4 bg-gray-400 animate-pulse ml-0.5 align-middle" />
      )}
    </div>
  )
}

// Simple markdown-like formatting
function FormattedContent({ content }: { content: string }) {
  // Split by double newlines for paragraphs
  const sections = content.split(/\n\n+/)

  return (
    <div className="space-y-3">
      {sections.map((section, idx) => {
        // Check if it's a header (starts with UPPERCASE:)
        const headerMatch = section.match(/^([A-Z][A-Z\s]+):?\s*\n?/)
        if (headerMatch) {
          const header = headerMatch[1]
          const body = section.slice(headerMatch[0].length)
          return (
            <div key={idx}>
              <h4 className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-1">
                {header}
              </h4>
              <div className="whitespace-pre-wrap">{body}</div>
            </div>
          )
        }

        // Check if it's a bullet list
        if (section.includes('\n- ') || section.startsWith('- ')) {
          const lines = section.split('\n')
          return (
            <ul key={idx} className="list-disc list-inside space-y-1">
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
          <p key={idx} className="whitespace-pre-wrap">
            {section}
          </p>
        )
      })}
    </div>
  )
}

// Animated thinking dots
function ThinkingDots() {
  return (
    <span className="flex gap-1">
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
    </span>
  )
}
