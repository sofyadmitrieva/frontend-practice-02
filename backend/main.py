import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Annotated, Literal

from fastapi import FastAPI, HTTPException, Response
from pydantic import BaseModel, StringConstraints

DB_PATH = Path(__file__).with_name("items.sqlite3")

Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
Category = Literal["Подарки", "Декор", "Еда", "Праздник"]
Priority = Literal["low", "medium", "high"]

INITIAL_ITEMS = [
    ("Купить подарки родным", "Подарки", "high", False),
    ("Упаковать подарки", "Подарки", "medium", False),
    ("Нарядить ёлку", "Декор", "high", True),
    ("Повесить гирлянду на окно", "Декор", "low", False),
    ("Составить новогоднее меню", "Еда", "medium", True),
    ("Купить мандарины", "Еда", "low", False),
    ("Пригласить друзей", "Праздник", "medium", False),
    ("Собрать плейлист", "Праздник", "low", False),
]


class ItemCreate(BaseModel):
    title: Title
    category: Category
    priority: Priority = "medium"
    done: bool = False


class ItemUpdate(BaseModel):

    title: Title = None
    category: Category = None
    priority: Priority = None
    done: bool = None


class Item(ItemCreate):
    id: int


@contextmanager
def connect():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    try:
        with connection: 
            yield connection
    finally:
        connection.close()


def init_db():
    with connect() as db:
        db.execute("BEGIN")
        exists = db.execute(
            "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'items'"
        ).fetchone()
        if exists:
            return
        db.execute(
            """
            CREATE TABLE items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                category TEXT NOT NULL,
                priority TEXT NOT NULL,
                done INTEGER NOT NULL DEFAULT 0
            )
            """
        )
        db.executemany(
            "INSERT INTO items (title, category, priority, done) VALUES (?, ?, ?, ?)",
            INITIAL_ITEMS,
        )


def find_item(db, item_id):
    row = db.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Задача не найдена")
    return dict(row)


init_db()
app = FastAPI(title="Новогодний трекер")


@app.get("/api/items", response_model=list[Item])
def list_items():
    with connect() as db:
        return [dict(row) for row in db.execute("SELECT * FROM items ORDER BY id")]


@app.get("/api/items/{item_id}", response_model=Item)
def get_item(item_id: int):
    with connect() as db:
        return find_item(db, item_id)


@app.post("/api/items", response_model=Item, status_code=201)
def create_item(item: ItemCreate):
    with connect() as db:
        cursor = db.execute(
            "INSERT INTO items (title, category, priority, done) VALUES (?, ?, ?, ?)",
            (item.title, item.category, item.priority, item.done),
        )
        return find_item(db, cursor.lastrowid)


@app.patch("/api/items/{item_id}", response_model=Item)
def update_item(item_id: int, changes: ItemUpdate):
    with connect() as db:
        item = find_item(db, item_id)
        item.update(changes.model_dump(exclude_unset=True))
        db.execute(
            "UPDATE items SET title = ?, category = ?, priority = ?, done = ? WHERE id = ?",
            (item["title"], item["category"], item["priority"], item["done"], item_id),
        )
        return find_item(db, item_id)


@app.delete("/api/items/{item_id}", status_code=204)
def delete_item(item_id: int):
    with connect() as db:
        find_item(db, item_id)
        db.execute("DELETE FROM items WHERE id = ?", (item_id,))
    return Response(status_code=204)
