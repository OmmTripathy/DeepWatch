import pandas as pd

# Load dredge analysis
df = pd.read_csv("dredge_cluster_analysis_2024.csv")

# Sort by dredge activity
df = df.sort_values("dredge_hours", ascending=False)

# Select top 9 locations
top9 = df.head(9)

# Calculate total and top 9 dredge hours
total_hours = df["dredge_hours"].sum()
top9_hours = top9["dredge_hours"].sum()

print("Total dredge hours:", round(total_hours, 2))
print("Top 9 dredge hours:", round(top9_hours, 2))

print(
    "Top 9 contribution:",
    round(top9_hours / total_hours * 100, 2),
    "%"
)

print("\nTop 9 locations:")
print(
    top9[
        ["grid_lat", "grid_lon", "dredge_hours",
         "active_days", "avg_nearest_cable_km"]
    ].to_string(index=False)
)
