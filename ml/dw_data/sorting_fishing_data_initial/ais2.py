
import pandas as pd
import glob
import os
from collections import Counter

folder = "fishing_data"
files = sorted(glob.glob(os.path.join(folder, "*.csv")))[:5]

flags = Counter()
gears = Counter()
dates = set()
grid_cells = set()

total_rows = 0
total_hours = 0
total_fishing_hours = 0
total_mmsi_present = 0

min_lat, max_lat = float("inf"), float("-inf")
min_lon, max_lon = float("inf"), float("-inf")

for file in files:
    print("Processing:", os.path.basename(file))

    for chunk in pd.read_csv(file, chunksize=100000):

        region = chunk[
            (chunk["cell_ll_lat"] >= -40) &
            (chunk["cell_ll_lat"] <= 30) &
            (chunk["cell_ll_lon"] >= 20) &
            (chunk["cell_ll_lon"] <= 120)
        ]

        if region.empty:
            continue

        total_rows += len(region)

        total_hours += region["hours"].sum()
        total_fishing_hours += region["fishing_hours"].sum()
        total_mmsi_present += region["mmsi_present"].sum()

        flags.update(region["flag"].value_counts().to_dict())
        gears.update(region["geartype"].value_counts().to_dict())

        dates.update(region["date"].unique())

        grid_cells.update(
            zip(region["cell_ll_lat"], region["cell_ll_lon"])
        )

        min_lat = min(min_lat, region["cell_ll_lat"].min())
        max_lat = max(max_lat, region["cell_ll_lat"].max())
        min_lon = min(min_lon, region["cell_ll_lon"].min())
        max_lon = max(max_lon, region["cell_ll_lon"].max())

print("\n========== RESULTS ==========")

print("Regional rows:", total_rows)
print("Unique dates:", sorted(dates))
print("Unique grid cells:", len(grid_cells))

print("\nLatitude range:", min_lat, "to", max_lat)
print("Longitude range:", min_lon, "to", max_lon)

print("\nTotal AIS hours:", round(total_hours, 2))
print("Total fishing hours:", round(total_fishing_hours, 2))
print("Sum of mmsi_present:", total_mmsi_present)

print("\nTop 10 flags:")
for name, count in flags.most_common(10):
    print(name, ":", count)

print("\nGear types:")
for name, count in gears.most_common():
    print(name, ":", count)
