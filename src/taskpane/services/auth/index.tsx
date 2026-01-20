// Auth provider mirroring assistant-frontend /src/services/auth/index.tsx
import {
  Auth0Provider,
  type AuthorizationParams,
  useAuth0,
} from '@auth0/auth0-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Auth0TokenClaims } from './types'

// offline_access is required to get a refresh token
const OAUTH_SCOPES = 'openid profile email offline_access'

// Auth0 configuration - set via webpack DefinePlugin or runtime config
// These will be replaced at build time by webpack
// Variable names mirror assistant-frontend for env file compatibility
declare const AUTH0_AUD: string
declare const AUTH0_CLIENT_ID: string
declare const AUTH0_DOMAIN: string

const AUTH_CONFIG = {
  clientId: typeof AUTH0_CLIENT_ID !== 'undefined' ? AUTH0_CLIENT_ID : '',
  domain: typeof AUTH0_DOMAIN !== 'undefined' ? AUTH0_DOMAIN : '',
  audience: typeof AUTH0_AUD !== 'undefined' ? AUTH0_AUD : '',
}

// Store for accessing auth outside React tree
const store: { getAccessTokenSilently: (() => Promise<string>) | null } = {
  getAccessTokenSilently: null,
}

/**
 * Hook to get access token with silent refresh + redirect fallback
 */
export function useGetAccessToken() {
  const {
    getAccessTokenSilently: getAccessTokenSilentlyAuth0,
    loginWithRedirect,
    isAuthenticated,
  } = useAuth0()

  const getAccessTokenSilently = useCallback(async () => {
    if (!isAuthenticated) {
      throw new Error('Not authenticated.')
    }

    try {
      const token = await getAccessTokenSilentlyAuth0()
      return token
    } catch (e: unknown) {
      const error = e as { error?: string }
      if (
        error?.error === 'missing_refresh_token' ||
        error?.error === 'invalid_grant'
      ) {
        await loginWithRedirect({
          authorizationParams: {
            redirect_uri: window.location.origin,
            scope: OAUTH_SCOPES,
          },
        })
      }
      throw e
    }
  }, [getAccessTokenSilentlyAuth0, loginWithRedirect, isAuthenticated])

  return { getAccessTokenSilently }
}

/**
 * Basic auth state hook
 */
export function useAuth() {
  const { isAuthenticated, isLoading, user } = useAuth0()

  return {
    isAuthenticated,
    isLoading,
    user,
  }
}

/**
 * Returns the claims associated with the authenticated user.
 */
export function useAuthClaims(): Auth0TokenClaims | null {
  const { claims } = useContext(InternalAuthContext)
  return claims
}

/**
 * Check if user's email is verified
 */
export function useIsEmailVerified() {
  const { user } = useAuth0()
  return user?.email_verified ?? false
}

/**
 * Returns the Auth0 user id
 */
export function useExternalAuthUserId() {
  const { user } = useAuth0()
  return user?.sub ?? null
}

/**
 * Logout hook
 */
export function useLogout() {
  const { logout: logoutAuth0 } = useAuth0()

  const logout = useCallback(
    (...args: Parameters<typeof logoutAuth0>) => {
      logoutAuth0(...args)
    },
    [logoutAuth0]
  )

  return { logout }
}

/**
 * Login hook with configurable authorization params
 */
export function useLogin() {
  const { loginWithRedirect } = useAuth0()

  const login = useCallback(
    async (authorizationParams?: AuthorizationParams) => {
      await loginWithRedirect({
        authorizationParams: {
          redirect_uri: window.location.origin,
          scope: OAUTH_SCOPES,
          ...authorizationParams,
        },
      })
    },
    [loginWithRedirect]
  )

  const loginWithGoogle = useCallback(async () => {
    await login({ connection: 'google-oauth2' })
  }, [login])

  return { login, loginWithGoogle }
}

/**
 * Refresh access token if needed (for use outside React)
 */
export async function refreshAccessTokenIfNeeded() {
  try {
    await store.getAccessTokenSilently?.()
  } catch {
    // Expected if the user is not authenticated.
  }
}

/**
 * Patches global fetch to inject auth token into requests
 * This ensures all fetch calls to same origin include the auth header
 */
export function patchFetchWithAuth() {
  const _fetch = globalThis.fetch

  globalThis.fetch = async (input, init) => {
    const url = input instanceof Request ? new URL(input.url) : new URL(input)
    const headers = new Headers(
      input instanceof Request ? input.headers : init?.headers
    )
    if (
      url?.origin === window.location.origin &&
      !headers.has('Authorization')
    ) {
      // Inject the access token into the request headers
      const token = await store.getAccessTokenSilently?.().catch(() => null)
      if (token) {
        headers.set('Authorization', `Bearer ${token}`)
        return _fetch(input, { ...init, headers })
      }
    }
    return _fetch(input, init)
  }

  // Return function to unpatch (for testing)
  return () => {
    globalThis.fetch = _fetch
  }
}

// Internal context for auth claims
const InternalAuthContext = createContext<{ claims: Auth0TokenClaims | null }>({
  claims: null,
})

/**
 * Internal provider that extracts claims from token
 */
const InternalAuthProvider = ({ children }: { children: ReactNode }) => {
  const { getAccessTokenSilently } = useGetAccessToken()
  const { isAuthenticated } = useAuth0()
  const [claims, setClaims] = useState<Auth0TokenClaims | null>(null)

  useEffect(() => {
    if (!isAuthenticated) return

    getAccessTokenSilently()
      .then((token) => {
        try {
          const bClaims = token.split('.')[1]
          const decodedClaims = JSON.parse(atob(bClaims)) as Auth0TokenClaims
          setClaims(decodedClaims)
        } catch (error) {
          console.error('Failed to decode auth token claims', error)
        }
      })
      .catch((error) => {
        console.error('Failed to get access token', error)
      })
  }, [getAccessTokenSilently, isAuthenticated])

  useEffect(() => {
    // Store reference for use outside React tree
    store.getAccessTokenSilently = getAccessTokenSilently
  }, [getAccessTokenSilently])

  const value = useMemo(() => ({ claims }), [claims])

  return (
    <InternalAuthContext.Provider value={value}>
      {children}
    </InternalAuthContext.Provider>
  )
}

/**
 * Main Auth Provider - wraps app with Auth0
 */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [origin, setOrigin] = useState('')

  useEffect(() => {
    // Force clientside
    setOrigin(window.location.origin)
  }, [])

  const authorizationParams: AuthorizationParams = useMemo(
    () => ({
      audience: AUTH_CONFIG.audience,
      redirect_uri: origin,
      scope: OAUTH_SCOPES,
    }),
    [origin]
  )

  // Don't render until we have origin (SSR safety)
  if (!origin) {
    return null
  }

  return (
    <Auth0Provider
      authorizationParams={authorizationParams}
      clientId={AUTH_CONFIG.clientId}
      domain={AUTH_CONFIG.domain}
    >
      <InternalAuthProvider>{children}</InternalAuthProvider>
    </Auth0Provider>
  )
}

export { AUTH_CONFIG }
