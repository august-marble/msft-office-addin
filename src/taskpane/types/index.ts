// Chat Message Types (mirroring assistant-frontend)
export type MessageType = 'user' | 'assistant'
export type FeedbackType = 'UP' | 'DOWN'

export interface MessageFeedback {
  type: FeedbackType
  feedbackText?: string
  feedbackCategories?: string[]
}

export interface ReferencesData {
  citations: Reference[]
  isProcessing?: boolean
}

export interface Reference {
  id: string
  title: string
  citation: string
  excerpt?: string
  url?: string
}

export interface Message {
  id: string
  sessionId: string
  type: MessageType
  content: string
  authorName: string
  authorAvatar?: string
  createdAt: string
  isStreaming?: boolean
  isProcessingReferences?: boolean
  references?: ReferencesData | null
  feedback?: MessageFeedback[]
  isOptimistic?: boolean // For optimistic UI updates before server confirmation
}

// Session Types
export interface Session {
  id: string
  title?: string
  createdAt: string
  updatedAt: string
}

// Dialog Message (for Office.js dialog communication)
export interface DialogMessage {
  action: string
  payload?: unknown
}
