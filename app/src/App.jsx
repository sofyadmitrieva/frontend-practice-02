import { useEffect, useState } from 'react'
import { initialTasks } from './data'
import TaskForm from './components/TaskForm'
import Filters from './components/Filters'
import TaskCard from './components/TaskCard'
import Stats from './components/Stats'

const STORAGE_KEY = 'tracker-items'
const defaultFilters = { search: '', category: 'all', status: 'all', sort: 'title' }
const priorityOrder = { high: 0, medium: 1, low: 2 }

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : initialTasks
  } catch {
    return initialTasks
  }
}

function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [filters, setFilters] = useState(defaultFilters)
  const [tab, setTab] = useState('list')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  function addTask(data) {
    setTasks([...tasks, { ...data, id: crypto.randomUUID(), done: false }])
  }

  function updateTask(id, changes) {
    setTasks(tasks.map((task) => (task.id === id ? { ...task, ...changes } : task)))
  }

  function toggleTask(id) {
    setTasks(tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)))
  }

  function deleteTask(id) {
    setTasks(tasks.filter((task) => task.id !== id))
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

      {tab === 'list' ? (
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