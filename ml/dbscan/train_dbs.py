
import pandas as pd
import numpy as np
from sklearn.cluster import DBSCAN

# Load hotspot dataset
df = pd.read_csv("../hotspot_characteristics_2024.csv")

# Select coordinates
coords = df[["grid_lat", "grid_lon"]].values

# Convert to radians
coords_rad = np.radians(coords)

# Train DBSCAN
model = DBSCAN(
    eps=20 / 6371,
    min_samples=5,
    metric="haversine",
    algorithm="ball_tree"
)

df["spatial_cluster"] = model.fit_predict(coords_rad)

# Save results
df.to_csv("dbscan_clustered_hotspots_2024.csv", index=False)

# Display results
print("Number of clusters:", df["spatial_cluster"].nunique() - (1 if -1 in df["spatial_cluster"].values else 0))

print("\nCluster sizes:")
print(df["spatial_cluster"].value_counts().head(15))

print("\nNoise points:", (df["spatial_cluster"] == -1).sum())

print("\nDBSCAN results saved!")
