
import pandas as pd

INPUT_FILE = "deepwatch_fishing_exposure_2024.csv"

summary = None

print("Calculating cable-wise fishing exposure...")

for chunk in pd.read_csv(INPUT_FILE, chunksize=500_000):

    # Only fishing activity within 5 km
    near = chunk[
        chunk["nearest_cable_km"] <= 5
    ].copy()

    if near.empty:
        continue

    grouped = (
        near.groupby(
            [
                "nearest_cable_id",
                "nearest_cable_name",
                "geartype"
            ]
        )
        .agg(
            records=("fishing_hours", "size"),
            fishing_hours=("fishing_hours", "sum")
        )
    )

    if summary is None:
        summary = grouped
    else:
        summary = summary.add(
            grouped,
            fill_value=0
        )

    print("Processed another chunk...", flush=True)


# Save cable + gear results
summary.to_csv("cable_gear_exposure_2024.csv")

# Combine gear categories for each cable
cable_summary = (
    summary.groupby(
        level=["nearest_cable_id", "nearest_cable_name"]
    )
    .sum()
    .sort_values(
        "fishing_hours",
        ascending=False
    )
)

cable_summary.to_csv("cable_exposure_2024.csv")

print("\nTOP 20 CABLES BY NEARBY FISHING HOURS")
print(cable_summary.head(20).to_string())

print("\nSaved:")
print("cable_gear_exposure_2024.csv")
print("cable_exposure_2024.csv")
