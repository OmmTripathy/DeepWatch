from fastapi import APIRouter
from dashboard.service import get_summary, get_monthly_activity, get_gear_activity

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/summary")
async def summary():
    return await get_summary()


@router.get("/monthly")
async def monthly():
    return await get_monthly_activity()


@router.get("/gear")
async def gear():
    return await get_gear_activity()
