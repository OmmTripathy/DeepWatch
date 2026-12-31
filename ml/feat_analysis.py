import pandas as pd

# Load ML dataset
df = pd.read_csv("hotspot_features_2024.csv")

# Select only ML features (exclude coordinates)
df = df.drop(columns=["grid_lat", "grid_lon", "other_gear_share"])

# Feature statistics
print("Feature Statistics:")
print(df.describe().round(3))

# Pearson correlation
corr = df.corr(method="pearson")

print("\nFeature Correlation:")
print(corr.round(2))
