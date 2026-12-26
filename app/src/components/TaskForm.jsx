import { useState } from 'react'
import { categories, priorities } from '../data'

function TaskForm({ task, submitLabel, onSubmit, onCancel }) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [category, setCategory] = useState(task?.category ?? categories[0])
  const [priority, setPriority] = useState(task?.priority ?? 'medium')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (!title.trim()) {
      setError('Введите название задачи.')
      return
    }
    setError('')
    setIsSaving(true)
    const saved = await onSubmit({ title: title.trim(), category, priority })
    setIsSaving(false)
    // При ошибке оставляем текст в поле, чтобы не набирать его заново
    if (saved && !task) setTitle('')
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <label className="wide">
        Название
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label>
        Категория
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <label>
        Приоритет
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          {Object.entries(priorities).map(([value, name]) => (
            <option key={value} value={value}>{name}</option>
          ))}
        </select>
      </label>
      <button type="submit" disabled={isSaving}>{submitLabel}</button>
      {onCancel && (
        <button type="button" className="secondary" onClick={onCancel}>Отмена</button>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  )
}

export default TaskForm