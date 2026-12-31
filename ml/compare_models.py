import pandas as pd


kmeans = pd.read_csv("kmeans/kmeans_clustered_hotspots_2024.csv")
dbscan = pd.read_csv("dbscan/dbscan_clustered_hotspots_2024.csv")


kmeans = kmeans[["grid_lat", "grid_lon", "cluster"]]
dbscan = dbscan[["grid_lat", "grid_lon", "spatial_cluster"]]


df = pd.merge(kmeans, dbscan, on=["grid_lat", "grid_lon"])

# Find 10 largest geographical clusters
top_clusters = (
    df[df["spatial_cluster"] != -1]
    ["spatial_cluster"]
    .value_counts()
    .head(10)
    .index
)

df = df[df["spatial_cluster"].isin(top_clusters)]

# Compare behavioural clusters within geographical clusters
result = pd.crosstab(df["spatial_cluster"], df["cluster"])

print("Behavioural cluster distribution:")
print(result)

# Percentage distribution
percentage = pd.crosstab(
    df["spatial_cluster"],
    df["cluster"],
    normalize="index"
) * 100

print("\nPercentage distribution:")
print(percentage.round(2))
