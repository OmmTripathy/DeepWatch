import pandas as pd

# Load datasets
kmeans = pd.read_csv("../kmeans/kmeans_clustered_hotspots_2024.csv")
dbscan = pd.read_csv("../dbscan/dbscan_clustered_hotspots_2024.csv")
hotspots = pd.read_csv("../hotspot_characteristics_2024.csv")

# Select dredge-dominated locations
dredge = kmeans[kmeans["cluster"] == 2]

# Add DBSCAN cluster labels
dredge = pd.merge(
    dredge,
    dbscan[["grid_lat", "grid_lon", "spatial_cluster"]],
    on=["grid_lat", "grid_lon"]
)

# Add original fishing measurements
dredge = pd.merge(
    dredge,
    hotspots[["grid_lat", "grid_lon", "fishing_hours", "dredge_hours", "trawler_hours", "active_days"]],
    on=["grid_lat", "grid_lon"]
)

# Select useful columns
result = dredge[
    [
        "grid_lat",
        "grid_lon",
        "fishing_hours",
        "dredge_hours",
        "trawler_hours",
        "active_days",
        "avg_nearest_cable_km",
        "spatial_cluster"
    ]
]

# Display results
print("Dredge-dominated locations:", len(result))
print("\nDredge exposure details:")
print(result.sort_values("dredge_hours", ascending=False).to_string(index=False))

# Summary
print("\nSummary:")
print(result[["fishing_hours", "dredge_hours",
              "active_days", "avg_nearest_cable_km"]].describe().round(2))

# Save results
result.to_csv("dredge_cluster_analysis_2024.csv", index=False)

print("\nAnalysis saved!")
