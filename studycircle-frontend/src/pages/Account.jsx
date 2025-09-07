import React, { useState } from 'react'
import { useAuth } from '../state/AuthContext.jsx'
import axios from '../utils/axios.js'

export default function Account() {
  const { user, token } = useAuth()
  const [form, setForm] = useState({
    name: user?.name || '',
    age: user?.age || '',
    city: user?.city || '',
    sex: user?.sex || 'other',
    mobile: user?.mobile || '',
    bio: user?.bio || ''
  })
  const [msg, setMsg] = useState('')

  const save = async () => {
    setMsg('')
    const res = await axios.put('/auth/me', form, { headers: { Authorization: `Bearer ${token}` } })
    setMsg('Saved')
  }

  return (
    <div className="max-w-lg mx-auto bg-white p-6 rounded-xl shadow space-y-3">
      <div className="text-xl font-semibold">Edit Profile</div>
      <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Name" className="w-full border rounded px-3 py-2"/>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <input value={form.age} onChange={e=>setForm(f=>({...f,age:e.target.value}))} placeholder="Age" type="number" className="w-full border rounded px-3 py-2"/>
        <input value={form.city} onChange={e=>setForm(f=>({...f,city:e.target.value}))} placeholder="City" className="w-full border rounded px-3 py-2"/>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <select value={form.sex} onChange={e=>setForm(f=>({...f,sex:e.target.value}))} className="w-full border rounded px-3 py-2">
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
        <input value={form.mobile} onChange={e=>setForm(f=>({...f,mobile:e.target.value}))} placeholder="Mobile number" className="w-full border rounded px-3 py-2"/>
      </div>
      <textarea value={form.bio} onChange={e=>setForm(f=>({...f,bio:e.target.value}))} placeholder="Short bio" className="w-full border rounded px-3 py-2"/>
      {msg && <div className="text-green-600 text-sm">{msg}</div>}
      <button onClick={save} className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
    </div>
  )
}
