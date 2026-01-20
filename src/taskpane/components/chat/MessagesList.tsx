// MessagesList - Renders list of messages
import type { Message } from '../../types'
import { useSessionStore } from '../../store'
import MessageBubble from './MessageBubble'
import ProcessingIndicator from './ProcessingIndicator'
import logoUrl from '../../../../assets/logo.png'

interface MessagesListProps {
  messages: Message[]
}

export default function MessagesList({ messages }: MessagesListProps) {
  const isProcessing = useSessionStore((state) => state.isProcessing)

  // Check if there's already a streaming assistant message (so we don't show duplicate indicator)
  const hasStreamingAssistant = messages.some(
    (m) => m.type === 'assistant' && m.isStreaming
  )

  // Show processing indicator when processing and no streaming message exists yet
  const showProcessingIndicator = isProcessing && !hasStreamingAssistant && messages.length > 0

  if (messages.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center px-6">
        <div className="mb-4">
          <img src={logoUrl} alt="Marble" className="h-10" />
        </div>
        <h2 className="text-lg font-medium text-[#1a1f36] mb-2">
          How can I help you today?
        </h2>
        <p className="text-sm text-gray-500 max-w-[280px]">
          Ask me about tax law, regulations, rulings, or cases. I'll provide
          answers with citations to authoritative sources.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}
      {showProcessingIndicator && <ProcessingIndicator />}
    </div>
  )
}
