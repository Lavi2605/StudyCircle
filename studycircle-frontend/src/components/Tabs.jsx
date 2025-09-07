import React from 'react'

export default function Tabs({ tabs, active, onChange }) {
  return (
    <div className="border-b mb-4 flex space-x-2">
      {tabs.map(t => (
        <button key={t}
          onClick={() => onChange(t)}
          className={`px-4 py-2 rounded-t ${active===t ? 'bg-white border border-b-0' : 'bg-gray-100'}`}>
          {t}
        </button>
      ))}
    </div>
  )
}
