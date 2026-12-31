from common.helpers import STUDY_REGION_BOUNDS, geometry_in_region
from database.collections import cables, hotspots, kmeans_results, dbscan_results


async def get_cable_features(region_only: bool = True):
    items = await cables.find({}, {"_id": 0, "type": 1, "geometry": 1, "properties": 1}).to_list(length=2000)
    features = []
    for item in items:
        geom = item.get("geometry")
        if region_only and not geometry_in_region(geom):
            continue
        if item.get("type") == "Feature":
            features.append(item)
        elif geom:
            features.append({
                "type": "Feature",
                "geometry": geom,
                "properties": item.get("properties", {})
            })
    return {
        "type": "FeatureCollection",
        "features": features,
        "study_region": STUDY_REGION_BOUNDS,
    }


async def get_hotspot_points(limit=5000):
    fields = {
        "_id": 0, "grid_lat": 1, "grid_lon": 1, "latitude": 1, "longitude": 1,
        "fishing_hours": 1, "active_days": 1, "avg_nearest_cable_km": 1,
        "trawler_hours": 1, "dredge_hours": 1, "drifting_longline_hours": 1,
        "cluster": 1, "spatial_cluster": 1
    }
    rows = await hotspots.find({}, fields).limit(limit).to_list(length=limit)
    points = []
    for row in rows:
        lat = row.get("grid_lat", row.get("latitude"))
        lon = row.get("grid_lon", row.get("longitude"))
        if lat is None or lon is None:
            continue
        points.append({
            "type": "Feature",
            "geometry": {"type": "Point", "coordinates": [lon, lat]},
            "properties": row
        })
    return {"type": "FeatureCollection", "features": points}


async def get_cluster_points(kind: str, limit=5000):
    collection = kmeans_results if kind == "kmeans" else dbscan_results
    rows = await collection.find({}, {"_id": 0}).limit(limit).to_list(length=limit)
    features = []
    for row in rows:
        lat = row.get("grid_lat", row.get("latitude"))
        lon = row.get("grid_lon", row.get("longitude"))
        if lat is None or lon is None:
            continue
        features.append({
            "type": "Feature",
            "geometry": {"type": "Point", "coordinates": [lon, lat]},
            "properties": row
        })
    return {"type": "FeatureCollection", "features": features}
