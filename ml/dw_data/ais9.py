
import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

INPUT_FILE = BASE_DIR / "deepwatch_fishing_exposure_2024.csv"
OUTPUT_FILE = BASE_DIR / "spatial_hotspots_2024.csv"

# Aggregate data in chunks to avoid loading 35 million rows
chunk_size = 500_000

hotspot_data = {}

for chunk in pd.read_csv(INPUT_FILE, chunksize=chunk_size):

    # Focus on fishing activity within 5 km of nearest cable
    nearby = chunk[chunk["nearest_cable_km"] <= 5].copy()

    # Create 0.1-degree geographical grid cells
    nearby["grid_lat"] = (
        nearby["latitude"] // 0.1
    ) * 0.1

    nearby["grid_lon"] = (
        nearby["longitude"] // 0.1
    ) * 0.1

    grouped = nearby.groupby(
        ["grid_lat", "grid_lon"],
        as_index=False
    ).agg(
        fishing_hours=("fishing_hours", "sum"),
        fishing_records=("fishing_hours", "size")
    )

    for row in grouped.itertuples(index=False):
        key = (row.grid_lat, row.grid_lon)

        if key not in hotspot_data:
            hotspot_data[key] = [0, 0]

        hotspot_data[key][0] += row.fishing_hours
        hotspot_data[key][1] += row.fishing_records

# Convert aggregated results to DataFrame
results = pd.DataFrame([
    {
        "grid_lat": key[0],
        "grid_lon": key[1],
        "fishing_hours": value[0],
        "fishing_records": value[1]
    }
    for key, value in hotspot_data.items()
])

results = results.sort_values(
    "fishing_hours",
    ascending=False
)

results.to_csv(OUTPUT_FILE, index=False)

print("Total hotspot grid cells:", len(results))
print("\nTOP 20 SPATIAL HOTSPOTS")
print(results.head(20).to_string(index=False))

print("\nSaved:", OUTPUT_FILE)
