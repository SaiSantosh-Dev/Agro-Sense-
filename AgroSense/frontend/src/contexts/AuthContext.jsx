import { createContext, useState, useEffect, useContext } from 'react'
import api from '../services/api'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      // Load token from localStorage
      const token = localStorage.getItem('auth_token')
      if (token) {
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      }
      
      const response = await api.get('/user')
      setUser(response.data.user)
    } catch (error) {
      // Token invalid or expired
      localStorage.removeItem('auth_token')
      delete api.defaults.headers.common['Authorization']
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    try {
      const response = await api.post('/login', { email, password })
      const token = response.data.token
      if (token) {
        localStorage.setItem('auth_token', token)
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      }
      setUser(response.data.user)
      return response.data
    } catch (error) {
      console.error('Login error:', error)
      setUser(null)
      throw error
    }
  }

  const register = async (name, email, password) => {
    try {
      const response = await api.post('/register', { name, email, password })
      const token = response.data.token
      if (token) {
        localStorage.setItem('auth_token', token)
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      }
      setUser(response.data.user)
      return response.data
    } catch (error) {
      console.error('Register error:', error)
      throw error
    }
  }

  const logout = async () => {
    try {
      await api.post('/logout')
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      localStorage.removeItem('auth_token')
      delete api.defaults.headers.common['Authorization']
      setUser(null)
    }
  }

  const updateProfile = async (name) => {
    const response = await api.put('/user', { name })
    setUser(response.data.user)
    return response.data
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
