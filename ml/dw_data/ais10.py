
import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

INPUT_FILE = BASE_DIR / "deepwatch_fishing_exposure_2024.csv"
OUTPUT_FILE = BASE_DIR / "hotspot_characteristics_2024.csv"

CHUNK_SIZE = 500_000

# Store aggregate information for each geographical cell
hotspots = {}

for chunk in pd.read_csv(INPUT_FILE, chunksize=CHUNK_SIZE):

    # Only observations within 5 km of their nearest cable
    chunk = chunk[chunk["nearest_cable_km"] <= 5].copy()

    chunk["grid_lat"] = (chunk["latitude"] // 0.1) * 0.1
    chunk["grid_lon"] = (chunk["longitude"] // 0.1) * 0.1

    grouped = chunk.groupby(
        ["grid_lat", "grid_lon"]
    )

    for (lat, lon), group in grouped:

        key = (lat, lon)

        if key not in hotspots:
            hotspots[key] = {
                "fishing_hours": 0,
                "records": 0,
                "active_days": set(),
                "gear_types": set(),
                "trawler_hours": 0,
                "dredge_hours": 0,
                "longline_hours": 0,
                "distance_sum": 0,
                "distance_count": 0,
                "nearest_cables": {}
            }

        data = hotspots[key]

        data["fishing_hours"] += group["fishing_hours"].sum()
        data["records"] += len(group)

        data["active_days"].update(group["date"].unique())
        data["gear_types"].update(group["geartype"].dropna().unique())

        data["trawler_hours"] += group.loc[
            group["geartype"] == "trawlers", "fishing_hours"
        ].sum()

        data["dredge_hours"] += group.loc[
            group["geartype"] == "dredge_fishing", "fishing_hours"
        ].sum()

        data["longline_hours"] += group.loc[
            group["geartype"] == "drifting_longlines", "fishing_hours"
        ].sum()

        data["distance_sum"] += group["nearest_cable_km"].sum()
        data["distance_count"] += len(group)

        for cable, count in group["nearest_cable_name"].value_counts().items():
            data["nearest_cables"][cable] = (
                data["nearest_cables"].get(cable, 0) + count
            )

# Convert to final dataset
results = []

for (lat, lon), data in hotspots.items():

    results.append({
        "grid_lat": lat,
        "grid_lon": lon,
        "fishing_hours": data["fishing_hours"],
        "records": data["records"],
        "active_days": len(data["active_days"]),
        "avg_hours_per_active_day": (
            data["fishing_hours"] / len(data["active_days"])
        ),
        "gear_type_count": len(data["gear_types"]),
        "trawler_hours": data["trawler_hours"],
        "dredge_hours": data["dredge_hours"],
        "drifting_longline_hours": data["longline_hours"],
        "avg_nearest_cable_km": (
            data["distance_sum"] / data["distance_count"]
        ),
        "most_associated_cable": max(
            data["nearest_cables"],
            key=data["nearest_cables"].get
        )
    })

df = pd.DataFrame(results)

df = df.sort_values("fishing_hours", ascending=False)

df.to_csv(OUTPUT_FILE, index=False)

print("Total hotspot cells:", len(df))
print("\nTOP 20 HOTSPOTS WITH CHARACTERISTICS")
print(df.head(20).to_string(index=False))

print("\nSaved:", OUTPUT_FILE)
