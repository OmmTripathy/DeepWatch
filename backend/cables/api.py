from fastapi import APIRouter, HTTPException
from cables.service import list_cables, get_cable, get_cable_exposure

router = APIRouter(prefix="/api/cables", tags=["Cables"])


@router.get("")
async def cables_list():
    return await list_cables()


@router.get("/{cable_id}")
async def cable_detail(cable_id: str):
    result = await get_cable(cable_id)
    if not result:
        raise HTTPException(status_code=404, detail="Cable not found")
    return result


@router.get("/{cable_id}/exposure")
async def cable_exposure(cable_id: str):
    result = await get_cable_exposure(cable_id)
    if not result:
        raise HTTPException(status_code=404, detail="Cable not found")
    return result
