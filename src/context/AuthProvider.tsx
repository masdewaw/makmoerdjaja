import { useEffect, useState, useCallback, type ReactNode } from 'react'
import { supabase } from '@/lib/supabase'
import { formatEmail } from '@/lib/constants'
import type { User as AppUser } from '@/types'
import { AuthContext } from './AuthContext'
import type { Session, User as SupabaseUser } from '@supabase/supabase-js'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [userProfile, setUserProfile] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [sessionChecked, setSessionChecked] = useState(false)

  const fetchProfile = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        console.error('Error fetching profile:', error)
        return null
      }
      return data as AppUser
    } catch (err) {
      console.error('Exception fetching profile:', err)
      return null
    }
  }, [])

  const refreshProfile = useCallback(async () => {
    if (!user) return
    const profile = await fetchProfile(user.id)
    if (profile) setUserProfile(profile)
  }, [user, fetchProfile])

  // Effect 1: Handle Auth State
  useEffect(() => {
    let mounted = true

    const initSession = async () => {
      try {
        const { data: { session: s } } = await supabase.auth.getSession()
        if (mounted) {
          setSession(s)
          setUser(s?.user ?? null)
        }
      } catch (err) {
        console.error('Session init error:', err)
      } finally {
        if (mounted) {
          setSessionChecked(true)
        }
      }
    }

    initSession()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      if (mounted) {
        setSession(s)
        setUser(s?.user ?? null)
        setSessionChecked(true)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // Effect 2: Handle Profile Fetching based on User
  useEffect(() => {
    let mounted = true

    const loadProfile = async () => {
      if (!sessionChecked) return // Wait until Supabase finishes initial session check

      if (!user) {
        if (mounted) {
          setUserProfile(null)
          setLoading(false)
        }
        return
      }

      // We have a user, fetch profile
      const profile = await fetchProfile(user.id)
      
      if (mounted) {
        setUserProfile(profile)
        setLoading(false)
      }
    }

    loadProfile()

    return () => {
      mounted = false
    }
  }, [user, fetchProfile, sessionChecked])

  const signIn = async (phone: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: formatEmail(phone),
        password,
      })
      if (error) return { error: error as unknown as Error }
      return { error: null }
    } catch (err) {
      return { error: err as Error }
    }
  }

  const signUp = async (name: string, phone: string, password: string) => {
    try {
      const { error } = await supabase.auth.signUp({
        email: formatEmail(phone),
        password,
        options: {
          data: {
            full_name: name,
            phone,
            role: 'customer',
          },
        },
      })
      if (error) return { error: error as unknown as Error }
      return { error: null }
    } catch (err) {
      return { error: err as Error }
    }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setUserProfile(null)
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        userProfile,
        loading,
        signIn,
        signUp,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
