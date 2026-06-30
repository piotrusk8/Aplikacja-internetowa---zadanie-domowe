import React, { useEffect, useState } from "react";
import StarRating from "./StarRating";

const empty = { title: "", year: "", description: "", rating: 0 };

export default function MovieForm({ onSubmit, editing, onCancelEdit }) {
  const [form, setForm] = useState(empty);

  useEffect(() => {
    if (editing) {
      setForm({
        title: editing.title,
        year: editing.year,
        description: editing.description || "",
        rating: editing.rating || 0,
      });
    } else {
      setForm(empty);
    }
  }, [editing]);

  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSubmit(form);
    if (!editing) setForm(empty);
  };

  return (
    <form onSubmit={submit}>
      <label>Tytul filmu</label>
      <input type="text" value={form.title} onChange={change("title")} placeholder="np. Incepcja" />

      <label>Rok produkcji</label>
      <input type="text" value={form.year} onChange={change("year")} placeholder="np. 2010" />

      <label>Opis</label>
      <textarea value={form.description} onChange={change("description")} placeholder="Krotki opis filmu..." />

      <label>Ocena</label>
      <div style={{ marginBottom: 16 }}>
        <StarRating value={form.rating} onChange={(r) => setForm({ ...form, rating: r })} />
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <button type="submit" className="btn btn-primary">
          {editing ? "💾 Zapisz zmiany" : "➕ Dodaj film"}
        </button>
        {editing && (
          <button type="button" className="btn btn-ghost" onClick={onCancelEdit}>
            Anuluj
          </button>
        )}
      </div>
    </form>
  );
}
