import pandas as pd
import numpy as np


# Load hotspot dataset
df = pd.read_csv("hotspot_characteristics_2024.csv")
print("Original records:", len(df))


# Calculate remaining gear hours (Trawler, dredge, and drifting longline --- are three common types of commercial fishing vessels to catch fish)
total = df["fishing_hours"]
df["other_gear_hours"] = (total - df["trawler_hours"] - df["dredge_hours"] - df["drifting_longline_hours"])


# Feature engineering
df["log_fishing_hours"] = np.log1p(df["fishing_hours"])

df["active_day_ratio"] = df["active_days"] / 366

df["trawler_share"] = df["trawler_hours"] / total
df["dredge_share"] = df["dredge_hours"] / total
df["longline_share"] = df["drifting_longline_hours"] / total
df["other_gear_share"] = df["other_gear_hours"] / total


# Select required columns
features = [
    "log_fishing_hours",
    "active_day_ratio",
    "trawler_share",
    "dredge_share",
    "longline_share",
    "other_gear_share",
    "avg_nearest_cable_km"
]

new_df = df[["grid_lat", "grid_lon"] + features]

# Handle missing values
new_df = new_df.replace([np.inf, -np.inf], np.nan)
new_df = new_df.dropna()

# Save dataset
new_df.to_csv("hotspot_features_2024.csv", index=False)

print("\nML dataset created!")
print("Final records:", len(new_df))
print(new_df.head())
