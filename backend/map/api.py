from fastapi import APIRouter, Query
from map.service import get_cable_features, get_hotspot_points, get_cluster_points

router = APIRouter(prefix="/api/map", tags=["Map"])


@router.get("/cables")
async def map_cables(region_only: bool = Query(default=True)):
    return await get_cable_features(region_only=region_only)


@router.get("/hotspots")
async def map_hotspots(limit: int = Query(default=5000, ge=1, le=10000)):
    return await get_hotspot_points(limit)


@router.get("/clusters/{kind}")
async def map_clusters(kind: str, limit: int = Query(default=5000, ge=1, le=10000)):
    if kind not in ["kmeans", "dbscan"]:
        return {"features": [], "message": "kind must be kmeans or dbscan"}
    return await get_cluster_points(kind, limit)
