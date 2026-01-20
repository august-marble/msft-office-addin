// Socket connection and event handling hook
// Mirrors assistant-frontend/src/hooks/useSocket.ts
import { useEffect, useCallback, useRef } from 'react'
import { socketClient } from '../utils/socket'
import { useSocketStore, useMessagesStore, useSessionStore, useDevToken } from '../store'
import { useGetAccessToken, useAuth, AUTH_CONFIG } from '../services/auth'
import type { Message } from '../types'

// Check if Auth0 is configured
const isAuthConfigured = AUTH_CONFIG.clientId && AUTH_CONFIG.domain

/**
 * Hook to manage socket connection and message streaming
 */
export function useSocket() {
  // Only use auth hooks if Auth0 is configured
  const { isAuthenticated } = isAuthConfigured ? useAuth() : { isAuthenticated: false }
  const { getAccessTokenSilently } = isAuthConfigured ? useGetAccessToken() : { getAccessTokenSilently: async () => '' }

  // Dev token for bypassing auth
  const devToken = useDevToken()

  const setStatus = useSocketStore((s) => s.setStatus)
  const setJoinedSession = useSocketStore((s) => s.setJoinedSession)
  const joinedSessionId = useSocketStore((s) => s.joinedSessionId)

  const addMessage = useMessagesStore((s) => s.addMessage)
  const updateMessage = useMessagesStore((s) => s.updateMessage)
  const setStreamingMessageId = useMessagesStore((s) => s.setStreamingMessageId)

  const setProcessing = useSessionStore((s) => s.setProcessing)
  const currentSessionId = useSessionStore((s) => s.currentSessionId)

  // Track if we've set up listeners to avoid duplicates
  const listenersSetup = useRef(false)

  /**
   * Connect to socket server
   */
  const connect = useCallback(async () => {
    // Use dev token if available, otherwise require auth
    const tokenToUse = devToken || (isAuthenticated ? await getAccessTokenSilently().catch(() => null) : null)

    if (!tokenToUse) {
      return
    }

    try {
      setStatus('connecting')
      const socket = socketClient.connect(tokenToUse)

      // Set up connection event handlers on the socket directly
      socket.on('connect', () => {
        setStatus('connected')
      })

      socket.on('disconnect', () => {
        setStatus('disconnected')
      })

      socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error.message)
        setStatus('error', error.message)
      })
    } catch (error) {
      console.error('Socket connection failed:', error)
      setStatus('error', error instanceof Error ? error.message : 'Connection failed')
    }
  }, [devToken, isAuthenticated, getAccessTokenSilently, setStatus])

  /**
   * Disconnect from socket server
   */
  const disconnect = useCallback(() => {
    socketClient.disconnect()
    setStatus('disconnected')
    setJoinedSession(null)
    listenersSetup.current = false
  }, [setStatus, setJoinedSession])

  /**
   * Join a session room to receive messages
   */
  const joinSession = useCallback((sessionId: string) => {
    if (!socketClient.isConnected()) {
      return
    }

    // Leave current session first
    if (joinedSessionId && joinedSessionId !== sessionId) {
      socketClient.emit('leave-session', { sessionId: joinedSessionId })
    }

    socketClient.emit('join-session', { sessionId })
    setJoinedSession(sessionId)
  }, [joinedSessionId, setJoinedSession])

  /**
   * Leave current session
   */
  const leaveSession = useCallback(() => {
    if (joinedSessionId && socketClient.isConnected()) {
      socketClient.emit('leave-session', { sessionId: joinedSessionId })
      setJoinedSession(null)
    }
  }, [joinedSessionId, setJoinedSession])

  /**
   * Send a message via socket
   */
  const sendMessage = useCallback((
    sessionId: string,
    content: string,
    authorName: string,
    authorAvatar: string
  ) => {
    if (!socketClient.isConnected()) {
      throw new Error('Socket not connected')
    }

    const tempId = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    socketClient.emit('send-message', {
      sessionId,
      message: {
        content: content.trim(),
        authorName,
        authorAvatar,
        type: 'user',
      },
      tempId,
    })

    return tempId
  }, [])

  /**
   * Set up socket event listeners for messages
   * Called after socket is created (doesn't need to wait for connection)
   */
  const setupMessageListeners = useCallback(() => {
    if (listenersSetup.current) {
      return
    }

    const socket = socketClient.getSocket()
    if (!socket) {
      return
    }

    listenersSetup.current = true

    // Message processing state
    socket.on('message-processing', ({ isProcessing, user }: { isProcessing: boolean; user?: string }) => {
      setProcessing(isProcessing, user)
    })

    // AI message streaming events
    socket.on('ai-message-start', ({ messageId, sessionId, createdAt }: { messageId: string; sessionId: string; createdAt: string }) => {
      // Create streaming message placeholder
      const streamingMessage: Message = {
        id: messageId,
        sessionId,
        type: 'assistant',
        content: '',
        authorName: 'Marble',
        authorAvatar: 'M',
        createdAt,
        isStreaming: true,
      }

      addMessage(streamingMessage)
      setStreamingMessageId(messageId)
      setProcessing(false)
    })

    socket.on('ai-message-chunk', ({ messageId, accumulatedContent }: { messageId: string; accumulatedContent: string }) => {
      updateMessage(messageId, { content: accumulatedContent })
    })

    socket.on('ai-message-complete', ({ messageId, finalContent }: { messageId: string; finalContent: string }) => {
      updateMessage(messageId, {
        content: finalContent,
        isStreaming: false,
      })
      setStreamingMessageId(null)
    })

    socket.on('ai-message-references-processing', ({ messageId }: { messageId: string }) => {
      updateMessage(messageId, { isProcessingReferences: true })
    })

    socket.on('ai-message-references-complete', ({ messageId, references }: { messageId: string; references: unknown }) => {
      updateMessage(messageId, {
        isProcessingReferences: false,
        references: references ? { citations: [], ...(references as object) } : null,
      })
    })

    socket.on('ai-message-error', ({ messageId, error }: { messageId: string; error: string }) => {
      console.error('AI message error:', error)
      updateMessage(messageId, {
        content: `Error: ${error}`,
        isStreaming: false,
      })
      setStreamingMessageId(null)
      setProcessing(false)
    })

    // New message from server (includes our own messages and others in multi-user sessions)
    socket.on('new-message', (message: Message) => {
      // Normalize type to lowercase (server sends 'USER'/'ASSISTANT', we expect 'user'/'assistant')
      const normalizedMessage = {
        ...message,
        type: (message.type as string).toLowerCase() as 'user' | 'assistant',
      }
      addMessage(normalizedMessage)
    })

  }, [addMessage, updateMessage, setStreamingMessageId, setProcessing])

  // Auto-connect when authenticated or dev token is available
  useEffect(() => {
    if (isAuthenticated || devToken) {
      connect().then(() => {
        // Set up message listeners after socket is created
        setupMessageListeners()
      })
    }

    return () => {
      disconnect()
    }
  }, [isAuthenticated, devToken, connect, disconnect, setupMessageListeners])

  // Auto-join session when currentSessionId changes
  useEffect(() => {
    if (currentSessionId && socketClient.isConnected()) {
      joinSession(currentSessionId)
    }
  }, [currentSessionId, joinSession])

  return {
    connect,
    disconnect,
    joinSession,
    leaveSession,
    sendMessage,
    isConnected: socketClient.isConnected,
  }
}
