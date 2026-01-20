// Auth types mirroring assistant-frontend

export interface Auth0TokenClaims {
  iss: string
  sub: string
  aud: string | string[]
  iat: number
  exp: number
  azp: string
  scope: string
  'https://marble.ai/roles'?: string[]
  'https://marble.ai/email'?: string
  'https://marble.ai/userId'?: string
}

export enum SystemRole {
  SystemAdmin = 'system_admin',
  User = 'user',
}

export interface AuthConfig {
  clientId: string
  domain: string
  audience: string
}

export function hasAuthRole(roles: string[], role: SystemRole): boolean {
  return roles.includes(role)
}
