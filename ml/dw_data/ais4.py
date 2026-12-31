import pandas as pd

file = "deepwatch_fishing_exposure_2024.csv"

df = pd.read_csv(file)

print("Total records:", len(df))

print("\nDate range:")
print(df["date"].min(), "to", df["date"].max())

print("\nUnique dates:", df["date"].nunique())

print("\nDistance band summary:")
print(
    df.groupby("distance_band", observed=False)
      .agg(
          records=("fishing_hours", "count"),
          total_fishing_hours=("fishing_hours", "sum")
      )
)

print("\nGear types:")
print(df["geartype"].value_counts())

print("\nNearest cable examples:")
print(
    df[
        ["nearest_cable_name", "nearest_cable_km", "distance_band"]
    ].head(10)
)