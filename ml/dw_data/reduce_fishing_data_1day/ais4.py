
import pandas as pd
import geopandas as gpd
from shapely.geometry import Point

# --------------------------------
# 1. Load fishing activity data
# --------------------------------

fishing_file = "fishing_data/fleet-daily-csvs-100-v3-2024-01-01.csv"

df = pd.read_csv(fishing_file)

# Keep Indian Ocean region and actual fishing detections
df = df[
    (df["cell_ll_lat"].between(-40, 30)) &
    (df["cell_ll_lon"].between(20, 120)) &
    (df["fishing_hours"] > 0)
].copy()

print("Fishing records:", len(df))

# --------------------------------
# 2. Calculate grid cell centres
# --------------------------------

df["longitude"] = df["cell_ll_lon"] + 0.005
df["latitude"] = df["cell_ll_lat"] + 0.005

# --------------------------------
# 3. Convert fishing data to GeoDataFrame
# --------------------------------

fishing_gdf = gpd.GeoDataFrame(
    df,
    geometry=gpd.points_from_xy(
        df["longitude"],
        df["latitude"]
    ),
    crs="EPSG:4326"
)

# --------------------------------
# 4. Load submarine cable routes
# --------------------------------

cables = gpd.read_file("cable-geo.json")

print("Cable features:", len(cables))

# Keep only valid geometries
cables = cables[
    cables.geometry.notna() &
    ~cables.geometry.is_empty
].copy()

# --------------------------------
# 5. Calculate nearest cable distance
# --------------------------------

# Use an ellipsoidal geodesic calculation.
# This avoids inaccurate planar distance calculations
# across our large study region.

from shapely.ops import nearest_points
from pyproj import Geod

geod = Geod(ellps="WGS84")

cable_geometries = list(cables.geometry)

def nearest_cable_distance(point):
    nearest_distance = float("inf")

    for cable in cable_geometries:
        nearest_point = nearest_points(point, cable)[1]

        _, _, distance = geod.inv(
            point.x,
            point.y,
            nearest_point.x,
            nearest_point.y
        )

        nearest_distance = min(
            nearest_distance,
            abs(distance)
        )

    return nearest_distance / 1000

fishing_gdf["nearest_cable_km"] = (
    fishing_gdf.geometry.apply(nearest_cable_distance)
)

# --------------------------------
# 6. Create distance categories
# --------------------------------

fishing_gdf["distance_band"] = pd.cut(
    fishing_gdf["nearest_cable_km"],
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

# --------------------------------
# 7. Export results
# --------------------------------

result = pd.DataFrame(fishing_gdf.drop(columns="geometry"))

result.to_csv(
    "fishing_cable_distance_test.csv",
    index=False
)

print("\nDistance analysis completed!")
print("Output: fishing_cable_distance_test.csv")

print("\nDistance band summary:")
print(
    result.groupby("distance_band", observed=False)
    ["fishing_hours"]
    .agg(["count", "sum"])
)

print("\nNearest cable distance statistics:")
print(result["nearest_cable_km"].describe())
