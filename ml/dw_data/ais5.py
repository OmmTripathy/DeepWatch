
import pandas as pd

from pathlib import Path

INPUT_FILE = Path("deepwatch_fishing_exposure_2024.csv")

gear_summary = None
monthly_summary = None

print("Analyzing yearly exposure data...")

for chunk in pd.read_csv(INPUT_FILE, chunksize=500_000):

    # Gear type vs distance band
    gear = (
        chunk.groupby(
            ["geartype", "distance_band"],
            observed=True
        )
        .agg(
            records=("fishing_hours", "size"),
            fishing_hours=("fishing_hours", "sum")
        )
    )

    if gear_summary is None:
        gear_summary = gear
    else:
        gear_summary = gear_summary.add(
            gear,
            fill_value=0
        )

    # Month vs distance band
    chunk["month"] = pd.to_datetime(
        chunk["date"]
    ).dt.strftime("%Y-%m")

    monthly = (
        chunk.groupby(
            ["month", "distance_band"],
            observed=True
        )
        .agg(
            records=("fishing_hours", "size"),
            fishing_hours=("fishing_hours", "sum")
        )
    )

    if monthly_summary is None:
        monthly_summary = monthly
    else:
        monthly_summary = monthly_summary.add(
            monthly,
            fill_value=0
        )

    print("Processed another chunk...", flush=True)


# Save results
gear_summary.to_csv("gear_distance_summary_2024.csv")
monthly_summary.to_csv("monthly_distance_summary_2024.csv")

print("\nGear vs distance summary:")
print(gear_summary)

print("\nMonthly summary:")
print(monthly_summary)

print("\nAnalysis completed!")
