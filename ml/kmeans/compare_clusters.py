import numpy as np
import pandas as pd
from sklearn.cluster import KMeans


# Load datasets
scaled = pd.read_csv("../scaled_features_2024.csv")
original = pd.read_csv("../hotspot_features_2024.csv")

original["fishing_hours"] = np.expm1(original["log_fishing_hours"])
original["active_days"] = original["active_day_ratio"] * 366

X = scaled.drop(columns=["grid_lat", "grid_lon"])


# Compare K=2 and K=3
for k in [2, 3]:

    model = KMeans(n_clusters=k, random_state=42, n_init=10)
    labels = model.fit_predict(X)

    result = original.copy()
    result["cluster"] = labels

    print("\n========== K =", k, "==========")

    print("\nCluster sizes:")
    print(result["cluster"].value_counts().sort_index())

    print("\nCluster characteristics:")
    print(
        result.groupby("cluster")[
            ["fishing_hours", "active_days",
             "trawler_share", "dredge_share",
             "longline_share", "avg_nearest_cable_km"]
        ].mean().round(3)
    )
