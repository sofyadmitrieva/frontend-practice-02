// Относительные адреса, запросы идут через Vite proxy и работают и с телефона
const URL = '/api/items'

async function request(url, method = 'GET', body) {
  let response
  try {
    response = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Нет связи с сервером.')
  }

  if (!response.ok) {
    if (response.status === 404) throw new Error('Задача не найдена. Обновите страницу.')
    if (response.status === 422) throw new Error('Сервер не принял данные. Проверьте поля.')
    throw new Error(`Сервер недоступен или вернул ошибку (${response.status}).`)
  }

  // 204 приходит без тела, читать JSON нельзя
  return response.status === 204 ? null : response.json()
}

export const getItems = () => request(URL)
export const createItem = (data) => request(URL, 'POST', data)
export const updateItem = (id, changes) => request(`${URL}/${id}`, 'PATCH', changes)
export const deleteItem = (id) => request(`${URL}/${id}`, 'DELETE')
