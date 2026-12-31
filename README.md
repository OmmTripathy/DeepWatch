# DeepWatch
### Submarine Cable Fishing-Exposure Intelligence Platform

DeepWatch is a data-driven platform that helps explore fishing activity around submarine cable routes.

It combines fishing activity datasets, submarine cable geographic data, and machine learning results to identify areas where fishing activity is geographically close to submarine cable infrastructure.

The goal is to make this information easier to understand through interactive maps, visual dashboards, and machine learning insights.

---

## 1. What does DeepWatch do?

DeepWatch provides a visual way to explore fishing activity and its proximity to submarine cables.

Instead of manually analysing large datasets, users can explore the information through a single web application.

### Main features

**1. Overview Dashboard**
- Displays important statistics about fishing activity.
- Shows the number of analysed fishing grid locations and cable routes.
- Visualises fishing activity and fishing gear distribution.
- Provides a quick overview of the analysed data.

**2. Interactive Map Explorer**
- Displays submarine cable routes on an interactive map.
- Shows fishing activity locations from the dataset.
- Switches between Fishing Activity, K-Means, and DBSCAN map layers.
- Allows users to zoom, pan, and explore different geographical areas.
- Supports focusing on individual cable routes.

**3. Cable Explorer**
- Displays available submarine cable routes.
- Allows users to select individual cables.
- Shows fishing activity assigned to the selected cable through the nearest-cable analysis.

**4. Machine Learning Insights**

DeepWatch presents results from three existing analyses:

- **K-Means Clustering:** Groups fishing locations based on fishing-behaviour characteristics.
- **DBSCAN Clustering:** Identifies geographical clusters of fishing activity and isolated locations.
- **Dredge Analysis:** Examines dredge-heavy fishing locations and their proximity to submarine cables.

---

## Datasets and Data Sources

DeepWatch uses fishing-effort data and geographical datasets describing submarine cable infrastructure.

1. Global Fishing Watch – AIS Apparent Fishing Effort

Source: Global Fishing Watch – Public Fishing Effort Dataset

Dataset: AIS Apparent Fishing Effort

Version: v3

Study year: 2024

Data source: global-fishing-watch.fishing_effort_v3

Selected data: fleet-daily-csvs-10-v3-2024.zip

https://globalfishingwatch.org/data-download/datasets/public-fishing-effort

2. Submarine Cable Routes

File used: cable-geo.json

Format: GeoJSON

Purpose: Stores submarine cable route geometries and associated cable properties.

https://github.com/stevesong/open_undersea_cable_map?utm_source=chatgpt.com

3. Submarine Cable Landing Points

File used: landing-point-geo.json

Format: GeoJSON

Purpose: Stores geographical locations where submarine cables connect to land.

https://github.com/stevesong/open_undersea_cable_map?utm_source=chatgpt.com

---

## 2. Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, Vite, Material UI |
| Navigation | React Router |
| API communication | Axios |
| Data fetching | TanStack Query |
| Interactive maps | React Leaflet, Leaflet |
| Charts | Recharts |
| Backend | Python, FastAPI |
| Database | MongoDB |
| Database driver | PyMongo Async |
| Configuration | Pydantic Settings |
| Machine Learning | Existing K-Means and DBSCAN analysis, with dredge investigation |

---

## 3. Project Structure

The project is organised by features to keep the code easy to understand and maintain.

```text
DeepWatch/
│
├── ml/                         # Existing ML datasets and artifacts
│   ├── dw_data/
│   ├── kmeans/
│   ├── dbscan/
│   ├── dredge_gear/
│   └── artifacts/
│
├── backend/
│   ├── dashboard/              # Dashboard APIs and calculations
│   ├── map/                    # Map data APIs
│   ├── cables/                 # Cable and exposure APIs
│   ├── ml_insights/            # Machine learning APIs
│   ├── database/               # MongoDB connection and collections
│   ├── scripts/                # Dataset import scripts
│   ├── main.py                 # FastAPI application entry point
│   ├── config.py               # Application configuration
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── dashboard/           # Dashboard page and charts
│   │   ├── map/                 # Interactive map and map controls
│   │   ├── cables/              # Cable explorer
│   │   ├── ml_insights/         # ML results and visualisations
│   │   ├── layout/              # Main application layout
│   │   ├── shared/              # Shared utilities and components
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   ├── vite.config.js
│   └── .env
│
└── README.md
```

The `ml` folder contains the existing machine learning work. It is kept separate from the application so that the frontend and backend can use its datasets and results without modifying the original ML code.

---

## 4. Running the Application

DeepWatch has two parts:

- Backend: handles API requests, database operations, and data processing.
- Frontend: displays the dashboard, maps, charts, and other features.

Both servers must be running for the complete application to work.

### Step 1: Start the Backend

Open a terminal in VS Code or PowerShell.

Navigate to the backend folder:

```powershell
cd backend
```

Activate your Python virtual environment if it is not already active.
```
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env
```

Start the FastAPI server:

```powershell
uvicorn main:app --reload
```

The backend should now be available at:

**http://localhost:8000**

You can also access the API documentation at:

**http://localhost:8000/docs**

Keep this terminal running.

### Step 2: Build and Start the Frontend

Open a second terminal.

Navigate to the frontend folder:

```powershell
cd frontend
```

Install dependencies if you have not already installed them:

```powershell
npm install
```

Build the production version:

```powershell
npm run build
```

Start the preview server:

```powershell
npm run preview
```

The frontend should now be available at:

**http://localhost:5173**

Open this address in your browser to use DeepWatch.

> Note: Vite preview normally uses port 5173. If the terminal displays a different port, open the URL shown in the terminal.

---

## 5. Database and Dataset Setup

DeepWatch uses MongoDB to store and retrieve the data required by the application.

Before running the application, make sure MongoDB is running and the connection details are configured in:

```text
backend/.env
```

The backend reads the configured datasets from the existing `ml` folder.

The datasets include:

- Submarine cable route GeoJSON.
- Cable landing point GeoJSON.
- Fishing hotspot CSV.
- K-Means clustered fishing locations.
- DBSCAN clustered fishing locations.
- Dredge-heavy cluster analysis.

### Importing the datasets

If the MongoDB collections have not been populated yet, run the importer from the backend folder:

```powershell
python scripts/import_data.py
```

This imports the configured datasets into MongoDB.

**Important:** The importer replaces the contents of its corresponding application collections when run. Do not rerun it if you need to preserve manually added records in those collections.

---

## 6. How the Machine Learning Results Are Used

DeepWatch uses existing machine learning outputs rather than retraining models every time the application starts.

### K-Means
Groups fishing locations into behavioural clusters using fishing activity characteristics.

### DBSCAN
Groups geographically related fishing locations and identifies noise points that do not belong to a cluster.

### Dredge Analysis
Examines locations with substantial dredge-associated fishing activity and investigates their geographical relationship with submarine cable routes.

The results are presented through the ML Insights page and can also be explored geographically through the map.

---

## 7. Important Data Limitations

DeepWatch is an exploratory fishing-exposure intelligence platform.

A fishing location near a submarine cable does not automatically mean that the fishing activity contacted, damaged, or threatened the cable.

Keep the following limitations in mind:

- AIS-based fishing activity represents estimated activity, not confirmed seabed contact.
- Fishing gear classifications may contain uncertainty.
- Nearest-cable assignment identifies the closest cable for each analysed fishing location.
- Geographical proximity does not establish actual cable damage.
- The application does not predict cable failures or calculate verified damage probabilities.
- DBSCAN results represent the existing analysed dataset and do not automatically predict clusters for new locations.

These limitations are important when interpreting the dashboard, maps, and machine learning results.

---

## 8. API and Application Health

After starting the backend, you can check whether the API is responding.

| Purpose | URL |
|---|---|
| API documentation | http://localhost:8000/docs |
| Backend health | http://localhost:8000/health |
| Frontend application | http://localhost:4173 |

If the frontend cannot retrieve information, check that MongoDB and the backend are running and that the frontend API URL is configured correctly.

---

## 9. Project Objective

DeepWatch aims to make submarine cable fishing-exposure analysis more accessible by combining geographical data, fishing activity information, and machine learning results in one interactive platform.

It provides a practical way to explore fishing patterns, understand geographical clusters, investigate dredge-heavy locations, and examine their proximity to submarine cable infrastructure.

**DeepWatch — Making submarine cable fishing-exposure data easier to explore and understand.**