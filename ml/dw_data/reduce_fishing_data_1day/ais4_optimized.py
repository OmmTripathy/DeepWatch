
import pandas as pd
import geopandas as gpd
import numpy as np
from shapely import STRtree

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

df["longitude"] = df["cell_ll_lon"] + 0.005
df["latitude"] = df["cell_ll_lat"] + 0.005

print("Fishing records:", len(df))

# -----------------------------------------
# 2. Create fishing GeoDataFrame
# -----------------------------------------

fishing = gpd.GeoDataFrame(
    df,
    geometry=gpd.points_from_xy(
        df["longitude"],
        df["latitude"]
    ),
    crs="EPSG:4326"
)

# -----------------------------------------
# 3. Load cable routes
# -----------------------------------------

cables = gpd.read_file("cable-geo.json")

cables = cables[
    cables.geometry.notna() &
    ~cables.geometry.is_empty
].copy()

print("Cable features:", len(cables))

# -----------------------------------------
# 4. Choose projected CRS
# -----------------------------------------

# Azimuthal Equidistant projection centred
# approximately on our Indian Ocean study region.

projected_crs = (
    "+proj=aeqd +lat_0=-5 +lon_0=70 "
    "+datum=WGS84 +units=m +no_defs"
)

fishing_projected = fishing.to_crs(projected_crs)
cables_projected = cables.to_crs(projected_crs)

# -----------------------------------------
# 5. Build spatial index
# -----------------------------------------

cable_geometries = cables_projected.geometry.to_numpy()

tree = STRtree(cable_geometries)


# -----------------------------------------
# 6. Find nearest cable for every point
# -----------------------------------------

point_geometries = (
    fishing_projected.geometry.to_numpy()
)

indices, distances = tree.query_nearest(
    point_geometries,
    return_distance=True,
    all_matches=False
)

# Extract matching cable indices
point_indices = indices[0]
cable_indices = indices[1]

# Distances are already in metres
nearest_distances = np.empty(len(point_geometries))

nearest_distances[point_indices] = distances

fishing_projected["nearest_cable_km"] = (
    nearest_distances / 1000
)


# -----------------------------------------
# 7. Create distance bands
# -----------------------------------------

fishing_projected["distance_band"] = pd.cut(
    fishing_projected["nearest_cable_km"],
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
# 8. Export results
# -----------------------------------------

result = pd.DataFrame(
    fishing_projected.drop(columns="geometry")
)

result.to_csv(
    "fishing_cable_distance_optimized.csv",
    index=False
)

print("\nOptimized distance analysis completed!")

print("\nDistance band summary:")

print(
    result.groupby(
        "distance_band",
        observed=False
    )["fishing_hours"].agg(["count", "sum"])
)

print("\nDistance statistics:")

print(
    result["nearest_cable_km"].describe()
)
