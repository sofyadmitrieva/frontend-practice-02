# 🎄 Готовимся к Новому году

Трекер задач для подготовки к новогодним праздникам. 
Практика 3: задачи хранятся на сервере в SQLite, приложение доступно с телефона через Tailscale.

Версия из практики 2 (хранение в `localStorage`) опубликована на GitHub Pages: https://sofyadmitrieva.github.io/frontend-practice-02/

## Возможности

- Добавление, редактирование и удаление задач (с подтверждением)
- Отметка выполнения одним действием
- Категории: Подарки, Декор, Еда, Праздник
- Приоритеты: низкий, средний, высокий
- Поиск по названию, фильтры по категории и статусу
- Сортировка по названию или приоритету
- Статистика: всего, выполнено, процент и количество по категориям
- Сообщения о загрузке и ошибках

## Технологии

React, Vite, FastAPI, Uvicorn, Pydantic, SQLite, Tailscale Serve

## Как это работает

Телефон → Tailscale Serve → Vite (5173) → FastAPI (8000) → SQLite

## Локальный запуск

Нужны Python 3 и Node.js 22.12 или новее. Команды для PowerShell, выполняются в двух терминалах.

Терминал A, backend:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```

Терминал B, frontend:

```powershell
cd app
npm ci
npm run dev
```

- Приложение: http://127.0.0.1:5173
- Swagger UI: http://127.0.0.1:8000/docs

## Доступ с телефона

Компьютер и телефон должны быть подключены к одному аккаунту Tailscale.

```powershell
tailscale serve --bg 5173
tailscale serve status
```

Точное доменное имя из вывода команды нужно указать в `server.allowedHosts` в `app/vite.config.js`.

Отключение:

```powershell
tailscale serve --https=443 off
```

## API

| Метод и путь | Действие | Успешный ответ |
|---|---|---|
| `GET /api/items` | список задач | 200 |
| `GET /api/items/{id}` | одна задача | 200 |
| `POST /api/items` | создать | 201 |
| `PATCH /api/items/{id}` | изменить часть полей | 200 |
| `DELETE /api/items/{id}` | удалить | 204 |

Несуществующий `id`: 404, неверные данные: 422.

## Структура

```
frontend-practice-02/
├── .github/
│   └── workflows/
│       └── deploy.yml         публикация версии из main на GitHub Pages
├── app/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Filters.jsx    поиск, фильтры и сортировка
│   │   │   ├── Stats.jsx      статистика
│   │   │   ├── TaskCard.jsx   карточка задачи
│   │   │   └── TaskForm.jsx   добавление и редактирование
│   │   ├── api.js             запросы к серверу
│   │   ├── App.jsx            общее состояние и фильтрация
│   │   ├── data.js            категории и приоритеты
│   │   ├── index.css          оформление
│   │   └── main.jsx           точка входа
│   ├── index.html             HTML-страница приложения
│   ├── package.json           зависимости и команды
│   ├── package-lock.json      точные версии зависимостей
│   └── vite.config.js         настройки Vite и proxy
├── backend/
│   ├── main.py                FastAPI, Pydantic, SQLite
│   └── requirements.txt       зависимости Python
├── .gitignore
└── README.md
```
