
import pandas as pd
from sklearn.metrics import silhouette_score

# Load datasets
kmeans = pd.read_csv("kmeans/kmeans_clustered_hotspots_2024.csv")
scaled = pd.read_csv("scaled_features_2024.csv")
dbscan = pd.read_csv("dbscan/dbscan_clustered_hotspots_2024.csv")

# K-Means evaluation
X = scaled.drop(columns=["grid_lat", "grid_lon"])
score = silhouette_score(X, kmeans["cluster"], sample_size=3000, random_state=42)

print("K-MEANS EVALUATION")
print("Silhouette Score:", round(score, 4))
print("\nCluster Sizes:")
print(kmeans["cluster"].value_counts().sort_index())

# DBSCAN evaluation
clusters = dbscan["spatial_cluster"]

total_clusters = len(set(clusters)) - (1 if -1 in clusters.values else 0)
noise = (clusters == -1).sum()

print("\nDBSCAN EVALUATION")
print("Number of Clusters:", total_clusters)
print("Noise Locations:", noise)
print("Noise Percentage:", round(noise / len(dbscan) * 100, 2))
