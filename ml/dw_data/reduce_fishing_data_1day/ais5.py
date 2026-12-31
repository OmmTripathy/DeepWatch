
import pandas as pd
import geopandas as gpd
import numpy as np
from shapely.ops import nearest_points
from pyproj import Geod

# --------------------------------
# 1. Load optimised results
# --------------------------------

df = pd.read_csv("fishing_cable_distance_optimized.csv")

# Select 100 reproducible sample records
sample = df.sample(
    n=min(100, len(df)),
    random_state=42
).reset_index(drop=True)

# --------------------------------
# 2. Load cable routes
# --------------------------------

cables = gpd.read_file("cable-geo.json")

cables = cables[
    cables.geometry.notna() &
    ~cables.geometry.is_empty
]

# --------------------------------
# 3. Create geographic points
# --------------------------------

points = gpd.GeoSeries(
    gpd.points_from_xy(
        sample["longitude"],
        sample["latitude"]
    ),
    crs="EPSG:4326"
)

# --------------------------------
# 4. Project to the same CRS
# --------------------------------

projected_crs = (
    "+proj=aeqd +lat_0=-5 +lon_0=70 "
    "+datum=WGS84 +units=m +no_defs"
)

points_projected = points.to_crs(projected_crs)
cables_projected = cables.to_crs(projected_crs)

# --------------------------------
# 5. Calculate projected distances
# --------------------------------

projected_distances = []

for point in points_projected:
    distances = cables_projected.distance(point)
    projected_distances.append(distances.min() / 1000)

# --------------------------------
# 6. Independent geodesic check
# --------------------------------

geod = Geod(ellps="WGS84")

geodesic_distances = []

for point in points:
    best_distance = float("inf")

    for cable in cables.geometry:
        nearest = nearest_points(point, cable)[1]

        _, _, distance = geod.inv(
            point.x,
            point.y,
            nearest.x,
            nearest.y
        )

        best_distance = min(best_distance, abs(distance))

    geodesic_distances.append(best_distance / 1000)

# --------------------------------
# 7. Compare
# --------------------------------

comparison = pd.DataFrame({
    "projected_km": projected_distances,
    "geodesic_km": geodesic_distances
})

comparison["difference_km"] = (
    comparison["projected_km"] -
    comparison["geodesic_km"]
).abs()

comparison.to_csv(
    "distance_validation.csv",
    index=False
)

print("\nValidation completed!")
print(comparison.describe())

print(
    "\nMaximum absolute difference:",
    comparison["difference_km"].max(),
    "km"
)

print(
    "\nMean absolute difference:",
    comparison["difference_km"].mean(),
    "km"
)
