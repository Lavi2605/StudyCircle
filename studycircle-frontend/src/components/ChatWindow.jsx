import React, { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import axios from '../utils/axios.js'
import { useAuth } from '../state/AuthContext.jsx'

export default function ChatWindow({ groupId }) {
  const { token } = useAuth()
  const [socket, setSocket] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const endRef = useRef(null)

  useEffect(() => {
    axios.get(`/messages/group/${groupId}`, { headers: { Authorization: `Bearer ${token}` }})
      .then(res => setMessages(res.data))
  }, [groupId, token])

  useEffect(() => {
    const s = io(import.meta.env.VITE_API_BASE || 'http://localhost:5000', { auth: { token } })
    setSocket(s)
    s.emit('join_group', { groupId })
    s.on('message_received', (msg) => setMessages(prev => [...prev, msg]))
    return () => s.disconnect()
  }, [groupId, token])

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = () => {
    if (!text.trim()) return
    socket.emit('send_message', { groupId, content: text.trim() })
    setText('')
  }

  return (
    <div className="bg-white rounded-xl shadow p-4 flex flex-col h-[60vh]">
      <div className="flex-1 overflow-y-auto space-y-2">
        {messages.map(m => (
          <div key={m._id} className="border rounded p-2">
            <div className="text-sm text-gray-500">{m.sender?.name}</div>
            <div>{m.content}</div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="mt-2 flex gap-2">
        <input value={text} onChange={e=>setText(e.target.value)} onKeyDown={(e)=>e.key==='Enter' && send()}
               placeholder="Type a message..." className="border rounded px-3 py-2 flex-1"/>
        <button onClick={send} className="px-4 py-2 bg-blue-600 text-white rounded">Send</button>
      </div>
    </div>
  )
}
