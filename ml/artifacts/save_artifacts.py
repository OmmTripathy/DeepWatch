import pandas as pd
import joblib

from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans

# Load prepared features
df = pd.read_csv("../hotspot_features_2024.csv")

# Select the same six features used during training
X = df.drop(columns=["grid_lat", "grid_lon", "other_gear_share"])

# Scale the features
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# Train final K-Means model
model = KMeans(
    n_clusters=3,
    random_state=42,
    n_init=10
)

df["cluster"] = model.fit_predict(X_scaled)

# Save scaler and model
joblib.dump(scaler, "deepwatch_scaler.pkl")
joblib.dump(model, "deepwatch_kmeans.pkl")

# Save clustered dataset
df.to_csv("kmeans_clustered_hotspots_2024.csv", index=False)

print("ML artifacts saved successfully!")