import create from 'zustand'
import { persist } from 'zustand/middleware'

export interface AuthState {
  user: {
    id: string
    name: string
    role: string
    roleId: string
  } | null
  isAuthenticated: boolean
  role: string | null
  login: (token: string, user: { id: string; name: string; role: string; roleId: string }) => void
  logout: () => void
  initialize: () => void
}

const useAuth = create(
  persist<AuthState>(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      role: null,
      login: (token: string, user: { id: string; name: string; role: string; roleId: string }) => {
        // Store JWT token as httpOnly cookie handled by axios interceptor
        // Save user info in Zustand state
        set({ user, isAuthenticated: true, role: user.role })
        // TODO: In production, also send token via axios header
      },
      logout: () => {
        set({ user: null, isAuthenticated: false, role: null })
        // Clear any stored tokens
      },
      initialize: () => {
        // Try to restore auth state from persisted store
        // In production, would decode JWT and verify with backend
      },
    }),

    // Persist to localStorage (but token should be httpOnly cookie in production)
    {
      name: 'studio-auth',
      // Only persist user info, not the token
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        role: state.role,
      }),
    }
  )
)

export default useAuth