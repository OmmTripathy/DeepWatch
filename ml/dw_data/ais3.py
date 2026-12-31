
from pathlib import Path
import time
import math

import numpy as np
import pandas as pd
import geopandas as gpd

from pyproj import Geod
from sklearn.neighbors import BallTree


# --------------------------------------------------
# 1. PATHS AND SETTINGS
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent

CABLE_FILE = BASE_DIR / "cable-geo.json"
FISHING_DIR = BASE_DIR / "fishing_data"

OUTPUT_FILE = BASE_DIR / "deepwatch_fishing_exposure_2024.csv"

LAT_MIN, LAT_MAX = -40, 30
LON_MIN, LON_MAX = 20, 120

SAMPLE_SPACING_METERS = 500
CHUNK_SIZE = 100_000

EARTH_RADIUS_KM = 6371.0088

geod = Geod(ellps="WGS84")


# --------------------------------------------------
# 2. EXTRACT LINESTRINGS FROM CABLE GEOMETRIES
# --------------------------------------------------

def extract_lines(geometry):
    if geometry is None or geometry.is_empty:
        return []

    if geometry.geom_type == "LineString":
        return [geometry]

    if geometry.geom_type in ("MultiLineString", "GeometryCollection"):
        lines = []

        for part in geometry.geoms:
            lines.extend(extract_lines(part))

        return lines

    return []


# --------------------------------------------------
# 3. SAMPLE CABLE ROUTES EVERY 500 METRES
# --------------------------------------------------

def build_cable_tree():

    print("\nLoading submarine cable routes...")

    cables = gpd.read_file(CABLE_FILE)

    if cables.crs is not None and cables.crs.to_epsg() != 4326:
        cables = cables.to_crs("EPSG:4326")

    print("Cable features:", len(cables))

    cable_ids = (
        cables["id"].fillna("").astype(str).to_numpy()
    )

    cable_names = (
        cables["name"].fillna("Unknown").astype(str).to_numpy()
    )

    sampled_coordinates = []
    sampled_feature_indices = []

    print("\nSampling cable routes...")

    for feature_index, geometry in enumerate(cables.geometry):

        for line in extract_lines(geometry):

            coordinates = list(line.coords)

            if len(coordinates) < 2:
                continue

            for i in range(len(coordinates) - 1):

                lon1, lat1 = coordinates[i][:2]
                lon2, lat2 = coordinates[i + 1][:2]

                azimuth, _, distance = geod.inv(
                    lon1, lat1, lon2, lat2
                )

                number_of_intermediate_points = max(
                    0,
                    math.ceil(distance / SAMPLE_SPACING_METERS) - 1
                )

                if number_of_intermediate_points > 0:
                    intermediate = geod.npts(
                    lon1,
                    lat1,
                    lon2,
                    lat2,
                    number_of_intermediate_points
                )
                else:
                    intermediate = []

                segment_points = (
                    [(lon1, lat1)]
                    + intermediate
                )

                for lon, lat in segment_points:
                    sampled_coordinates.append((lat, lon))
                    sampled_feature_indices.append(feature_index)

            # Include the final endpoint of the line.
            lon, lat = coordinates[-1][:2]
            sampled_coordinates.append((lat, lon))
            sampled_feature_indices.append(feature_index)

    cable_coordinates = np.asarray(
        sampled_coordinates,
        dtype=np.float64
    )

    feature_indices = np.asarray(
        sampled_feature_indices,
        dtype=np.int32
    )

    print("Generated cable sample points:", len(cable_coordinates))

    print("\nBuilding BallTree...")

    tree = BallTree(
        np.radians(cable_coordinates),
        metric="haversine"
    )

    print("Cable distance-search structure ready!")

    return tree, feature_indices, cable_ids, cable_names


# --------------------------------------------------
# 4. PROCESS ALL 366 DAILY FISHING FILES
# --------------------------------------------------

def process_year():

    start_time = time.time()

    tree, feature_indices, cable_ids, cable_names = (
        build_cable_tree()
    )

    files = sorted(
        FISHING_DIR.glob(
            "fleet-daily-csvs-100-v3-2024-*.csv"
        )
    )

    if not files:
        raise FileNotFoundError(
            "No 2024 daily fishing CSV files found. "
            "Check the fishing_data folder."
        )

    print("\nDaily files found:", len(files))

    if len(files) != 366:
        print(
            "WARNING: Expected 366 files for leap year 2024. "
            "Please verify the folder."
        )

    # This script rebuilds the yearly output from scratch.
    OUTPUT_FILE.unlink(missing_ok=True)

    output_written = False
    total_saved = 0

    band_counts = {
        "0-1 km": 0,
        "1-5 km": 0,
        "5-10 km": 0,
        "10-25 km": 0,
        ">25 km": 0
    }

    band_hours = {band: 0.0 for band in band_counts}

    for file_number, file_path in enumerate(files, start=1):

        day_saved = 0

        for chunk in pd.read_csv(
            file_path,
            chunksize=CHUNK_SIZE
        ):

            # Convert required fields to numeric.
            for column in [
                "cell_ll_lat",
                "cell_ll_lon",
                "fishing_hours"
            ]:
                chunk[column] = pd.to_numeric(
                    chunk[column],
                    errors="coerce"
                )

            # First: retain only our study region.
            regional = chunk[
                chunk["cell_ll_lat"].between(LAT_MIN, LAT_MAX)
                & chunk["cell_ll_lon"].between(LON_MIN, LON_MAX)
                & (chunk["fishing_hours"] > 0)
            ].copy()

            if regional.empty:
                continue

            # Convert lower-left grid coordinates to cell centres.
            regional["latitude"] = (
                regional["cell_ll_lat"] + 0.005
            )

            regional["longitude"] = (
                regional["cell_ll_lon"] + 0.005
            )

            # BallTree expects [latitude, longitude] in radians.
            query_coordinates = np.radians(
                regional[["latitude", "longitude"]].to_numpy()
            )

            # Find nearest sampled cable point.
            distances, indices = tree.query(
                query_coordinates,
                k=1
            )

            nearest_distance_km = (
                distances[:, 0] * EARTH_RADIUS_KM
            )

            nearest_sample_indices = indices[:, 0]

            nearest_feature_indices = feature_indices[
                nearest_sample_indices
            ]

            # Save the nearest cable's identity.
            regional["nearest_cable_id"] = cable_ids[
                nearest_feature_indices
            ]

            regional["nearest_cable_name"] = cable_names[
                nearest_feature_indices
            ]

            regional["nearest_cable_km"] = nearest_distance_km

            # Assign distance bands.
            regional["distance_band"] = pd.cut(
                regional["nearest_cable_km"],
                bins=[0, 1, 5, 10, 25, np.inf],
                labels=[
                    "0-1 km",
                    "1-5 km",
                    "5-10 km",
                    "10-25 km",
                    ">25 km"
                ],
                include_lowest=True
            )

            # Update summary statistics.
            for band in band_counts:

                selected = regional[
                    regional["distance_band"] == band
                ]

                band_counts[band] += len(selected)

                band_hours[band] += selected[
                    "fishing_hours"
                ].sum()

            # Append processed records to yearly output.
            regional.to_csv(
                OUTPUT_FILE,
                mode="a",
                header=not output_written,
                index=False
            )

            output_written = True

            day_saved += len(regional)
            total_saved += len(regional)

        print(
            f"[{file_number}/{len(files)}] "
            f"{file_path.name} | "
            f"Regional fishing records: {day_saved:,}",
            flush=True
        )

    # --------------------------------------------------
    # 5. FINAL SUMMARY
    # --------------------------------------------------

    print("\n======================================")
    print("2024 PROCESSING COMPLETED")
    print("======================================")

    print("Daily files processed:", len(files))
    print("Total records saved:", f"{total_saved:,}")

    print("\nDistance band summary:")

    summary = pd.DataFrame({
        "count": band_counts,
        "fishing_hours": band_hours
    })

    print(summary)

    if output_written:
        print("\nOutput file:", OUTPUT_FILE)
    else:
        print("\nNo matching fishing records were found.")

    print(
        "\nTotal processing time:",
        round(time.time() - start_time, 2),
        "seconds"
    )


if __name__ == "__main__":
    process_year()
