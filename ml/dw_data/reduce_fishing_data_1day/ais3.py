
import pandas as pd

file = "fishing_data/fleet-daily-csvs-100-v3-2024-01-01.csv"

df = pd.read_csv(file)

# Filter our broad study region
df = df[
    (df["cell_ll_lat"].between(-40, 30)) &
    (df["cell_ll_lon"].between(20, 120)) &
    (df["fishing_hours"] > 0)
].copy()

# Convert lower-left grid coordinates to cell centres
df["longitude"] = df["cell_ll_lon"] + 0.005
df["latitude"] = df["cell_ll_lat"] + 0.005

df.to_csv("indian_ocean_fishing_map.csv", index=False)

print("Rows exported:", len(df))
print("File created: indian_ocean_fishing_map.csv")
