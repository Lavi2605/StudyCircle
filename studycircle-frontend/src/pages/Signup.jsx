import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export default function Signup() {
  const { signup } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [age, setAge] = useState('')
  const [city, setCity] = useState('')
  const [sex, setSex] = useState('other')
  const [mobile, setMobile] = useState('')
  const [bio, setBio] = useState('')
  const [err, setErr] = useState('')
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    try {
      await signup({ name, email, password, age: age?Number(age):undefined, city, sex, mobile, bio })
      navigate('/dashboard')
    } catch (e) {
      setErr(e.response?.data?.message || 'Signup failed')
    }
  }

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-pink-50" />
      <div className="relative max-w-6xl mx-auto px-4 py-16 grid md:grid-cols-2 gap-10 items-center">
        <div className="hidden md:block">
          <h2 className="text-4xl font-extrabold leading-tight">Create your StudyCircle</h2>
          <p className="mt-3 text-gray-600">Join thousands of learners organizing their study life.</p>
          <img className="mt-8 rounded-2xl shadow border"
               src="https://images.unsplash.com/photo-1516383607781-913a19294fd1?q=80&w=1200&auto=format&fit=crop"
               alt="Signup visual" />
        </div>
        <div>
          <div className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow">
            <h2 className="text-xl font-semibold mb-4">Create your account</h2>
            <form onSubmit={submit} className="space-y-3">
              <input value={name} onChange={e=>setName(e.target.value)} placeholder="Name" className="w-full border rounded px-3 py-2"/>
              <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" type="email" className="w-full border rounded px-3 py-2"/>
              <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" type="password" className="w-full border rounded px-3 py-2"/>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <input value={age} onChange={e=>setAge(e.target.value)} placeholder="Age" type="number" className="w-full border rounded px-3 py-2"/>
                <input value={city} onChange={e=>setCity(e.target.value)} placeholder="City" className="w-full border rounded px-3 py-2"/>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <select value={sex} onChange={e=>setSex(e.target.value)} className="w-full border rounded px-3 py-2">
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
                <input value={mobile} onChange={e=>setMobile(e.target.value)} placeholder="Mobile number" className="w-full border rounded px-3 py-2"/>
              </div>
              <textarea value={bio} onChange={e=>setBio(e.target.value)} placeholder="Short bio" className="w-full border rounded px-3 py-2"/>
              {err && <div className="text-red-600 text-sm">{err}</div>}
              <button className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">Sign up</button>
            </form>
            <div className="text-sm text-gray-600 mt-3">
              Already have an account? <Link to="/login" className="text-blue-700 hover:underline">Login</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
