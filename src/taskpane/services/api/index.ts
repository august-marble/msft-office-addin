// API SDK client (mirrors assistant-frontend/src/services/sdk/index.tsx)
import { getEnv } from '../../config/env'
import type { Message, Session } from '../../types'

// API Response wrapper
interface APIResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// Error with status code
class APIError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message)
    this.name = 'APIError'
  }
}

/**
 * Make an API request with auth token
 */
async function apiRequest<T>(
  endpoint: string,
  token: string,
  options?: RequestInit
): Promise<APIResponse<T>> {
  const { apiBaseUrl } = getEnv()
  const url = `${apiBaseUrl}${endpoint}`

  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options?.headers,
    },
    credentials: 'include',
  }

  try {
    const response = await fetch(url, config)

    // Handle auth errors
    if (response.status === 401) {
      throw new APIError('Unauthorized - please sign in again', 401)
    }

    // Handle server errors
    if (response.status >= 500) {
      throw new APIError('Service temporarily unavailable', response.status)
    }

    // Parse response
    const data = await response.json()

    if (!response.ok) {
      throw new APIError(data.message || 'Request failed', response.status)
    }

    // The API returns { success: true, data: { ... } }, so unwrap it
    // to avoid double nesting
    if (data.success && data.data) {
      return { success: true, data: data.data }
    }

    return { success: true, data }
  } catch (error) {
    if (error instanceof APIError) {
      throw error
    }

    // Network error
    throw new APIError(
      error instanceof Error ? error.message : 'Unable to connect to server',
      0
    )
  }
}

// Session API types
interface CreateSessionRequest {
  workspaceId?: string
  documentIds?: string[]
  initialPrompt?: string
}

interface UpdateSessionRequest {
  title?: string
}

interface UserSessionsResponse {
  standaloneSessions: Session[]
  workspaceSessions: Array<{
    workspace: { id: string; name: string }
    sessions: Session[]
  }>
}

/**
 * Sessions API
 */
export function sessionsAPI(token: string) {
  return {
    /**
     * Get all sessions for the current user
     */
    getUserSessions: () =>
      apiRequest<UserSessionsResponse>('/sessions/user', token),

    /**
     * Get a single session
     */
    getSession: (sessionId: string) =>
      apiRequest<Session>(`/sessions/${sessionId}`, token),

    /**
     * Create a new session
     */
    createSession: (data?: CreateSessionRequest) =>
      apiRequest<Session>('/sessions', token, {
        method: 'POST',
        body: JSON.stringify(data || {}),
      }),

    /**
     * Update a session
     */
    updateSession: (sessionId: string, data: UpdateSessionRequest) =>
      apiRequest<Session>(`/sessions/${sessionId}`, token, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),

    /**
     * Delete a session
     */
    deleteSession: (sessionId: string) =>
      apiRequest<void>(`/sessions/${sessionId}`, token, {
        method: 'DELETE',
      }),
  }
}

/**
 * Messages API
 */
export function messagesAPI(token: string) {
  return {
    /**
     * Get messages for a session
     */
    getMessages: (sessionId: string) =>
      apiRequest<Message[]>(`/sessions/${sessionId}/messages`, token),

    /**
     * Add feedback to a message
     */
    addFeedback: (
      messageId: string,
      feedback: { type: 'UP' | 'DOWN'; feedbackText?: string; feedbackCategories?: string[] }
    ) =>
      apiRequest<void>(`/messages/${messageId}/feedback`, token, {
        method: 'POST',
        body: JSON.stringify(feedback),
      }),

    /**
     * Remove feedback from a message
     */
    removeFeedback: (messageId: string) =>
      apiRequest<void>(`/messages/${messageId}/feedback`, token, {
        method: 'DELETE',
      }),
  }
}

/**
 * User API
 */
export function userAPI(token: string) {
  return {
    /**
     * Get current user details
     */
    getMe: () =>
      apiRequest<{
        user: {
          id: string
          name: string
          email: string
          avatar?: string
        }
      }>('/auth/me', token),
  }
}

export { APIError }
