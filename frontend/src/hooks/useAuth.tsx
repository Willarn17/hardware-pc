import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import { api, authToken } from '../api/client'
import type { AuthSession, AuthUser, LoginPayload, RegisterPayload } from '../types'

interface AuthContextValue {
  user: AuthUser | null
  ready: boolean
  login: (payload: LoginPayload) => Promise<AuthUser>
  register: (payload: RegisterPayload) => Promise<AuthUser>
  logout: () => void
  setUser: (user: AuthUser | null) => void
  setSession: (session: AuthSession) => AuthUser
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function restore() {
      if (!authToken.get()) {
        setReady(true)
        return
      }
      try {
        const current = await api.me()
        if (!cancelled) setUser(current)
      } catch {
        authToken.clear()
      } finally {
        if (!cancelled) setReady(true)
      }
    }

    void restore()
    return () => {
      cancelled = true
    }
  }, [])

  const applySession = useCallback((session: AuthSession) => {
    authToken.set(session.token)
    setUser(session.user)
    return session.user
  }, [])

  const login = useCallback(
    async (payload: LoginPayload) => applySession(await api.login(payload)),
    [applySession],
  )

  const register = useCallback(
    async (payload: RegisterPayload) => applySession(await api.register(payload)),
    [applySession],
  )

  const logout = useCallback(() => {
    authToken.clear()
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, ready, login, register, logout, setUser, setSession: applySession }),
    [user, ready, login, register, logout, applySession],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return context
}