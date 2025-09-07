import React, { useRef, useState } from 'react'
import axios from '../utils/axios.js'
import { useAuth } from '../state/AuthContext.jsx'

export default function ResourceList({ groupId, resources, refresh }) {
  const { token } = useAuth()
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const fileRef = useRef(null)

  const addLink = async () => {
    if (!title || !url) return
    await axios.post(`/resources/group/${groupId}/link`, { title, url }, { headers: { Authorization: `Bearer ${token}` }})
    setTitle(''); setUrl(''); refresh()
  }

  const addFile = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const form = new FormData()
    form.append('file', file)
    await axios.post(`/resources/group/${groupId}/file`, form, {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
    })
    fileRef.current.value = null
    refresh()
  }

  const downloadFile = async (resource) => {
    try {
      const res = await axios.get(`/resources/file/${resource._id}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      })
      const blob = new Blob([res.data], { type: res.headers['content-type'] || 'application/octet-stream' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = resource.fileName || 'download'
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch (e) {
      alert('Download failed')
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-xl shadow">
        <div className="font-semibold mb-2">Add Link</div>
        <div className="flex gap-2">
          <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Title" className="border rounded px-3 py-2 flex-1"/>
          <input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://..." className="border rounded px-3 py-2 flex-1"/>
          <button onClick={addLink} className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
        </div>
      </div>
      <div className="bg-white p-4 rounded-xl shadow">
        <div className="font-semibold mb-2">Upload File</div>
        <input type="file" ref={fileRef} onChange={addFile} />
      </div>
      <div className="bg-white p-4 rounded-xl shadow">
        <div className="font-semibold mb-2">Resources</div>
        <ul className="space-y-2">
          {resources.map(r => (
            <li key={r._id} className="flex items-center justify-between">
              <div>
                <div className="font-medium">{r.title}</div>
                <div className="text-xs text-gray-500">{r.type === 'link' ? r.url : 'file'} {r.tags?.length ? '• ' + r.tags.join(', ') : ''}</div>
              </div>
              <div className="space-x-2">
                {r.type === 'link' ? (
                  <a href={r.url} target="_blank" className="px-3 py-1 bg-gray-100 rounded">Open</a>
                ) : (
                  <button onClick={()=>downloadFile(r)} className="px-3 py-1 bg-gray-100 rounded">Download</button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
