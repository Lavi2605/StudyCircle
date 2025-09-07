import React, { createContext, useContext, useEffect, useState } from 'react'
import axios from '../utils/axios.js'

const AuthCtx = createContext(null)
export const useAuth = () => useContext(AuthCtx)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('studycircle_token') || '')

  useEffect(() => {
    if (token) {
      localStorage.setItem('studycircle_token', token)
      axios.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setUser(res.data.user))
        .catch(() => logout())
    } else {
      localStorage.removeItem('studycircle_token')
    }
  }, [token])

  const login = async (email, password) => {
    const res = await axios.post('/auth/login', { email, password })
    setToken(res.data.token)
    setUser(res.data.user)
  }

  const signup = async (payload) => {
    const res = await axios.post('/auth/register', payload)
    setToken(res.data.token)
    setUser(res.data.user)
  }

  const logout = () => {
    setToken('')
    setUser(null)
  }

  return <AuthCtx.Provider value={{ user, token, login, signup, logout }}>
    {children}
  </AuthCtx.Provider>
}
