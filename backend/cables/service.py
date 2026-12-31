from config import settings
from common.helpers import (
    STUDY_REGION_BOUNDS,
    geometry_in_region,
    load_csv_rows,
    safe_float,
    safe_int,
)
from database.collections import cables, hotspots


def _exposure_lookup():
    rows = load_csv_rows(settings.cable_exposure_csv_path)
    by_id = {}
    by_name = {}
    for row in rows:
        cable_id = (row.get("nearest_cable_id") or "").strip().lower()
        cable_name = (row.get("nearest_cable_name") or "").strip().lower()
        entry = {
            "fishing_hours": round(safe_float(row.get("fishing_hours")), 2),
            "records": safe_int(row.get("records")),
        }
        if cable_id:
            by_id[cable_id] = entry
        if cable_name:
            by_name[cable_name] = entry
    return by_id, by_name


def _extract_cable_identity(item: dict):
    props = item.get("properties") or {}
    cable_id = str(props.get("id") or item.get("id") or props.get("name") or item.get("name") or "")
    name = str(props.get("name") or item.get("name") or cable_id or "Unnamed cable")
    return cable_id, name


async def list_cables():
    fields = {"_id": 0, "properties": 1, "name": 1, "id": 1, "geometry": 1}
    raw_items = await cables.find({}, fields).to_list(length=2000)
    by_id, by_name = _exposure_lookup()

    # Fallback location counts from hotspots (most_associated_cable).
    loc_cursor = await hotspots.aggregate([
        {"$match": {"most_associated_cable": {"$ne": None}}},
        {"$group": {
            "_id": "$most_associated_cable",
            "locations": {"$sum": 1},
            "fishing_hours": {"$sum": "$fishing_hours"},
        }},
    ])
    loc_rows = await loc_cursor.to_list(length=2000)
    hotspot_by_name = {
        str(row["_id"]).strip().lower(): {
            "locations": row.get("locations", 0),
            "fishing_hours": round(safe_float(row.get("fishing_hours")), 2),
        }
        for row in loc_rows
        if row.get("_id")
    }

    # Deduplicate multi-segment cable features while merging region membership.
    merged = {}
    for item in raw_items:
        cable_id, name = _extract_cable_identity(item)
        key = cable_id.lower() or name.lower()
        in_region = geometry_in_region(item.get("geometry"))
        if key in merged:
            merged[key]["in_study_region"] = merged[key]["in_study_region"] or in_region
            continue

        exposure = by_id.get(cable_id.lower()) or by_name.get(name.lower())
        hs_entry = hotspot_by_name.get(name.lower(), {})
        fishing_hours = (
            exposure["fishing_hours"]
            if exposure is not None
            else hs_entry.get("fishing_hours", 0.0)
        )
        records = exposure["records"] if exposure is not None else 0
        locations = hs_entry.get("locations", 0)

        merged[key] = {
            "id": cable_id,
            "name": name,
            "properties": item.get("properties") or {"id": cable_id, "name": name},
            "in_study_region": in_region,
            "fishing_hours": fishing_hours,
            "records": records,
            "locations": locations,
            "has_exposure": bool(fishing_hours > 0 or locations > 0),
        }

    # Prioritize: exposed cables (highest hours first) -> other in-region -> out-of-region.
    return sorted(
        merged.values(),
        key=lambda item: (
            0 if item["has_exposure"] else (1 if item["in_study_region"] else 2),
            -item["fishing_hours"],
            item["name"].lower(),
        ),
    )


async def get_cable(cable_id: str):
    return await cables.find_one(
        {
            "$or": [
                {"properties.id": cable_id},
                {"properties.name": cable_id},
                {"properties.feature_id": cable_id},
                {"id": cable_id},
                {"name": cable_id},
            ]
        },
        {"_id": 0},
    )


async def _is_cable_in_region(prop_id: str, name: str) -> bool:
    segments = await cables.find(
        {
            "$or": [
                {"properties.id": prop_id},
                {"properties.name": name},
                {"id": prop_id},
            ]
        },
        {"_id": 0, "geometry": 1},
    ).to_list(length=50)
    return any(geometry_in_region(seg.get("geometry")) for seg in segments)


async def get_cable_exposure(cable_id: str):
    cable = await get_cable(cable_id)
    if not cable:
        return None

    prop_id, name = _extract_cable_identity(cable)
    in_region = await _is_cable_in_region(prop_id, name)

    # Hotspot grid-cell aggregation uses `most_associated_cable`.
    cursor = await hotspots.aggregate([
        {"$match": {"most_associated_cable": name}},
        {"$group": {
            "_id": None,
            "fishing_hours": {"$sum": "$fishing_hours"},
            "locations": {"$sum": 1},
        }},
    ])
    summary = await cursor.to_list(length=1)
    hs_hours = round(safe_float(summary[0]["fishing_hours"]), 2) if summary else 0.0
    hs_locations = summary[0]["locations"] if summary else 0

    by_id, by_name = _exposure_lookup()
    csv_entry = by_id.get(prop_id.lower()) or by_name.get(name.lower())

    if csv_entry is not None:
        fishing_hours = csv_entry["fishing_hours"]
        records = csv_entry["records"]
    else:
        fishing_hours = hs_hours
        records = 0

    has_exposure = bool(fishing_hours > 0 or hs_locations > 0)
    region_label = STUDY_REGION_BOUNDS["label"]

    if has_exposure:
        status = "matched"
        message = None
    elif not in_region:
        status = "outside_study_region"
        message = (
            f"{name} lies outside the 2024 regional study window ({region_label}), "
            "so there are no matching fishing records for this cable in the dataset."
        )
    else:
        status = "no_exposure"
        message = (
            f"No fishing records within 5 km were assigned to {name} "
            "in the 2024 regional dataset (zero recorded exposure)."
        )

    return {
        "cable_id": prop_id,
        "cable": name,
        "in_study_region": in_region,
        "has_exposure": has_exposure,
        "fishing_hours": fishing_hours,
        "records": records,
        "locations": hs_locations,
        "status": status,
        "message": message,
        "study_region": region_label,
    }
