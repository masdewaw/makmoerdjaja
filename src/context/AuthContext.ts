import { createContext } from 'react'
import type { User as AppUser } from '@/types'
import type { User as SupabaseUser, Session } from '@supabase/supabase-js'

export interface AuthContextType {
  session: Session | null
  user: SupabaseUser | null
  userProfile: AppUser | null
  loading: boolean
  signIn: (phone: string, password: string) => Promise<{ error: Error | null }>
  signUp: (name: string, phone: string, password: string) => Promise<{ error: Error | null }>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)
