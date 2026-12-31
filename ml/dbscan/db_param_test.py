import pandas as pd
import numpy as np
from sklearn.cluster import DBSCAN

# Load hotspot dataset
df = pd.read_csv("../hotspot_characteristics_2024.csv")

# Select geographical coordinates
coords = df[["grid_lat", "grid_lon"]].values

# Convert coordinates to radians
coords_rad = np.radians(coords)

# Test different epsilon values
for eps_km in [15, 20, 25]:

    model = DBSCAN(
        eps=eps_km / 6371,
        min_samples=5,
        metric="haversine",
        algorithm="ball_tree"
    )

    labels = model.fit_predict(coords_rad)

    clusters = len(set(labels)) - (1 if -1 in labels else 0)
    noise = list(labels).count(-1)

    print("\nEpsilon:", eps_km, "km")
    print("Clusters:", clusters)
    print("Noise points:", noise)
    print("Noise percentage:", round(noise / len(df) * 100, 2), "%")
