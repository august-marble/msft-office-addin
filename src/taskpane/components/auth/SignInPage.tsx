import { useState, type FormEvent } from 'react'
import { useLogin } from '../../services/auth'
import { useDevTokenStore, useHasDevToken } from '../../store'

export default function SignInPage() {
  const { login, loginWithGoogle } = useLogin()
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showDevToken, setShowDevToken] = useState(false)
  const [devTokenInput, setDevTokenInput] = useState('')
  const { setToken } = useDevTokenStore()
  const hasDevToken = useHasDevToken()

  const handleGoogleSignIn = async () => {
    setIsLoading(true)
    try {
      await loginWithGoogle()
    } catch (error) {
      console.error('Google sign in failed:', error)
      setIsLoading(false)
    }
  }

  const handleEmailSignIn = async (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return

    setIsLoading(true)
    try {
      await login({ login_hint: email })
    } catch (error) {
      console.error('Email sign in failed:', error)
      setIsLoading(false)
    }
  }

  const handleDevTokenSubmit = (e: FormEvent) => {
    e.preventDefault()
    const token = devTokenInput.trim()
    if (token) {
      setToken(token)
      setDevTokenInput('')
      // Page will re-render and App.tsx should now show ChatContainer
      // because hasDevToken will be true
      window.location.reload()
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f7fa] flex flex-col">
      {/* Header */}
      <div className="h-[50px] bg-[#1a1f36] flex items-center px-5">
        <span className="text-white text-sm font-bold tracking-wide uppercase">
          Marble Tax Research
        </span>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-16">
          <div className="w-9 h-9 rounded-full border-2 border-[#1a1f36]" />
          <span className="text-2xl font-light text-[#1a1f36]">marble</span>
        </div>

        {/* Welcome */}
        <h1 className="text-3xl font-semibold text-[#1a1f36] mb-10">
          Welcome back
        </h1>

        {/* Sign in options */}
        <div className="w-full max-w-[254px] space-y-6">
          {/* Google Sign In */}
          <button
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full flex items-center justify-between px-4 py-3 border border-gray-300 rounded-full bg-white hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span className="text-sm text-gray-700">Sign In with Google</span>
            </div>
            <svg
              className="w-4 h-4 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-300" />
            <span className="text-sm text-gray-500">or</span>
            <div className="flex-1 h-px bg-gray-300" />
          </div>

          {/* Email Sign In */}
          <form onSubmit={handleEmailSignIn} className="space-y-4">
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2">
                <svg
                  className="w-5 h-5 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"
                  />
                </svg>
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#4472C4] focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || !email.trim()}
              className="mx-auto flex items-center gap-2 px-6 py-3 bg-[#1a1f36] text-white rounded-full hover:bg-[#2a3046] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="text-sm font-medium">Sign In</span>
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </svg>
            </button>
          </form>
        </div>

        {/* Footer links */}
        <div className="mt-12 text-center text-xs text-gray-500 space-y-2">
          <p>
            By signing in, you agree to our{' '}
            <a
              href="https://marble.ai/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#3b82f6] underline"
            >
              Terms of Service
            </a>{' '}
            and{' '}
            <a
              href="https://marble.ai/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#3b82f6] underline"
            >
              Privacy Policy
            </a>
          </p>
          <p>
            Don't have an account?{' '}
            <button
              onClick={() => login()}
              className="text-[#3b82f6] underline"
            >
              Sign up
            </button>
          </p>
        </div>

        {/* Dev token section */}
        <div className="mt-8 w-full max-w-[300px]">
          {!showDevToken ? (
            <button
              onClick={() => setShowDevToken(true)}
              className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
            >
              {hasDevToken ? '🔑 Dev token set' : '🔧 Use dev token'}
            </button>
          ) : (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-amber-800">
                  Dev Mode: Inject Auth Token
                </span>
                <button
                  onClick={() => setShowDevToken(false)}
                  className="text-amber-600 hover:text-amber-800 text-xs"
                >
                  ✕
                </button>
              </div>
              <p className="text-xs text-amber-700 mb-2">
                Get token from assistant-frontend: DevTools → Network → copy Authorization header (without "Bearer ").
              </p>
              <form onSubmit={handleDevTokenSubmit} className="space-y-2">
                <textarea
                  value={devTokenInput}
                  onChange={(e) => setDevTokenInput(e.target.value)}
                  placeholder="Paste JWT token here..."
                  className="w-full text-xs p-2 border border-amber-300 rounded bg-white resize-none h-16 font-mono"
                />
                <button
                  type="submit"
                  disabled={!devTokenInput.trim()}
                  className="w-full text-xs py-1.5 px-3 bg-amber-600 text-white rounded hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Set Token & Continue
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
