
import pandas as pd
import glob
import os

folder = "fishing_data"

files = sorted(glob.glob(os.path.join(folder, "*.csv")))

print("Total CSV files:", len(files))

total_rows = 0
region_rows = 0
sample = []

for file in files[:5]:

    print("\nInspecting:", os.path.basename(file))

    for chunk in pd.read_csv(file, chunksize=100000):

        total_rows += len(chunk)

        # Broad Indian Ocean region
        region = chunk[
            (chunk["cell_ll_lat"] >= -40) &
            (chunk["cell_ll_lat"] <= 30) &
            (chunk["cell_ll_lon"] >= 20) &
            (chunk["cell_ll_lon"] <= 120)
        ]

        region_rows += len(region)

        if len(sample) < 10000:
            sample.append(region.head(10000 - len(sample)))

print("\nTotal rows inspected:", total_rows)
print("Rows in Indian Ocean region:", region_rows)

if sample:
    result = pd.concat(sample, ignore_index=True)
    result.to_csv("indian_ocean_sample.csv", index=False)

    print("Sample saved:", len(result), "rows")
