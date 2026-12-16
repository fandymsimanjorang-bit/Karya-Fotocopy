
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  async function loadProfile(currentUser) {
    if (!currentUser) {
      setProfile(null)
      return
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', currentUser.id)
      .single()

    if (error) {
      console.error('Gagal memuat profil:', error.message)
      setProfile(null)
      return
    }

    setProfile(data)
  }

  useEffect(() => {
    let active = true

    const syncSession = async (session) => {
      if (!active) return

      setLoading(true)
      setUser(session?.user ?? null)

      try {
        await loadProfile(session?.user)
      } finally {
        if (active) setLoading(false)
      }
    }

    const { data: subscription } =
      supabase.auth.onAuthStateChange((_event, session) => {
        // Tunggu callback autentikasi selesai sebelum mengambil profil.
        Promise.resolve().then(() => syncSession(session))
      })

    return () => {
      active = false
      subscription.subscription.unsubscribe()
    }
  }, [])

  const value = {
    user,
    profile,
    loading,
    isAdmin: profile?.role === 'admin',

    signIn: (email, password) =>
      supabase.auth.signInWithPassword({ email, password }),

    signUp: (email, password, full_name) =>
      supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name } },
      }),

    signOut: () => supabase.auth.signOut(),
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
