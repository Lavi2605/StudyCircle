import React, { useState } from 'react'
import { useAuth } from '../state/AuthContext.jsx'
import axios from '../utils/axios.js'

export default function Password() {
  const { token } = useAuth()
  const [currentPassword, setCurrent] = useState('')
  const [newPassword, setNew] = useState('')
  const [msg, setMsg] = useState('')

  const save = async () => {
    setMsg('')
    try {
      await axios.put('/auth/me/password', { currentPassword, newPassword }, { headers: { Authorization: `Bearer ${token}` } })
      setMsg('Password updated')
      setCurrent(''); setNew('')
    } catch (e) {
      setMsg(e.response?.data?.message || 'Update failed')
    }
  }

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded-xl shadow space-y-3">
      <div className="text-xl font-semibold">Change Password</div>
      <input value={currentPassword} onChange={e=>setCurrent(e.target.value)} placeholder="Current password" type="password" className="w-full border rounded px-3 py-2"/>
      <input value={newPassword} onChange={e=>setNew(e.target.value)} placeholder="New password" type="password" className="w-full border rounded px-3 py-2"/>
      {msg && <div className="text-sm">{msg}</div>}
      <button onClick={save} className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
    </div>
  )
}
