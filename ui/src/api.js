// Cienka warstwa komunikacji z backendem (FastAPI).
const BASE = "/api";

async function handle(res) {
  if (!res.ok) {
    let detail = "Wystapil blad serwera";
    try {
      const data = await res.json();
      detail = data.detail || detail;
    } catch (e) { /* ignore */ }
    throw new Error(detail);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  getMovies: (search = "") =>
    fetch(`${BASE}/movies?search=${encodeURIComponent(search)}`).then(handle),

  addMovie: (movie) =>
    fetch(`${BASE}/movies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(movie),
    }).then(handle),

  updateMovie: (id, movie) =>
    fetch(`${BASE}/movies/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(movie),
    }).then(handle),

  deleteMovie: (id) =>
    fetch(`${BASE}/movies/${id}`, { method: "DELETE" }).then(handle),

  getActors: () => fetch(`${BASE}/actors`).then(handle),

  deleteActor: (id) =>
    fetch(`${BASE}/actors/${id}`, { method: "DELETE" }).then(handle),

  assignActor: (movieId, payload) =>
    fetch(`${BASE}/movies/${movieId}/actors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(handle),

  unassignActor: (movieId, actorId) =>
    fetch(`${BASE}/movies/${movieId}/actors/${actorId}`, {
      method: "DELETE",
    }).then(handle),
};
