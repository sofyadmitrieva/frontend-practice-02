import { useEffect, useState } from 'react'
import { createItem, deleteItem, getItems, updateItem } from './api'
import TaskForm from './components/TaskForm'
import Filters from './components/Filters'
import TaskCard from './components/TaskCard'
import Stats from './components/Stats'

const defaultFilters = { search: '', category: 'all', status: 'all', sort: 'title' }
const priorityOrder = { high: 0, medium: 1, low: 2 }

function App() {
  const [tasks, setTasks] = useState([])
  const [filters, setFilters] = useState(defaultFilters)
  const [tab, setTab] = useState('list')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getItems()
      .then(setTasks)
      .catch((e) => setError(e.message))
      .finally(() => setIsLoading(false))
  }, [])

  // Выполняет запрос и показывает ошибку; true означает, что все получилось
  async function run(action) {
    setError('')
    try {
      await action()
      return true
    } catch (e) {
      setError(e.message)
      return false
    }
  }

  function addTask(data) {
    return run(async () => {
      const created = await createItem(data)
      setTasks((current) => [...current, created])
    })
  }

  function updateTask(id, changes) {
    return run(async () => {
      const updated = await updateItem(id, changes)
      setTasks((current) => current.map((task) => (task.id === id ? updated : task)))
    })
  }

  function toggleTask(id) {
    const task = tasks.find((item) => item.id === id)
    return updateTask(id, { done: !task.done })
  }

  function deleteTask(id) {
    return run(async () => {
      await deleteItem(id)
      setTasks((current) => current.filter((task) => task.id !== id))
    })
  }

  // Список для показа вычисляется из данных и не хранится отдельно
  const visibleTasks = tasks
    .filter((task) => task.title.toLowerCase().includes(filters.search.trim().toLowerCase()))
    .filter((task) => filters.category === 'all' || task.category === filters.category)
    .filter((task) => filters.status === 'all' || task.done === (filters.status === 'done'))
    .sort((a, b) => {
      const byTitle = a.title.localeCompare(b.title, 'ru')
      if (filters.sort === 'title') return byTitle
      return priorityOrder[a.priority] - priorityOrder[b.priority] || byTitle
    })

  return (
    <main>
      <h1>🎄 Готовимся к Новому году</h1>

      <nav className="tabs">
        <button type="button" aria-pressed={tab === 'list'} onClick={() => setTab('list')}>Список</button>
        <button type="button" aria-pressed={tab === 'stats'} onClick={() => setTab('stats')}>Статистика</button>
      </nav>

      {error && <p className="error" role="alert">{error}</p>}

      {isLoading ? (
        <p role="status">Загрузка задач…</p>
      ) : tab === 'list' ? (
        <>
          <h2>Новая задача</h2>
          <TaskForm submitLabel="Добавить" onSubmit={addTask} />

          <h2>Задачи</h2>
          <Filters filters={filters} onChange={setFilters} onReset={() => setFilters(defaultFilters)} />

          {visibleTasks.length === 0 ? (
            <p className="empty">Задач не найдено. Измените поиск или фильтры, или добавьте задачу.</p>
          ) : (
            <ul className="tasks">
              {visibleTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggle={toggleTask}
                  onUpdate={updateTask}
                  onDelete={deleteTask}
                />
              ))}
            </ul>
          )}
        </>
      ) : (
        <Stats tasks={tasks} />
      )}
    </main>
  )
}

export default App