
import pandas as pd

# Load saved gear-distance summary
df = pd.read_csv(
    "gear_distance_summary_2024.csv",
    index_col=[0, 1]
)

df = df.reset_index()

# Total activity for each gear type
summary = df.groupby("geartype").agg(
    total_records=("records", "sum"),
    total_hours=("fishing_hours", "sum")
)

# Activity within 5 km
near_5 = df[
    df["distance_band"].isin(["0-1 km", "1-5 km"])
].groupby("geartype").agg(
    records_within_5km=("records", "sum"),
    hours_within_5km=("fishing_hours", "sum")
)

# Activity within 25 km
near_25 = df[
    df["distance_band"].isin([
        "0-1 km",
        "1-5 km",
        "5-10 km",
        "10-25 km"
    ])
].groupby("geartype").agg(
    records_within_25km=("records", "sum"),
    hours_within_25km=("fishing_hours", "sum")
)

result = summary.join(near_5).join(near_25)

# Calculate percentages
result["records_pct_5km"] = (
    result["records_within_5km"]
    / result["total_records"] * 100
)

result["hours_pct_5km"] = (
    result["hours_within_5km"]
    / result["total_hours"] * 100
)

result["records_pct_25km"] = (
    result["records_within_25km"]
    / result["total_records"] * 100
)

result["hours_pct_25km"] = (
    result["hours_within_25km"]
    / result["total_hours"] * 100
)

result = result.sort_values(
    "hours_pct_5km",
    ascending=False
)

print("\nGEAR-WISE CABLE PROXIMITY ANALYSIS\n")
print(result.round(2).to_string())

result.to_csv("gear_exposure_percentages_2024.csv")

print("\nSaved: gear_exposure_percentages_2024.csv")
