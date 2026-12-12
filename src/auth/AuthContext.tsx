import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import { api, TOKEN_KEY } from '../lib/api'

export type Role = 'admin' | 'staff'

export interface AuthUser {
  id: string
  name: string
  email: string
  picture: string
  role: Role
  username?: string
}

export interface LoginConfig {
  googleEnabled: boolean
  devLoginEnabled: boolean
  passwordLoginEnabled: boolean
}

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  config: LoginConfig | null
  loginWithPassword: (username: string, password: string) => Promise<void>
  loginWithGoogle: (credential: string) => Promise<void>
  devLogin: () => Promise<void>
  logout: () => void
  isAdmin: boolean
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [config, setConfig] = useState<LoginConfig | null>(null)

  useEffect(() => {
    let active = true
    const token = localStorage.getItem(TOKEN_KEY)

    const load = async () => {
      try {
        const { data } = await api.get<LoginConfig>('/auth/config')
        if (active) setConfig(data)
      } catch {
        if (active)
          setConfig({ googleEnabled: false, devLoginEnabled: false, passwordLoginEnabled: true })
      }

      if (token) {
        try {
          const { data } = await api.get<AuthUser>('/auth/me')
          if (active) setUser(data)
        } catch {
          localStorage.removeItem(TOKEN_KEY)
        }
      }
      if (active) setLoading(false)
    }

    load()
    const onUnauthorized = () => setUser(null)
    window.addEventListener('svo:unauthorized', onUnauthorized)
    return () => {
      active = false
      window.removeEventListener('svo:unauthorized', onUnauthorized)
    }
  }, [])

  const finalize = useCallback((data: { token: string; user: AuthUser }) => {
    localStorage.setItem(TOKEN_KEY, data.token)
    setUser(data.user)
  }, [])

  const loginWithPassword = useCallback(
    async (username: string, password: string) => {
      const { data } = await api.post<{ token: string; user: AuthUser }>(
        '/auth/login',
        { username, password },
      )
      finalize(data)
    },
    [finalize],
  )

  const loginWithGoogle = useCallback(
    async (credential: string) => {
      const { data } = await api.post<{ token: string; user: AuthUser }>(
        '/auth/google',
        { credential },
      )
      finalize(data)
    },
    [finalize],
  )

  const devLogin = useCallback(async () => {
    const { data } = await api.post<{ token: string; user: AuthUser }>('/auth/dev')
    finalize(data)
  }, [finalize])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      config,
      loginWithPassword,
      loginWithGoogle,
      devLogin,
      logout,
      isAdmin: user?.role === 'admin',
    }),
    [user, loading, config, loginWithPassword, loginWithGoogle, devLogin, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
