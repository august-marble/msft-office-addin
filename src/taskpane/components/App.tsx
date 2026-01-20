// App.tsx - Main app component with auth routing
import { AuthProvider, useAuth, AUTH_CONFIG } from '../services/auth'
import { useHasDevToken } from '../store'
import SignInPage from './auth/SignInPage'
import { ChatContainer } from './chat'

// Check if Auth0 is configured
const isAuthConfigured = AUTH_CONFIG.clientId && AUTH_CONFIG.domain

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth()
  const hasDevToken = useHasDevToken()

  // If dev token is set, bypass auth entirely
  if (hasDevToken) {
    return <ChatContainer />
  }

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-[#f5f7fa]">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-9 h-9 rounded-full border-2 border-[#1a1f36]" />
          <span className="text-2xl font-light text-[#1a1f36]">marble</span>
        </div>
        <div className="w-8 h-8 border-2 border-[#1a1f36] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  // Show sign in page if not authenticated
  if (!isAuthenticated) {
    return <SignInPage />
  }

  // Show chat interface if authenticated
  return <ChatContainer />
}

// Development mode: Skip auth entirely when not configured
function AppWithoutAuth() {
  return <ChatContainer />
}

export default function App() {
  // If Auth0 is not configured, skip auth for development
  if (!isAuthConfigured) {
    return <AppWithoutAuth />
  }

  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
