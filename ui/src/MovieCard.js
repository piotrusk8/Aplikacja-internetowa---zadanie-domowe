import React, { useState } from "react";
import StarRating from "./StarRating";

export default function MovieCard({ movie, onEdit, onDelete, onRate, onAssignActor, onUnassignActor }) {
  const [actorName, setActorName] = useState("");
  const [showAssign, setShowAssign] = useState(false);

  const addActor = (e) => {
    e.preventDefault();
    const name = actorName.trim();
    if (!name) return;
    onAssignActor(movie.id, name);
    setActorName("");
  };

  return (
    <div className="movie-card">
      <div className="top">
        <div>
          <h3>{movie.title}</h3>
          {movie.year && <span className="year">{movie.year}</span>}
        </div>
        <StarRating value={movie.rating} onChange={(r) => onRate(movie, r)} />
      </div>

      {movie.description && <p className="desc">{movie.description}</p>}

      <div className="actor-chips">
        {movie.actors && movie.actors.length > 0 ? (
          movie.actors.map((a) => (
            <span className="chip" key={a.id}>
              🎭 {a.name}
              <button title="Odepnij aktora" onClick={() => onUnassignActor(movie.id, a.id)}>×</button>
            </span>
          ))
        ) : (
          <span className="chip-empty">Brak przypisanych aktorow</span>
        )}
      </div>

      {showAssign && (
        <form className="assign-row" onSubmit={addActor}>
          <input
            type="text"
            value={actorName}
            onChange={(e) => setActorName(e.target.value)}
            placeholder="Imie i nazwisko aktora"
            autoFocus
          />
          <button type="submit" className="btn btn-primary btn-sm">Dodaj</button>
        </form>
      )}

      <div className="card-actions">
        <button className="btn btn-ghost btn-sm" onClick={() => setShowAssign((s) => !s)}>
          🎭 {showAssign ? "Ukryj" : "Przypisz aktora"}
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => onEdit(movie)}>✏️ Edytuj</button>
        <button className="btn btn-danger btn-sm" onClick={() => onDelete(movie)}>🗑️ Usun</button>
      </div>
    </div>
  );
}
