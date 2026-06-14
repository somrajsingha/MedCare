import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)

/**
 * Auth shape stored in localStorage under 'hdms_auth':
 * {
 *   token: string,
 *   role: 'admin' | 'patient',
 *   user: { id, username, name, email, role }
 * }
 */
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try {
      const raw = localStorage.getItem('hdms_auth')
      return raw ? JSON.parse(raw) : null
    } catch { return null }
  })

  useEffect(() => {
    if (auth) localStorage.setItem('hdms_auth', JSON.stringify(auth))
    else localStorage.removeItem('hdms_auth')
  }, [auth])

  /**
   * Called after successful /api/auth/login response
   * @param {string} token  - JWT from backend
   * @param {object} admin  - { id, username, name, email, role }
   */
  const login = (token, admin) => {
    const role = admin?.role || 'admin'
    setAuth({
      token,
      role,
      user: { ...admin, role }   // ensure role is always on user object
    })
  }

  const logout = () => setAuth(null)

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
