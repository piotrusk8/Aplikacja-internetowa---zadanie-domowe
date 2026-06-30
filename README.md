#  Movies Full-Stack

Pełnoprawna aplikacja webowa do zarządzania kolekcją filmów i aktorów.
Backend: **FastAPI + SQLite**. Frontend: **React**. Deploy: **Docker / Render.com**.

> Praca na ocenę **5.0** — filmy, aktorzy (relacja wiele-do-wielu) oraz zestaw bajerów.

---

## Funkcjonalności

### Na 3.0 — Filmy
- Dodawanie filmów (tytuł, rok)
- Usuwanie filmów

### Na 4.0 — Aktorzy
- Przypisywanie **wielu aktorów** do jednego filmu (relacja wiele-do-wielu)
- Odpinanie aktorów od filmu
- Osobna zakładka z listą wszystkich aktorów w systemie

### Na 5.0 — Bajery
- **Wyszukiwarka** filmów po tytule, opisie i nazwisku aktora (z debounce)
- **Edycja** filmów (tytuł, rok, opis)
- **Oceny gwiazdkowe** (1–5) klikane bezpośrednio na karcie
- **Opis** filmu
- **Powiadomienia** (toasty) o sukcesach i błędach — własna implementacja, bez bibliotek
- **Potwierdzenie usuwania** zamiast natychmiastowego skasowania
- **Animacja ładowania** (spinner) podczas pobierania danych
- **Animacje** pojawiania się kart i powiadomień
- **Statystyki** (liczba filmów, aktorów, średnia ocena)
- Nowoczesny, ciemny "kinowy" interfejs (milligram + własny CSS)
- Backend odporny na **SQL injection** (zapytania parametryzowane)

---

## 🗂️ Struktura projektu

```
movies-app/
├── api/                # Backend FastAPI
│   ├── main.py         # Endpointy REST + serwowanie frontendu
│   ├── database.py     # Konfiguracja SQLite i schemat bazy
│   └── requirements.txt
├── ui/                 # Frontend React
│   ├── public/
│   ├── src/
│   └── package.json
├── Dockerfile          # Budowa produkcyjna (frontend + backend)
└── render.yaml         # Konfiguracja deployu na Render
```

## 🔌 API

| Metoda | Ścieżka | Opis |
|--------|---------|------|
| GET | `/api/movies?search=` | Lista filmów (z opcjonalnym wyszukiwaniem) |
| POST | `/api/movies` | Dodaj film |
| PUT | `/api/movies/{id}` | Edytuj film |
| DELETE | `/api/movies/{id}` | Usuń film |
| GET | `/api/actors` | Lista aktorów |
| DELETE | `/api/actors/{id}` | Usuń aktora |
| POST | `/api/movies/{id}/actors` | Przypisz aktora do filmu (po `name` lub `actor_id`) |
| DELETE | `/api/movies/{id}/actors/{actorId}` | Odepnij aktora od filmu |

---

## 🖥️ Uruchomienie lokalne

### Backend
```bash
cd api
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend (w drugim terminalu)
```bash
cd ui
npm install
npm start
```
Frontend wystartuje na `http://localhost:3000` i przez proxy będzie się łączył z backendem na porcie 8000.

### Uruchomienie przez Docker (jak na produkcji)
```bash
docker build -t movies .
docker run -p 8000:80 movies
# aplikacja: http://localhost:8000
```
Zbudowane z ♥ w React + FastAPI.
