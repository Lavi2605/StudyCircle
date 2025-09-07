import React from 'react'

export default function TaskCard({ task, onChangeStatus }) {
  return (
    <div className="bg-white rounded-lg p-3 shadow mb-2">
      <div className="font-medium">{task.title}</div>
      {task.description && <div className="text-sm text-gray-600">{task.description}</div>}
      {task.assignedTo && <div className="text-xs text-gray-500 mt-1">Assigned: {task.assignedTo.name}</div>}
      <div className="mt-2 flex gap-2 text-xs">
        <button onClick={()=>onChangeStatus(task, 'todo')} className={`px-2 py-1 rounded ${task.status==='todo'?'bg-blue-600 text-white':'bg-gray-100'}`}>To-Do</button>
        <button onClick={()=>onChangeStatus(task, 'inprogress')} className={`px-2 py-1 rounded ${task.status==='inprogress'?'bg-blue-600 text-white':'bg-gray-100'}`}>In Progress</button>
        <button onClick={()=>onChangeStatus(task, 'done')} className={`px-2 py-1 rounded ${task.status==='done'?'bg-blue-600 text-white':'bg-gray-100'}`}>Done</button>
      </div>
    </div>
  )
}
