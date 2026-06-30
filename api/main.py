"""
Movies Full-Stack API (FastAPI + SQLite)

Funkcjonalnosci:
  * Filmy: dodawanie, usuwanie, edycja, lista, wyszukiwanie, ocena (gwiazdki)
  * Aktorzy: dodawanie, usuwanie, lista, przypisywanie wielu aktorow do filmu
  * Serwowanie zbudowanego frontendu Reacta (produkcja)

Wszystkie zapytania SQL sa parametryzowane (ochrona przed SQL injection).
"""
from typing import List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from database import get_db, init_db

app = FastAPI(title="Movies Full-Stack API")


# ---------------------------------------------------------------------------
# Modele danych
# ---------------------------------------------------------------------------
class MovieIn(BaseModel):
    title: str
    year: str
    description: str = ""
    rating: int = 0


class ActorIn(BaseModel):
    name: str


class AssignActor(BaseModel):
    # mozna przypisac aktora po id (jesli juz istnieje) lub po nazwie (utworzy go)
    actor_id: Optional[int] = None
    name: Optional[str] = None


# ---------------------------------------------------------------------------
# Start aplikacji
# ---------------------------------------------------------------------------
@app.on_event("startup")
def on_startup():
    init_db()


def _actors_for_movie(db, movie_id: int) -> List[dict]:
    rows = db.execute(
        """
        SELECT a.id, a.name
        FROM actors a
        JOIN movie_actors ma ON ma.actor_id = a.id
        WHERE ma.movie_id = ?
        ORDER BY a.name COLLATE NOCASE
        """,
        (movie_id,),
    ).fetchall()
    return [{"id": r["id"], "name": r["name"]} for r in rows]


# ---------------------------------------------------------------------------
# Filmy
# ---------------------------------------------------------------------------
@app.get("/api/movies")
def get_movies(search: str = ""):
    """Lista filmow. Opcjonalny parametr ?search= filtruje po tytule/opisie/aktorze."""
    db = get_db()
    if search:
        like = f"%{search}%"
        rows = db.execute(
            """
            SELECT DISTINCT m.*
            FROM movies m
            LEFT JOIN movie_actors ma ON ma.movie_id = m.id
            LEFT JOIN actors a ON a.id = ma.actor_id
            WHERE m.title LIKE ? OR m.description LIKE ? OR a.name LIKE ?
            ORDER BY m.id DESC
            """,
            (like, like, like),
        ).fetchall()
    else:
        rows = db.execute("SELECT * FROM movies ORDER BY id DESC").fetchall()

    movies = []
    for r in rows:
        movies.append(
            {
                "id": r["id"],
                "title": r["title"],
                "year": r["year"],
                "description": r["description"],
                "rating": r["rating"],
                "actors": _actors_for_movie(db, r["id"]),
            }
        )
    db.close()
    return movies


@app.get("/api/movies/{movie_id}")
def get_single_movie(movie_id: int):
    db = get_db()
    r = db.execute("SELECT * FROM movies WHERE id = ?", (movie_id,)).fetchone()
    if r is None:
        db.close()
        raise HTTPException(status_code=404, detail="Film nie znaleziony")
    movie = {
        "id": r["id"],
        "title": r["title"],
        "year": r["year"],
        "description": r["description"],
        "rating": r["rating"],
        "actors": _actors_for_movie(db, movie_id),
    }
    db.close()
    return movie


@app.post("/api/movies", status_code=201)
def add_movie(movie: MovieIn):
    if not movie.title.strip():
        raise HTTPException(status_code=400, detail="Tytul jest wymagany")
    db = get_db()
    cur = db.execute(
        "INSERT INTO movies (title, year, description, rating) VALUES (?, ?, ?, ?)",
        (movie.title.strip(), movie.year.strip(), movie.description.strip(), movie.rating),
    )
    db.commit()
    movie_id = cur.lastrowid
    db.close()
    return get_single_movie(movie_id)


@app.put("/api/movies/{movie_id}")
def update_movie(movie_id: int, movie: MovieIn):
    db = get_db()
    cur = db.execute(
        "UPDATE movies SET title = ?, year = ?, description = ?, rating = ? WHERE id = ?",
        (movie.title.strip(), movie.year.strip(), movie.description.strip(), movie.rating, movie_id),
    )
    db.commit()
    if cur.rowcount == 0:
        db.close()
        raise HTTPException(status_code=404, detail="Film nie znaleziony")
    db.close()
    return get_single_movie(movie_id)


@app.delete("/api/movies/{movie_id}")
def delete_movie(movie_id: int):
    db = get_db()
    cur = db.execute("DELETE FROM movies WHERE id = ?", (movie_id,))
    db.commit()
    deleted = cur.rowcount
    db.close()
    if deleted == 0:
        raise HTTPException(status_code=404, detail="Film nie znaleziony")
    return {"message": f"Film {movie_id} usuniety"}


# ---------------------------------------------------------------------------
# Aktorzy
# ---------------------------------------------------------------------------
@app.get("/api/actors")
def get_actors():
    """Lista wszystkich aktorow w systemie wraz z liczba filmow."""
    db = get_db()
    rows = db.execute(
        """
        SELECT a.id, a.name, COUNT(ma.movie_id) AS movie_count
        FROM actors a
        LEFT JOIN movie_actors ma ON ma.actor_id = a.id
        GROUP BY a.id, a.name
        ORDER BY a.name COLLATE NOCASE
        """
    ).fetchall()
    db.close()
    return [{"id": r["id"], "name": r["name"], "movie_count": r["movie_count"]} for r in rows]


@app.post("/api/actors", status_code=201)
def add_actor(actor: ActorIn):
    name = actor.name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Imie aktora jest wymagane")
    db = get_db()
    existing = db.execute("SELECT id FROM actors WHERE name = ? COLLATE NOCASE", (name,)).fetchone()
    if existing:
        actor_id = existing["id"]
    else:
        cur = db.execute("INSERT INTO actors (name) VALUES (?)", (name,))
        db.commit()
        actor_id = cur.lastrowid
    db.close()
    return {"id": actor_id, "name": name}


@app.delete("/api/actors/{actor_id}")
def delete_actor(actor_id: int):
    db = get_db()
    cur = db.execute("DELETE FROM actors WHERE id = ?", (actor_id,))
    db.commit()
    deleted = cur.rowcount
    db.close()
    if deleted == 0:
        raise HTTPException(status_code=404, detail="Aktor nie znaleziony")
    return {"message": f"Aktor {actor_id} usuniety"}


# ---------------------------------------------------------------------------
# Przypisywanie aktorow do filmow (relacja wiele-do-wielu)
# ---------------------------------------------------------------------------
@app.post("/api/movies/{movie_id}/actors")
def assign_actor(movie_id: int, payload: AssignActor):
    db = get_db()
    movie = db.execute("SELECT id FROM movies WHERE id = ?", (movie_id,)).fetchone()
    if movie is None:
        db.close()
        raise HTTPException(status_code=404, detail="Film nie znaleziony")

    actor_id = payload.actor_id
    if actor_id is None:
        name = (payload.name or "").strip()
        if not name:
            db.close()
            raise HTTPException(status_code=400, detail="Podaj actor_id lub name")
        existing = db.execute("SELECT id FROM actors WHERE name = ? COLLATE NOCASE", (name,)).fetchone()
        if existing:
            actor_id = existing["id"]
        else:
            cur = db.execute("INSERT INTO actors (name) VALUES (?)", (name,))
            actor_id = cur.lastrowid
    else:
        exists = db.execute("SELECT id FROM actors WHERE id = ?", (actor_id,)).fetchone()
        if exists is None:
            db.close()
            raise HTTPException(status_code=404, detail="Aktor nie znaleziony")

    db.execute(
        "INSERT OR IGNORE INTO movie_actors (movie_id, actor_id) VALUES (?, ?)",
        (movie_id, actor_id),
    )
    db.commit()
    db.close()
    return get_single_movie(movie_id)


@app.delete("/api/movies/{movie_id}/actors/{actor_id}")
def unassign_actor(movie_id: int, actor_id: int):
    db = get_db()
    db.execute(
        "DELETE FROM movie_actors WHERE movie_id = ? AND actor_id = ?",
        (movie_id, actor_id),
    )
    db.commit()
    db.close()
    return get_single_movie(movie_id)


# ---------------------------------------------------------------------------
# Serwowanie frontendu (produkcja). Musi byc na koncu pliku.
# ---------------------------------------------------------------------------
app.mount("/static", StaticFiles(directory="../ui/build/static", check_dir=False), name="static")


@app.get("/")
def serve_react_app():
    return FileResponse("../ui/build/index.html")


@app.get("/{full_path:path}")
def serve_react_catch_all(full_path: str):
    """Pozwala odswiezyc strone na dowolnej sciezce frontendu."""
    return FileResponse("../ui/build/index.html")
