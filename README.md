# DeepWatch

Full-stack fishing-exposure intelligence application for submarine cable infrastructure.

## Stack
- Frontend: React, Vite, MUI, React Router, Axios, TanStack Query, React Leaflet, Recharts
- Backend: FastAPI, PyMongo Async, Pydantic Settings
- Database: MongoDB
- ML: existing project artifacts loaded from `../ml` (kept separate and untouched)

## Features
- Overview dashboard
- Interactive map with cable routes and hotspot points
- Cable explorer and cable exposure summaries
- K-Means behavioural cluster insights
- DBSCAN geographical cluster insights
- Dredge-heavy cluster investigation

## Quick start

### 1. Backend
```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env
uvicorn main:app --reload
```

Edit `backend/.env` and set `MONGODB_URI`.

### 2. Frontend
```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

The frontend expects the backend at `http://localhost:8000`.

### 3. Attach your existing ML folder
Place your existing `ml` folder beside `backend` and `frontend`, at the repository root:

```text
DeepWatch/
├── ml/                 # your existing folder; do not modify it
├── backend/
├── frontend/
└── README.md
```

The backend reads CSV and model artifacts from paths configured in `backend/.env`.
Update those paths to match your actual filenames and folder names. The default paths are documented in `.env.example`.

## Data import
The backend includes a one-time importer:
```bash
python scripts/import_data.py
```
It imports the configured cable GeoJSON, landing-point GeoJSON, hotspot CSV, K-Means CSV, DBSCAN CSV and dredge CSV into MongoDB. Set the source paths in `.env` first.

The importer is safe to rerun: it replaces the corresponding application collections.

## API documentation
After starting FastAPI, open:
- http://localhost:8000/docs
- http://localhost:8000/health

## Notes
- The app reports fishing activity and proximity indicators, not verified cable damage or failure probability.
- Map endpoints return aggregated hotspot points and cable GeoJSON, not the 35-million-row raw dataset.
- DBSCAN results are displayed from the existing fitted dataset; the application does not claim native DBSCAN prediction for unseen locations.
