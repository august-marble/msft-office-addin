// Re-export all auth hooks from index
export {
  useAuth,
  useAuthClaims,
  useGetAccessToken,
  useIsEmailVerified,
  useExternalAuthUserId,
  useLogout,
  useLogin,
} from './index'

// Role check hooks
import { useAuthClaims } from './index'
import { hasAuthRole, SystemRole } from './types'

export function useIsSystemAdmin(): boolean {
  const claims = useAuthClaims()
  return hasAuthRole(claims?.['https://marble.ai/roles'] ?? [], SystemRole.SystemAdmin)
}

export function useUserRoles(): string[] {
  const claims = useAuthClaims()
  return claims?.['https://marble.ai/roles'] ?? []
}
