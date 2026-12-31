import pandas as pd
from sklearn.preprocessing import StandardScaler

# Load dataset
df = pd.read_csv("hotspot_features_2024.csv")

# Select features for K-Means
X = df.drop(columns=["grid_lat", "grid_lon", "other_gear_share"])

# Scale features
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# Convert back to DataFrame
scaled_df = pd.DataFrame(X_scaled, columns=X.columns)

# Retain coordinates for mapping later
scaled_df.insert(0, "grid_lon", df["grid_lon"])
scaled_df.insert(0, "grid_lat", df["grid_lat"])

# Save scaled dataset
scaled_df.to_csv("scaled_features_2024.csv", index=False)

print("Feature scaling completed!")
print(scaled_df[X.columns].describe().round(2))