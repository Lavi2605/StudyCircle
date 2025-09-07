import React, { useMemo } from 'react'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import TaskCard from './TaskCard.jsx'

export default function KanbanBoard({ tasks, onReorder, onUpdateTask }) {
  const cols = useMemo(() => ({
    todo: tasks.filter(t => t.status==='todo'),
    inprogress: tasks.filter(t => t.status==='inprogress'),
    done: tasks.filter(t => t.status==='done')
  }), [tasks])

  const onDragEnd = (result) => {
    const { source, destination } = result
    if (!destination) return
    const sourceCol = source.droppableId
    const destCol = destination.droppableId
    const newCols = { ...cols, [sourceCol]: [...cols[sourceCol]], [destCol]: [...cols[destCol]] }
    const [moved] = newCols[sourceCol].splice(source.index, 1)
    moved.status = destCol
    newCols[destCol].splice(destination.index, 0, moved)
    const columns = {
      todo: newCols.todo.map(t => t._id),
      inprogress: newCols.inprogress.map(t => t._id),
      done: newCols.done.map(t => t._id),
    }
    onReorder(columns)
  }

  const Column = ({ id, title, items }) => (
    <div className="bg-gray-100 rounded-lg p-3 flex-1 min-h-[300px]">
      <div className="font-semibold mb-2">{title}</div>
      <Droppable droppableId={id}>
        {(provided) => (
          <div ref={provided.innerRef} {...provided.droppableProps}>
            {items.map((t, idx) => (
              <Draggable key={t._id} draggableId={t._id} index={idx}>
                {(p) => (
                  <div ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps}>
                    <TaskCard task={t} onChangeStatus={(task, status)=>onUpdateTask(task._id, { status })} />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  )

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Column id="todo" title="To Do" items={cols.todo} />
        <Column id="inprogress" title="In Progress" items={cols.inprogress} />
        <Column id="done" title="Done" items={cols.done} />
      </div>
    </DragDropContext>
  )
}
