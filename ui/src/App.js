import React, { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import { ToastProvider, useToast } from "./Toast";
import MovieForm from "./MovieForm";
import MovieCard from "./MovieCard";

function Spinner() {
  return (
    <div className="spinner-wrap">
      <div className="spinner" />
    </div>
  );
}

function MoviesView() {
  const toast = useToast();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);

  const load = useCallback(async (q = "") => {
    setLoading(true);
    try {
      setMovies(await api.getMovies(q));
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  // wyszukiwanie z debounce (bajer)
  useEffect(() => {
    const t = setTimeout(() => load(search), 300);
    return () => clearTimeout(t);
  }, [search, load]);

  const handleSubmit = async (form) => {
    try {
      if (editing) {
        await api.updateMovie(editing.id, form);
        toast.success("Film zaktualizowany ✅");
        setEditing(null);
      } else {
        await api.addMovie(form);
        toast.success("Film dodany 🎬");
      }
      load(search);
    } catch (e) {
      toast.error(e.message);
    }
  };

  const handleDelete = async (movie) => {
    const ok = await toast.confirm(`Usunac film "${movie.title}"?`);
    if (!ok) return;
    try {
      await api.deleteMovie(movie.id);
      toast.success("Film usuniety 🗑️");
      load(search);
    } catch (e) {
      toast.error(e.message);
    }
  };

  const handleRate = async (movie, rating) => {
    try {
      await api.updateMovie(movie.id, { ...movie, rating });
      setMovies((ms) => ms.map((m) => (m.id === movie.id ? { ...m, rating } : m)));
    } catch (e) {
      toast.error(e.message);
    }
  };

  const handleAssign = async (movieId, name) => {
    try {
      const updated = await api.assignActor(movieId, { name });
      setMovies((ms) => ms.map((m) => (m.id === movieId ? updated : m)));
      toast.success(`Dodano aktora 🎭`);
    } catch (e) {
      toast.error(e.message);
    }
  };

  const handleUnassign = async (movieId, actorId) => {
    try {
      const updated = await api.unassignActor(movieId, actorId);
      setMovies((ms) => ms.map((m) => (m.id === movieId ? updated : m)));
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div className="layout">
      <div className="panel">
        <h2>{editing ? "✏️ Edytuj film" : "➕ Nowy film"}</h2>
        <MovieForm onSubmit={handleSubmit} editing={editing} onCancelEdit={() => setEditing(null)} />
      </div>

      <div>
        <div className="search-bar">
          <span className="icon">🔍</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Szukaj po tytule, opisie lub aktorze..."
          />
        </div>

        {loading ? (
          <Spinner />
        ) : movies.length === 0 ? (
          <div className="empty-state">
            <div className="big">🎬</div>
            <p>{search ? "Brak wynikow wyszukiwania." : "Brak filmow. Dodaj pierwszy!"}</p>
          </div>
        ) : (
          <div className="movies-grid">
            {movies.map((m) => (
              <MovieCard
                key={m.id}
                movie={m}
                onEdit={setEditing}
                onDelete={handleDelete}
                onRate={handleRate}
                onAssignActor={handleAssign}
                onUnassignActor={handleUnassign}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ActorsView() {
  const toast = useToast();
  const [actors, setActors] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setActors(await api.getActors());
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (actor) => {
    const ok = await toast.confirm(`Usunac aktora "${actor.name}" z systemu?`);
    if (!ok) return;
    try {
      await api.deleteActor(actor.id);
      toast.success("Aktor usuniety");
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div className="panel">
      <h2>🎭 Aktorzy w systemie</h2>
      {loading ? (
        <Spinner />
      ) : actors.length === 0 ? (
        <div className="empty-state">
          <div className="big">🎭</div>
          <p>Brak aktorow. Dodaj ich przypisujac do filmow.</p>
        </div>
      ) : (
        <div className="actor-list">
          {actors.map((a) => (
            <div className="actor-item" key={a.id}>
              <div>
                <strong>{a.name}</strong>{" "}
                <span className="count">— w {a.movie_count} {a.movie_count === 1 ? "filmie" : "filmach"}</span>
              </div>
              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(a)}>Usun</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Stats() {
  const [stats, setStats] = useState({ movies: 0, actors: 0, avg: 0 });
  useEffect(() => {
    Promise.all([api.getMovies(), api.getActors()])
      .then(([movies, actors]) => {
        const rated = movies.filter((m) => m.rating > 0);
        const avg = rated.length
          ? (rated.reduce((s, m) => s + m.rating, 0) / rated.length).toFixed(1)
          : "—";
        setStats({ movies: movies.length, actors: actors.length, avg });
      })
      .catch(() => {});
  }, []);
  return (
    <div className="stat-row">
      <div className="stat"><div className="num">{stats.movies}</div><div className="lbl">Filmy</div></div>
      <div className="stat"><div className="num">{stats.actors}</div><div className="lbl">Aktorzy</div></div>
      <div className="stat"><div className="num">{stats.avg}</div><div className="lbl">Sr. ocena</div></div>
    </div>
  );
}

function Shell() {
  const [tab, setTab] = useState("movies");
  return (
    <div className="container">
      <header className="app-header">
        <h1>🎬 Movies Full-Stack</h1>
        <p>Twoja kolekcja filmow i aktorow</p>
      </header>

      <Stats key={tab} />

      <div className="tabs">
        <button className={`tab ${tab === "movies" ? "active" : ""}`} onClick={() => setTab("movies")}>
          🎬 Filmy
        </button>
        <button className={`tab ${tab === "actors" ? "active" : ""}`} onClick={() => setTab("actors")}>
          🎭 Aktorzy
        </button>
      </div>

      {tab === "movies" ? <MoviesView /> : <ActorsView />}

      <footer className="footer">
        Zbudowane z <span className="heart">♥</span> w React + FastAPI
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Shell />
    </ToastProvider>
  );
}
