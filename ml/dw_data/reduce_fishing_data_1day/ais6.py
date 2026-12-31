
import pandas as pd
import numpy as np
import geopandas as gpd
import math
import time

from pyproj import Geod
from shapely.geometry import LineString, MultiLineString, GeometryCollection
from sklearn.neighbors import BallTree

start_time = time.perf_counter()

# -----------------------------------------
# 1. Load fishing activity
# -----------------------------------------

fishing_file = (
    "fishing_data/"
    "fleet-daily-csvs-100-v3-2024-01-01.csv"
)

df = pd.read_csv(fishing_file)

df = df[
    (df["cell_ll_lat"].between(-40, 30)) &
    (df["cell_ll_lon"].between(20, 120)) &
    (df["fishing_hours"] > 0)
].copy()

# Calculate centre of each 0.01-degree grid cell
df["longitude"] = df["cell_ll_lon"] + 0.005
df["latitude"] = df["cell_ll_lat"] + 0.005

print("Fishing records:", len(df))

# -----------------------------------------
# 2. Load submarine cable routes
# -----------------------------------------

cables = gpd.read_file("cable-geo.json")

cables = cables[
    cables.geometry.notna() &
    ~cables.geometry.is_empty
]

print("Cable features:", len(cables))

# -----------------------------------------
# 3. Prepare geodesic cable sampling
# -----------------------------------------

geod = Geod(ellps="WGS84")

SAMPLE_SPACING_METRES = 500

cable_points = []

def extract_lines(geometry):
    """Extract LineStrings from any supported geometry."""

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


def sample_line(line):
    """Generate points along a line using geodesic interpolation."""

    coordinates = list(line.coords)

    for i in range(len(coordinates) - 1):

        lon1, lat1 = coordinates[i][:2]
        lon2, lat2 = coordinates[i + 1][:2]

        cable_points.append((lat1, lon1))

        _, _, distance = geod.inv(
            lon1, lat1,
            lon2, lat2
        )

        number_of_intermediate_points = max(
            0,
            math.ceil(
                abs(distance) / SAMPLE_SPACING_METRES
            ) - 1
        )

        if number_of_intermediate_points > 0:

            intermediate = geod.npts(
                lon1,
                lat1,
                lon2,
                lat2,
                number_of_intermediate_points
            )

            for lon, lat in intermediate:
                cable_points.append((lat, lon))

    # Include final endpoint
    lon, lat = coordinates[-1][:2]
    cable_points.append((lat, lon))


print("\nSampling cable routes...")

for geometry in cables.geometry:

    for line in extract_lines(geometry):
        if len(line.coords) >= 2:
            sample_line(line)

cable_coordinates = np.asarray(
    cable_points,
    dtype=np.float64
)

if len(cable_coordinates) == 0:
    raise ValueError("No cable points were generated.")

print("Generated cable sample points:", len(cable_coordinates))

# -----------------------------------------
# 4. Build BallTree
# -----------------------------------------

print("\nBuilding BallTree...")

# BallTree Haversine expects [latitude, longitude]
# in radians.

cable_radians = np.radians(cable_coordinates)

tree = BallTree(
    cable_radians,
    metric="haversine"
)

# -----------------------------------------
# 5. Query nearest cable samples
# -----------------------------------------

print("Calculating nearest cable distances...")

fishing_coordinates = df[
    ["latitude", "longitude"]
].to_numpy()

fishing_radians = np.radians(
    fishing_coordinates
)

distances, indices = tree.query(
    fishing_radians,
    k=1
)

# Mean Earth radius in kilometres
EARTH_RADIUS_KM = 6371.0088

df["nearest_cable_km"] = (
    distances[:, 0] * EARTH_RADIUS_KM
)

# -----------------------------------------
# 6. Create distance categories
# -----------------------------------------

df["distance_band"] = pd.cut(
    df["nearest_cable_km"],
    bins=[0, 1, 5, 10, 25, float("inf")],
    labels=[
        "0-1 km",
        "1-5 km",
        "5-10 km",
        "10-25 km",
        "Above 25 km"
    ],
    include_lowest=True
)

# -----------------------------------------
# 7. Export results
# -----------------------------------------

df.to_csv(
    "fishing_cable_distance_geodesic.csv",
    index=False
)

print("\nGeodesic distance analysis completed!")

print("\nDistance band summary:")

print(
    df.groupby(
        "distance_band",
        observed=False
    )["fishing_hours"].agg(["count", "sum"])
)

print("\nDistance statistics:")

print(df["nearest_cable_km"].describe())

print(
    "\nTotal execution time:",
    round(time.perf_counter() - start_time, 2),
    "seconds"
)
