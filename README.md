# Robot Grid Game • Searay Take-Home

An interactive robot grid puzzle built as a take-home technical assessment for **Searay**.

The game challenges the user to move a robot across a 3×3 grid, pick and drop colored circles, and stack them correctly according to strict rules enforced by the backend.

---

## Overview

- 3×3 grid containing **9 circles** (3 Red, 3 Green, 3 Blue)
- A robot moves **orthogonally** (up, down, left, right)
- The robot can **pick** one circle and **drop** it onto another cell
- The board is **randomized on every reset**
- The game is solved when **all circles are stacked in the rightmost column**
- All actions are recorded and can be exported as **CSV**

---

## Tech Stack

### Backend
- Python
- Django
- Django REST Framework
- In-memory game state (no database required)

### Frontend
- React (Vite)
- Tailwind CSS
- Framer Motion (animations)
- Lucide Icons

---

## Project Structure

```
.
├── backend/
│   ├── config/
│   ├── game/
│   │   ├── domain.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   ├── storage.py
│   │   ├── csv_report.py
│   │   └── serializers.py
│   └── manage.py
│
├── frontend/
│   ├── public/robot.svg
│   ├── src/
│   │   ├── api/client.js
│   │   ├── components/
│   │   │   ├── GridPro.jsx
│   │   │   ├── Toast.jsx
│   │   │   ├── SolvedOverlay.jsx
│   │   │   ├── Controls.jsx
│   │   │   └── StatusBar.jsx
│   │   └── App.jsx
│   ├── index.html
│   └── package.json
│
└── README.md
```

---

## How to Run Locally

### Requirements
- Python 3.10+
- Node.js 18+

---

### Backend

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
python manage.py runserver
```

Backend will be available at:
```
http://127.0.0.1:8000
```

---

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend will be available at:
```
http://localhost:5173
```

---

## Game Controls

### Mouse (UI)
- Arrow buttons → Move robot
- **Pick** → Pick the top circle from the current cell
- **Drop** → Drop the held circle onto the current cell
- **Reset** → Reset the game (randomized board)
- **Download CSV** → Export movement history

### Keyboard Shortcuts
- **↑ ↓ ← →** : Move robot
- **H** : Pick
- **D** : Drop
- **R** : Reset

---

## Stacking Rules

- **RED**: cannot have any circle above it
- **GREEN**: can have any color above it
- **BLUE**: only **RED** can be placed above it

Invalid actions are rejected by the backend and shown as non-blocking toast notifications.

---

## Solved State

The game is considered solved when **all circles are stacked in the rightmost column**.

When solved:
- Mouse and keyboard input are locked
- A celebration overlay is shown
- Only **Reset** and **Download CSV** actions remain available

---

## API Endpoints

- `GET /state` — get current game state
- `POST /reset` — reset game (randomized)
- `POST /command` — send robot command
- `GET /history` — movement history (JSON)
- `GET /history.csv` — movement history (CSV)

---

## Design Notes

- Backend is the **single source of truth** for all rules and validation
- Game state and history are stored **in memory**
- Frontend prevents invalid actions where possible; backend enforces all rules
- Framer Motion is used for smooth, lightweight animations
- After solving, the board is intentionally locked

---

Thank you for the opportunity.
