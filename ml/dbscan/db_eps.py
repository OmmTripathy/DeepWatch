import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
from sklearn.neighbors import NearestNeighbors

# Load hotspot dataset
df = pd.read_csv("../hotspot_characteristics_2024.csv")

# Select coordinates
coords = df[["grid_lat", "grid_lon"]].values

# Convert degrees to radians
coords_rad = np.radians(coords)

# Find 5 nearest neighbours
neighbors = NearestNeighbors(
    n_neighbors=5,
    metric="haversine",
    algorithm="ball_tree"
)

neighbors.fit(coords_rad)

distances, indices = neighbors.kneighbors(coords_rad)

# Convert distance to kilometres
distances_km = distances[:, 4] * 6371

# Sort distances
distances_km = np.sort(distances_km)

# Plot k-distance graph
plt.figure(figsize=(10, 6))
plt.plot(distances_km)

plt.xlabel("Data Points")
plt.ylabel("Distance to 5th Nearest Neighbour (km)")
plt.title("DBSCAN - K-Distance Graph")
plt.grid()
plt.show()
