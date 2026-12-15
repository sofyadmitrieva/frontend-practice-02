import { categories } from '../data'

function Filters({ filters, onChange, onReset }) {
  function update(name, value) {
    onChange({ ...filters, [name]: value })
  }

  return (
    <div className="panel">
      <label className="wide">
        Поиск по названию
        <input type="search" value={filters.search} onChange={(e) => update('search', e.target.value)} />
      </label>
      <label>
        Категория
        <select value={filters.category} onChange={(e) => update('category', e.target.value)}>
          <option value="all">Все</option>
          {categories.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <label>
        Статус
        <select value={filters.status} onChange={(e) => update('status', e.target.value)}>
          <option value="all">Все</option>
          <option value="done">Выполнено</option>
          <option value="active">Не выполнено</option>
        </select>
      </label>
      <label>
        Сортировка
        <select value={filters.sort} onChange={(e) => update('sort', e.target.value)}>
          <option value="title">По названию</option>
          <option value="priority">По приоритету</option>
        </select>
      </label>
      <button type="button" className="secondary" onClick={onReset}>Сбросить фильтры</button>
    </div>
  )
}

export default Filters