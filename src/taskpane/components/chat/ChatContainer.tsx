// ChatContainer - Main chat layout (mirrors SessionContainer)
import { useEffect, useRef, useCallback } from 'react'
import { useChatMessages, useSessionUI, useScrollToBottom, useModals, useSocket } from '../../hooks'
import { useDialog } from '../../hooks/useDialog'
import { useSessionStore, useIsStreaming, useFullResponseModal, useMessagesStore, useIsSocketConnected, useDevToken, useHasDevToken } from '../../store'
import { useAuth, useGetAccessToken, AUTH_CONFIG } from '../../services/auth'
import { sessionsAPI } from '../../services/api'
import MessagesList from './MessagesList'
import MessageInput from './MessageInput'
import ScrollToBottomButton from './ScrollToBottomButton'
import MessageFeedbackDialog from './MessageFeedbackDialog'
import DevTokenInput from '../dev/DevTokenInput'
import { sendMockMessage } from '../../services/mockChat'

// Check if real API is configured
const isApiConfigured = AUTH_CONFIG.clientId && AUTH_CONFIG.domain

export default function ChatContainer() {
  const {
    messages,
    addMessage,
    updateMessage,
    appendToMessage,
    setStreamingMessageId,
    createUserMessage,
    createAssistantMessage,
    startNewChat,
  } = useChatMessages()

  const { inputValue, setInputValue, resetInput } = useSessionUI()
  const { closeFullResponseModal } = useModals()
  const setProcessing = useSessionStore((state) => state.setProcessing)
  const setCurrentSession = useSessionStore((state) => state.setCurrentSession)
  const currentSessionId = useSessionStore((state) => state.currentSessionId)
  const isProcessing = useSessionStore((state) => state.isProcessing)
  const isStreaming = useIsStreaming()
  const fullResponseModal = useFullResponseModal()
  const storeMessages = useMessagesStore((state) => state.messages)

  // Socket connection
  const { sendMessage: sendSocketMessage, joinSession } = useSocket()
  const isSocketConnected = useIsSocketConnected()

  // Dev token for bypassing auth
  const devToken = useDevToken()
  const hasDevToken = useHasDevToken()

  // Auth (only used when API is configured)
  const { isAuthenticated } = isApiConfigured ? useAuth() : { isAuthenticated: false }
  const { getAccessTokenSilently } = isApiConfigured ? useGetAccessToken() : { getAccessTokenSilently: async () => '' }

  const { scrollRef, isAtBottom, scrollToBottom, autoScrollDuringStreaming } =
    useScrollToBottom()

  const { openFullResponseDialog } = useDialog()

  const inputRef = useRef<HTMLDivElement>(null)

  // Watch for full response modal and open Office dialog
  useEffect(() => {
    if (fullResponseModal?.messageId) {
      const message = storeMessages.find((m) => m.id === fullResponseModal.messageId)
      if (message) {
        openFullResponseDialog(message.content)
        closeFullResponseModal()
      }
    }
  }, [fullResponseModal, storeMessages, openFullResponseDialog, closeFullResponseModal])

  // Scroll to bottom on initial load
  useEffect(() => {
    const timer = setTimeout(() => {
      scrollToBottom('auto')
    }, 100)
    return () => clearTimeout(timer)
  }, [scrollToBottom])

  // Auto-scroll during streaming
  useEffect(() => {
    if (isStreaming) {
      autoScrollDuringStreaming()
    }
  }, [isStreaming, messages, autoScrollDuringStreaming])

  /**
   * Get the token to use for API calls (dev token or auth token)
   */
  const getToken = useCallback(async (): Promise<string | null> => {
    // Prefer dev token if available
    if (devToken) return devToken

    // Otherwise try to get auth token
    if (isApiConfigured && isAuthenticated) {
      try {
        return await getAccessTokenSilently()
      } catch {
        return null
      }
    }
    return null
  }, [devToken, isAuthenticated, getAccessTokenSilently])

  /**
   * Create a new session via API
   */
  const createSession = useCallback(async (): Promise<string | null> => {
    const token = await getToken()
    if (!token) return null

    try {
      const response = await sessionsAPI(token).createSession()
      if (response.success && response.data) {
        const sessionId = response.data.id
        setCurrentSession(sessionId)
        return sessionId
      }
    } catch (error) {
      console.error('Failed to create session:', error)
    }
    return null
  }, [getToken, setCurrentSession])

  /**
   * Send message via real API (socket)
   */
  const sendViaSocket = useCallback(async (content: string, sessionId: string) => {
    // Add optimistic user message immediately for instant feedback
    const userMessage = createUserMessage(content)
    userMessage.sessionId = sessionId
    userMessage.isOptimistic = true
    addMessage(userMessage)

    // Send via socket - server will echo back but we'll deduplicate
    // AI response will stream via 'ai-message-*' events
    sendSocketMessage(sessionId, content, 'You', 'Y')
  }, [sendSocketMessage, createUserMessage, addMessage])

  /**
   * Send message via mock (fallback for development)
   */
  const sendViaMock = useCallback(async (content: string) => {
    // Add user message
    const userMessage = createUserMessage(content)
    addMessage(userMessage)

    // Create assistant message for streaming
    const assistantMessage = createAssistantMessage()
    addMessage(assistantMessage)
    setStreamingMessageId(assistantMessage.id)

    // Send to mock service and stream response
    try {
      await sendMockMessage(content, (chunk) => {
        appendToMessage(assistantMessage.id, chunk)
        autoScrollDuringStreaming()
      })

      // Mark streaming complete
      updateMessage(assistantMessage.id, { isStreaming: false })
    } catch (error) {
      console.error('Error streaming message:', error)
      updateMessage(assistantMessage.id, {
        isStreaming: false,
        content: 'Sorry, there was an error processing your request.',
      })
    } finally {
      setStreamingMessageId(null)
      setProcessing(false)
    }
  }, [createUserMessage, createAssistantMessage, addMessage, appendToMessage, updateMessage, setStreamingMessageId, setProcessing, autoScrollDuringStreaming])

  const handleSendMessage = async () => {
    const content = inputValue.trim()
    if (!content || isProcessing || isStreaming) return

    resetInput()

    // Scroll to bottom
    setTimeout(() => scrollToBottom('smooth'), 50)

    // Set processing state
    setProcessing(true)

    // Determine if we should use real API or mock
    // Use real API if we have a dev token OR if authenticated, AND socket is connected
    const useRealApi = (hasDevToken || (isApiConfigured && isAuthenticated)) && isSocketConnected

    if (useRealApi) {
      try {
        // Create session if needed
        let sessionId = currentSessionId
        if (!sessionId) {
          sessionId = await createSession()
          if (sessionId) {
            joinSession(sessionId)
          }
        }

        if (sessionId) {
          await sendViaSocket(content, sessionId)
        } else {
          // Fallback to mock if session creation failed
          await sendViaMock(content)
        }
      } catch (error) {
        console.error('Error sending message via API:', error)
        // Fallback to mock on error
        await sendViaMock(content)
      }
    } else {
      // Use mock for development
      await sendViaMock(content)
    }
  }

  const handleKeyDown = (_e: React.KeyboardEvent<HTMLDivElement>) => {
    // Enter to send is now handled internally by MessageInput
    // This handler is for any additional key handling if needed
  }

  return (
    <div className="flex flex-col h-full bg-[#f5f7fa]">
      {/* Top bar with Dev Token and New Chat button */}
      <div className="flex justify-between items-center px-4 py-2 shrink-0">
        {/* Dev token input (only shown when auth is not configured) */}
        {!isApiConfigured && <DevTokenInput />}
        {isApiConfigured && <div />}

        <button
          onClick={startNewChat}
          className="text-gray-500 hover:text-gray-700 text-xs font-medium transition-colors"
        >
          + New Chat
        </button>
      </div>

      {/* Messages area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 pb-4 relative"
      >
        <MessagesList messages={messages} />

        {/* Scroll to bottom button */}
        {!isAtBottom && (
          <ScrollToBottomButton onClick={() => scrollToBottom('smooth')} />
        )}
      </div>

      {/* Input area */}
      <div className="shrink-0 px-4 pb-4">
        <MessageInput
          ref={inputRef}
          value={inputValue}
          onChange={setInputValue}
          onSend={handleSendMessage}
          onKeyDown={handleKeyDown}
          disabled={isProcessing || isStreaming}
          placeholder={
            messages.length === 0
              ? 'Ask a tax question...'
              : 'Reply to Marble...'
          }
        />

        {/* Disclaimer */}
        <p className="text-[11px] text-gray-500 text-center mt-2">
          Marble is in Preview and may make mistakes. We{' '}
          <a
            href="https://marble.ai/data-and-privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#3b82f6] underline"
          >
            respect &amp; protect
          </a>{' '}
          your data.
        </p>
      </div>

      {/* Feedback dialog */}
      <MessageFeedbackDialog />
    </div>
  )
}
