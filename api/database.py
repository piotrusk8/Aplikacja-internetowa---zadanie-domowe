"""SQLite database setup and helpers for the Movies app."""
import sqlite3

DB_NAME = "movies.db"


def get_db():
    """Open a connection with row access by column name and FK enforcement."""
    db = sqlite3.connect(DB_NAME)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")
    return db


def init_db():
    """Create tables if they do not exist yet."""
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS movies (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            year TEXT NOT NULL,
            description TEXT DEFAULT '',
            rating INTEGER DEFAULT 0
        )
        """
    )
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS actors (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE
        )
        """
    )
    # Many-to-many relation: one movie has many actors, one actor in many movies.
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS movie_actors (
            movie_id INTEGER NOT NULL,
            actor_id INTEGER NOT NULL,
            PRIMARY KEY (movie_id, actor_id),
            FOREIGN KEY (movie_id) REFERENCES movies (id) ON DELETE CASCADE,
            FOREIGN KEY (actor_id) REFERENCES actors (id) ON DELETE CASCADE
        )
        """
    )
    db.commit()
    db.close()
