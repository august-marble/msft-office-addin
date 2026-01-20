// DevTokenInput - Dev-only component for injecting auth tokens
// Allows testing with real API without Auth0 login flow
import { useState } from 'react'
import { useDevTokenStore, useHasDevToken } from '../../store'

interface DevTokenInputProps {
  onTokenSet?: () => void
}

export default function DevTokenInput({ onTokenSet }: DevTokenInputProps) {
  const [inputValue, setInputValue] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)
  const { setToken, clearToken } = useDevTokenStore()
  const hasToken = useHasDevToken()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const token = inputValue.trim()
    if (token) {
      setToken(token)
      setInputValue('')
      setIsExpanded(false)
      onTokenSet?.()
    }
  }

  const handleClear = () => {
    clearToken()
    setInputValue('')
  }

  if (!isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
        title="Dev: Inject auth token"
      >
        {hasToken ? '🔑 Token set' : '🔧 Dev token'}
      </button>
    )
  }

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-amber-800">
          🔧 Dev Mode: Inject Auth Token
        </span>
        <button
          onClick={() => setIsExpanded(false)}
          className="text-amber-600 hover:text-amber-800 text-xs"
        >
          ✕
        </button>
      </div>

      <p className="text-xs text-amber-700 mb-2">
        Paste a token from assistant-frontend (DevTools → Application → Local Storage → look for auth token, or Network tab → copy Authorization header value without "Bearer ").
      </p>

      <form onSubmit={handleSubmit} className="space-y-2">
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Paste JWT token here..."
          className="w-full text-xs p-2 border border-amber-300 rounded bg-white resize-none h-16 font-mono"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="flex-1 text-xs py-1.5 px-3 bg-amber-600 text-white rounded hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Set Token
          </button>
          {hasToken && (
            <button
              type="button"
              onClick={handleClear}
              className="text-xs py-1.5 px-3 border border-amber-300 text-amber-700 rounded hover:bg-amber-100"
            >
              Clear
            </button>
          )}
        </div>
      </form>

      {hasToken && (
        <p className="text-xs text-green-700 mt-2">
          ✓ Token is set. Messages will use real API.
        </p>
      )}
    </div>
  )
}
