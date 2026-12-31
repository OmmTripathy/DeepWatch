from fastapi import APIRouter
from ml_insights.service import cluster_summary, get_kmeans, get_dbscan, get_dredge

router = APIRouter(prefix="/api/ml", tags=["ML Insights"])


@router.get("/summary")
async def summary():
    return await cluster_summary()


@router.get("/kmeans")
async def kmeans():
    return await get_kmeans()


@router.get("/dbscan")
async def dbscan():
    return await get_dbscan()


@router.get("/dredge")
async def dredge():
    return await get_dredge()
