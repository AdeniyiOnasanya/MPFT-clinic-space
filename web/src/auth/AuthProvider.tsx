import {
    type ReactNode,
    useEffect,
    useMemo,
    useState,
} from 'react';

import { api } from '../api/client';
import type { User } from '../api/types';
import {
    AuthContext,
    type AuthState,
} from './AuthContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const value = useMemo<AuthState>(
    () => ({
      user,
      loading,
      login: async (email, password) => {
        const signedIn = await api.login(email, password)
        setUser(signedIn)
        return signedIn
      },
      logout: async () => {
        await api.logout().catch(() => undefined)
        setUser(null)
      },
    }),
    [user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}