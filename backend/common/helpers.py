import csv
from functools import lru_cache
from pathlib import Path
from bson import ObjectId

# Regional study window documented in ml/ml.md (Indian Ocean to Western Pacific)
STUDY_REGION_BOUNDS = {
    "lat_min": -40.0,
    "lat_max": 30.0,
    "lon_min": 20.0,
    "lon_max": 120.0,
    "label": "40°S–30°N, 20°E–120°E",
}

NEAR_CABLE_BANDS = {"0-1 km", "1-5 km"}
_BACKEND_DIR = Path(__file__).resolve().parents[1]


def serialize_document(document):
    document["_id"] = str(document["_id"])
    return document


def safe_float(value, default=0.0):
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def safe_int(value, default=0):
    try:
        return int(float(value))
    except (TypeError, ValueError):
        return default


def resolve_data_path(raw_path: str) -> Path:
    path = Path(raw_path)
    if path.exists():
        return path
    backend_relative = (_BACKEND_DIR / path).resolve()
    if backend_relative.exists():
        return backend_relative
    return path


def geometry_in_region(geometry, bounds=None) -> bool:
    if not geometry:
        return False
    coords = geometry.get("coordinates")
    if not coords:
        return False
    region = bounds or STUDY_REGION_BOUNDS
    lat_min = region["lat_min"]
    lat_max = region["lat_max"]
    lon_min = region["lon_min"]
    lon_max = region["lon_max"]

    def has_point_in_bounds(node) -> bool:
        if not isinstance(node, (list, tuple)) or not node:
            return False
        if isinstance(node[0], (int, float)):
            if len(node) < 2:
                return False
            lon, lat = node[0], node[1]
            return lat_min <= lat <= lat_max and lon_min <= lon <= lon_max
        return any(has_point_in_bounds(child) for child in node)

    return has_point_in_bounds(coords)


@lru_cache(maxsize=8)
def load_csv_rows(raw_path: str) -> tuple:
    path = resolve_data_path(raw_path)
    if not path.exists():
        return ()
    with open(path, "r", encoding="utf-8", newline="") as file:
        return tuple(csv.DictReader(file))
