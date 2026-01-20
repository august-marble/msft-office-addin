// Environment configuration
// These are injected by webpack DefinePlugin at build time

declare const API_BASE_URL: string
declare const SOCKET_URL: string

export const env = {
  // API base URL for REST endpoints
  apiBaseUrl: typeof API_BASE_URL !== 'undefined' ? API_BASE_URL : 'https://api.marble.ai',

  // Socket.IO URL for real-time streaming
  socketUrl: typeof SOCKET_URL !== 'undefined' ? SOCKET_URL : 'https://api.marble.ai',
}

export function getEnv() {
  return env
}
