import {
    createContext,
    useContext,
} from 'react';

import type { User } from '../api/types';

export interface AuthState {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<User>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}

export function homePath(user: User): string {
  return user.role === 'Admin' ? '/admin/requests' : '/requests'
}