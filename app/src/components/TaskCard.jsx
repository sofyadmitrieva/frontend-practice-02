import { useState } from 'react'
import { priorities } from '../data'
import TaskForm from './TaskForm'

function TaskCard({ task, onToggle, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false)

  if (isEditing) {
    return (
      <li>
        <TaskForm
          task={task}
          submitLabel="Сохранить"
          onSubmit={async (changes) => {
            const saved = await onUpdate(task.id, changes)
            if (saved) setIsEditing(false)
            return saved
          }}
          onCancel={() => setIsEditing(false)}
        />
      </li>
    )
  }

  function handleDelete() {
    if (window.confirm(`Удалить задачу «${task.title}»?`)) onDelete(task.id)
  }

  return (
    <li className={task.done ? 'card done' : 'card'}>
      <label className="check">
        <input type="checkbox" checked={task.done} onChange={() => onToggle(task.id)} />
        <span className="title">{task.title}</span>
      </label>
      <span className="tag">{task.category}</span>
      <span className={`tag ${task.priority}`}>{priorities[task.priority]}</span>
      <button type="button" className="secondary" onClick={() => setIsEditing(true)}>Изменить</button>
      <button type="button" className="secondary" onClick={handleDelete}>Удалить</button>
    </li>
  )
}

export default TaskCard