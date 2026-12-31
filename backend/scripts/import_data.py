import json
import sys
from pathlib import Path

import pandas as pd

# Allow running this file from the backend folder.
sys.path.append(str(Path(__file__).resolve().parents[1]))

from config import settings
from database.connection import database, client


def read_geojson(path):
    with open(path, "r", encoding="utf-8") as file:
        return json.load(file)


def read_csv(path):
    return pd.read_csv(path).replace({float("nan"): None}).to_dict("records")


async def replace_collection(name, documents):
    collection = database[name]
    await collection.delete_many({})
    if documents:
        await collection.insert_many(documents)
    print(f"{name}: imported {len(documents)} records")


async def main():
    cable_data = read_geojson(settings.cable_geojson_path)
    cable_features = cable_data.get("features", [])
    await replace_collection("cable_routes", cable_features)

    landing_data = read_geojson(settings.landing_geojson_path)
    landing_features = landing_data.get("features", [])
    await replace_collection("landing_points", landing_features)

    await replace_collection("hotspots", read_csv(settings.hotspots_csv_path))
    await replace_collection("kmeans_results", read_csv(settings.kmeans_csv_path))
    await replace_collection("dbscan_results", read_csv(settings.dbscan_csv_path))
    await replace_collection("dredge_results", read_csv(settings.dredge_csv_path))

    await database["cable_routes"].create_index([("geometry", "2dsphere")])
    print("Import complete")


if __name__ == "__main__":
    import asyncio
    asyncio.run(main())
