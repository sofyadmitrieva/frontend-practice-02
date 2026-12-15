import { categories } from '../data'

function Stats({ tasks }) {
  const total = tasks.length
  const done = tasks.filter((task) => task.done).length
  const percent = total ? Math.round((done / total) * 100) : 0

  return (
    <section className="card stats">
      <p>Всего задач: <strong>{total}</strong></p>
      <p>Выполнено: <strong>{done}</strong></p>
      <p>Процент выполнения: <strong>{percent}%</strong></p>
      <progress value={done} max={total || 1} aria-label="Прогресс" />
      <h2>По категориям</h2>
      <ul>
        {categories.map((name) => (
          <li key={name}>
            {name}: {tasks.filter((task) => task.category === name).length}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Stats