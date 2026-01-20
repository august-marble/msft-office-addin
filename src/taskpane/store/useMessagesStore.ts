// Messages store (simplified React Query alternative)
// Mirrors assistant-frontend message caching pattern
import { create } from 'zustand'
import type { Message, MessageFeedback } from '../types'

interface MessagesState {
  messages: Message[]
  streamingMessageId: string | null
}

interface MessagesActions {
  addMessage: (message: Message) => void
  updateMessage: (id: string, updates: Partial<Message>) => void
  appendToMessage: (id: string, content: string) => void
  setStreamingMessageId: (id: string | null) => void
  addFeedback: (messageId: string, feedback: MessageFeedback) => void
  clearMessages: () => void
}

type MessagesStore = MessagesState & MessagesActions

export const useMessagesStore = create<MessagesStore>((set) => ({
  messages: [],
  streamingMessageId: null,

  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),

  updateMessage: (id, updates) =>
    set((state) => ({
      messages: state.messages.map((msg) =>
        msg.id === id ? { ...msg, ...updates } : msg
      ),
    })),

  appendToMessage: (id, content) =>
    set((state) => ({
      messages: state.messages.map((msg) =>
        msg.id === id ? { ...msg, content: msg.content + content } : msg
      ),
    })),

  setStreamingMessageId: (id) =>
    set({ streamingMessageId: id }),

  addFeedback: (messageId, feedback) =>
    set((state) => ({
      messages: state.messages.map((msg) =>
        msg.id === messageId
          ? { ...msg, feedback: [...(msg.feedback || []), feedback] }
          : msg
      ),
    })),

  clearMessages: () =>
    set({ messages: [], streamingMessageId: null }),
}))

// Selectors
export const useMessages = () =>
  useMessagesStore((state) => state.messages)

export const useStreamingMessageId = () =>
  useMessagesStore((state) => state.streamingMessageId)

export const useIsStreaming = () =>
  useMessagesStore((state) => state.streamingMessageId !== null)

export const useMessageById = (id: string) =>
  useMessagesStore((state) => state.messages.find((msg) => msg.id === id))
