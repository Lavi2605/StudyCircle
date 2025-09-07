import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export default function Login() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (e) {
      setErr(e.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-pink-50" />
      <div className="relative max-w-6xl mx-auto px-4 py-16 grid md:grid-cols-2 gap-10 items-center">
        <div className="hidden md:block">
          <h2 className="text-4xl font-extrabold leading-tight">Welcome back</h2>
          <p className="mt-3 text-gray-600">Pick up where you left off. Your groups are waiting.</p>
          <img className="mt-8 rounded-2xl shadow border"
               src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=1200&auto=format&fit=crop"
               alt="Login visual" />
        </div>
        <div>
          <div className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow">
            <h2 className="text-xl font-semibold mb-4">Sign in to StudyCircle</h2>
            <form onSubmit={submit} className="space-y-3">
              <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" type="email" className="w-full border rounded px-3 py-2"/>
              <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" type="password" className="w-full border rounded px-3 py-2"/>
              {err && <div className="text-red-600 text-sm">{err}</div>}
              <button className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">Login</button>
            </form>
            <div className="text-sm text-gray-600 mt-3">
              Don’t have an account? <Link to="/signup" className="text-blue-700 hover:underline">Create one</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
