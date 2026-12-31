import pandas as pd
import matplotlib.pyplot as plt

# Load clustered dataset
df = pd.read_csv("kmeans_clustered_hotspots_2024.csv")

colors = {
    0: "purple",
    1: "teal",
    2: "orange"
}

plt.figure(figsize=(12, 7))

for cluster in [0, 1, 2]:

    data = df[df["cluster"] == cluster]

    plt.scatter(data["grid_lon"], data["grid_lat"], color=colors[cluster], label=f"Cluster {cluster}", s=5)

plt.xlabel("Longitude")
plt.ylabel("Latitude")
plt.title("DeepWatch - Fishing Behaviour Clusters")
plt.legend()
plt.grid()
plt.show()