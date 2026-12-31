import pandas as pd
from sklearn.cluster import KMeans

scaled = pd.read_csv("../scaled_features_2024.csv")
df = pd.read_csv("../hotspot_features_2024.csv")

X = scaled.drop(columns=["grid_lat", "grid_lon"])

# Train final K-Means model
model = KMeans(n_clusters=3, random_state=42, n_init=10)
df["cluster"] = model.fit_predict(X)

# Save results
df.to_csv("kmeans_clustered_hotspots_2024.csv", index=False)

# Display cluster sizes
print("Cluster sizes:")
print(df["cluster"].value_counts().sort_index())

print("\nClustered dataset saved!")
