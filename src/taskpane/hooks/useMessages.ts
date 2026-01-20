// useMessages hook - wraps store + provides operations
// Mirrors assistant-frontend useMessages pattern
import { useCallback, useMemo } from 'react'
import { compareAsc } from 'date-fns'
import { useMessagesStore } from '../store'
import { useSessionStore } from '../store'
import type { Message, MessageFeedback } from '../types'

// Generate unique IDs
const generateId = () => `msg_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`

export function useChatMessages() {
  const messages = useMessagesStore((state) => state.messages)
  const addMessage = useMessagesStore((state) => state.addMessage)
  const updateMessage = useMessagesStore((state) => state.updateMessage)
  const appendToMessage = useMessagesStore((state) => state.appendToMessage)
  const setStreamingMessageId = useMessagesStore((state) => state.setStreamingMessageId)
  const addFeedbackToStore = useMessagesStore((state) => state.addFeedback)
  const clearMessages = useMessagesStore((state) => state.clearMessages)
  const streamingMessageId = useMessagesStore((state) => state.streamingMessageId)

  const currentSessionId = useSessionStore((state) => state.currentSessionId)
  const setProcessing = useSessionStore((state) => state.setProcessing)

  // Sort messages by createdAt
  const sortedMessages = useMemo(
    () => [...messages].sort((a, b) => compareAsc(new Date(a.createdAt), new Date(b.createdAt))),
    [messages]
  )

  // Check if there's a streaming message
  const messageIsStreaming = streamingMessageId !== null

  // Create a user message
  const createUserMessage = useCallback(
    (content: string): Message => ({
      id: generateId(),
      sessionId: currentSessionId || 'default',
      type: 'user',
      content,
      authorName: 'You',
      createdAt: new Date().toISOString(),
    }),
    [currentSessionId]
  )

  // Create an assistant message (for streaming)
  const createAssistantMessage = useCallback(
    (content: string = ''): Message => ({
      id: generateId(),
      sessionId: currentSessionId || 'default',
      type: 'assistant',
      content,
      authorName: 'Marble',
      createdAt: new Date().toISOString(),
      isStreaming: true,
    }),
    [currentSessionId]
  )

  // Add thumbs up feedback
  const addThumbsUp = useCallback(
    async (messageId: string) => {
      const feedback: MessageFeedback = { type: 'UP' }
      addFeedbackToStore(messageId, feedback)
      // TODO: Send to API in Phase 3
    },
    [addFeedbackToStore]
  )

  // Add thumbs down feedback
  const addThumbsDown = useCallback(
    async (messageId: string, feedbackText?: string, categories?: string[]) => {
      const feedback: MessageFeedback = {
        type: 'DOWN',
        feedbackText,
        feedbackCategories: categories,
      }
      addFeedbackToStore(messageId, feedback)
      // TODO: Send to API in Phase 3
    },
    [addFeedbackToStore]
  )

  const setCurrentSession = useSessionStore((state) => state.setCurrentSession)

  // Start a new chat
  const startNewChat = useCallback(() => {
    clearMessages()
    setProcessing(false)
    setCurrentSession(null) // Clear session to create new one on next message
  }, [clearMessages, setProcessing, setCurrentSession])

  return {
    messages: sortedMessages,
    messageIsStreaming,
    streamingMessageId,
    addMessage,
    updateMessage,
    appendToMessage,
    setStreamingMessageId,
    createUserMessage,
    createAssistantMessage,
    addThumbsUp,
    addThumbsDown,
    startNewChat,
    clearMessages,
  }
}
