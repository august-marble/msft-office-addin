// Socket.IO client singleton (mirrors assistant-frontend/src/utils/socket.ts)
import { io, type Socket } from 'socket.io-client'
import { getEnv } from '../config/env'

// Socket events emitted by the client
export type ClientSocketEvents = {
  'join-session': { sessionId: string }
  'leave-session': { sessionId: string }
  'send-message': {
    sessionId: string
    message: {
      content: string
      modelUsed?: string
      researchMode?: boolean
      authorName: string
      authorAvatar: string
      type: 'user'
    }
    tempId: string
  }
}

// Socket events received from the server
export type ServerSocketEvents = {
  connect: void
  disconnect: void
  connect_error: Error
  'new-message': Message
  'session-updated': { sessionId: string; [key: string]: unknown }
  'ai-message-start': {
    createdAt: string
    messageId: string
    sessionId: string
  }
  'ai-message-chunk': {
    messageId: string
    content: string
    accumulatedContent: string
  }
  'ai-message-complete': {
    messageId: string
    finalContent: string
  }
  'ai-message-references-processing': {
    messageId: string
  }
  'ai-message-references-complete': {
    messageId: string
    references: ReferencesData | null
  }
  'ai-message-error': {
    messageId: string
    error: string
  }
  'message-processing': {
    isProcessing: boolean
    user?: string
  }
}

// Message type
interface Message {
  id: string
  sessionId: string
  type: 'user' | 'assistant'
  content: string
  authorId?: string
  authorName: string
  authorAvatar: string
  createdAt: string
  modelUsed?: string
  isStreaming?: boolean
  references?: ReferencesData | null
}

// References data type
interface ReferencesData {
  sections?: Array<{
    title: string
    items: Array<{
      title: string
      url?: string
      snippet?: string
    }>
  }>
}

class SocketClient {
  private socket: Socket | null = null
  private token: string | null = null

  /**
   * Connect to Socket.IO server with auth token
   */
  connect(token: string): Socket {
    if (this.socket?.connected && this.token === token) {
      return this.socket
    }

    // Disconnect existing socket if token changed
    if (this.socket) {
      this.disconnect()
    }

    this.token = token
    const { socketUrl } = getEnv()

    this.socket = io(socketUrl, {
      path: '/api/socket.io',
      auth: { token },
      transports: ['websocket', 'polling'],
      timeout: 10000,
      reconnection: true,
      reconnectionDelay: 2000,
      reconnectionAttempts: 5,
    })

    return this.socket
  }

  /**
   * Disconnect from Socket.IO server
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.removeAllListeners()
      this.socket.disconnect()
      this.socket = null
      this.token = null
    }
  }

  /**
   * Get the current socket instance
   */
  getSocket(): Socket | null {
    return this.socket
  }

  /**
   * Check if socket is connected
   */
  isConnected(): boolean {
    return this.socket?.connected ?? false
  }

  /**
   * Emit an event to the server
   */
  emit<K extends keyof ClientSocketEvents>(
    event: K,
    data: ClientSocketEvents[K]
  ): void {
    if (!this.socket) {
      console.error('[Socket] Cannot emit - not connected')
      return
    }
    this.socket.emit(event, data)
  }

  /**
   * Listen for an event from the server
   */
  on<K extends keyof ServerSocketEvents>(
    event: K,
    callback: (data: ServerSocketEvents[K]) => void
  ): void {
    if (!this.socket) {
      console.error('[Socket] Cannot listen - not connected')
      return
    }
    this.socket.on(event as string, callback as (...args: unknown[]) => void)
  }

  /**
   * Remove a listener for an event
   */
  off<K extends keyof ServerSocketEvents>(
    event: K,
    callback?: (data: ServerSocketEvents[K]) => void
  ): void {
    if (!this.socket) return
    if (callback) {
      this.socket.off(event as string, callback as (...args: unknown[]) => void)
    } else {
      this.socket.off(event as string)
    }
  }
}

// Export singleton instance
export const socketClient = new SocketClient()
