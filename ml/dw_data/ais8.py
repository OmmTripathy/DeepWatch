
import pandas as pd
import geopandas as gpd

from pathlib import Path
from pyproj import Geod
from shapely.geometry import box

BASE_DIR = Path(__file__).resolve().parent

CABLE_FILE = BASE_DIR / "cable-geo.json"
EXPOSURE_FILE = BASE_DIR / "cable_exposure_2024.csv"

OUTPUT_FILE = BASE_DIR / "cable_length_exposure_2024.csv"

# Our existing study window
LAT_MIN, LAT_MAX = -40, 30
LON_MIN, LON_MAX = 20, 120

# Small margin to include cable routes just outside
# the study window that may be close to fishing cells.
MARGIN = 0.5

geod = Geod(ellps="WGS84")


def extract_lines(geometry):

    if geometry is None or geometry.is_empty:
        return []

    if geometry.geom_type == "LineString":
        return [geometry]

    if geometry.geom_type in (
        "MultiLineString",
        "GeometryCollection"
    ):
        lines = []

        for part in geometry.geoms:
            lines.extend(extract_lines(part))

        return lines

    return []


print("Loading cable routes...")

cables = gpd.read_file(CABLE_FILE)

if cables.crs is not None and cables.crs.to_epsg() != 4326:
    cables = cables.to_crs("EPSG:4326")

study_window = box(
    LON_MIN,
    LAT_MIN,
    LON_MAX,
    LAT_MAX
)

expanded_window = box(
    LON_MIN - MARGIN,
    LAT_MIN - MARGIN,
    LON_MAX + MARGIN,
    LAT_MAX + MARGIN
)

results = []

print("Calculating cable lengths...")

for _, row in cables.iterrows():

    geometry = row.geometry

    if geometry is None or geometry.is_empty:
        continue

    # Full mapped cable length
    total_length = sum(
        geod.geometry_length(line)
        for line in extract_lines(geometry)
    )

    # Length within the original study window
    inside_geometry = geometry.intersection(study_window)

    inside_length = sum(
        geod.geometry_length(line)
        for line in extract_lines(inside_geometry)
    )

    # Length within the expanded window
    nearby_geometry = geometry.intersection(expanded_window)

    nearby_length = sum(
        geod.geometry_length(line)
        for line in extract_lines(nearby_geometry)
    )

    results.append({
        "nearest_cable_id": str(row["id"]),
        "nearest_cable_name": str(row["name"]),
        "total_route_km": total_length / 1000,
        "route_km_inside_window": inside_length / 1000,
        "route_km_expanded_window": nearby_length / 1000
    })


lengths = pd.DataFrame(results)

# Combine multiple features belonging to the same cable.
lengths = (
    lengths.groupby(
        ["nearest_cable_id", "nearest_cable_name"],
        as_index=False
    )
    .agg({
        "total_route_km": "sum",
        "route_km_inside_window": "sum",
        "route_km_expanded_window": "sum"
    })
)

print("\nLoading cable exposure results...")

exposure = pd.read_csv(
    EXPOSURE_FILE,
    index_col=[0, 1]
).reset_index()

# Merge cable lengths with fishing exposure.
final = exposure.merge(
    lengths,
    on=["nearest_cable_id", "nearest_cable_name"],
    how="left"
)

# Exposure normalized by nearby mapped route length.
final["hours_per_100km"] = (
    final["fishing_hours"]
    / final["route_km_expanded_window"].replace(0, float("nan"))
    * 100
)

final = final.sort_values(
    "fishing_hours",
    ascending=False
)

final.to_csv(OUTPUT_FILE, index=False)

print("\nTOP 20 BY TOTAL FISHING HOURS")

print(
    final.sort_values(
        "fishing_hours",
        ascending=False
    ).head(20).to_string(index=False)
)

print("\nTOP 20 BY FISHING HOURS PER 100 KM")

print(
    final.sort_values(
        "hours_per_100km",
        ascending=False
    ).head(20).to_string(index=False)
)

print("\nSaved:", OUTPUT_FILE)
