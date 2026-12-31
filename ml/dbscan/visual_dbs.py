import pandas as pd
import matplotlib.pyplot as plt

# Load DBSCAN results
df = pd.read_csv("dbscan_clustered_hotspots_2024.csv")

# Find 10 largest clusters
sizes = df[df["spatial_cluster"] != -1]["spatial_cluster"].value_counts()
top_clusters = sizes.head(10).index

# Separate locations
top = df[df["spatial_cluster"].isin(top_clusters)]
other = df[~df["spatial_cluster"].isin(top_clusters)]

# Plot
plt.figure(figsize=(12, 7))

plt.scatter(
    other["grid_lon"],
    other["grid_lat"],
    color="lightgrey",
    s=4,
    label="Other clusters"
)

plt.scatter(
    df[df["spatial_cluster"] == -1]["grid_lon"],
    df[df["spatial_cluster"] == -1]["grid_lat"],
    color="black",
    s=4,
    label="Noise"
)

for cluster in top_clusters:

    data = top[top["spatial_cluster"] == cluster]

    plt.scatter(
        data["grid_lon"],
        data["grid_lat"],
        s=5,
        label=f"Cluster {cluster}"
    )

plt.xlabel("Longitude")
plt.ylabel("Latitude")
plt.title("DeepWatch - DBSCAN Geographical Clusters")
plt.legend(markerscale=2, fontsize=8)
plt.grid()
plt.show()
