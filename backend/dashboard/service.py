from collections import defaultdict
from datetime import datetime
from config import settings
from common.helpers import NEAR_CABLE_BANDS, load_csv_rows, safe_float, safe_int
from database.collections import hotspots, cables


async def get_summary():
    hotspot_count = await hotspots.count_documents({})
    cable_count = await cables.count_documents({})

    pipeline = [
        {
            "$group": {
                "_id": None,
                "fishing_hours": {"$sum": "$fishing_hours"},
                "within_1km_hours": {
                    "$sum": {
                        "$cond": [
                            {"$lte": ["$avg_nearest_cable_km", 1]},
                            "$fishing_hours", 0
                        ]
                    }
                },
                "within_5km_hours": {
                    "$sum": {
                        "$cond": [
                            {"$lte": ["$avg_nearest_cable_km", 5]},
                            "$fishing_hours", 0
                        ]
                    }
                },
                "within_25km_hours": {
                    "$sum": {
                        "$cond": [
                            {"$lte": ["$avg_nearest_cable_km", 25]},
                            "$fishing_hours", 0
                        ]
                    }
                }
            }
        }
    ]
    cursor = await hotspots.aggregate(pipeline)
    result = await cursor.to_list(length=1)
    totals = result[0] if result else {}

    return {
        "fishing_hours": round(totals.get("fishing_hours", 0), 2),
        "locations": hotspot_count,
        "cables": cable_count,
        "hotspots": hotspot_count,
        "within_1km_hours": round(totals.get("within_1km_hours", 0), 2),
        "within_5km_hours": round(totals.get("within_5km_hours", 0), 2),
        "within_25km_hours": round(totals.get("within_25km_hours", 0), 2),
    }


def _format_gear_label(raw_name: str) -> str:
    label = raw_name.replace("_", " ").strip().title()
    return "Fishing (Unspecified)" if label == "Fishing" else label


async def get_gear_activity():
    # Use the precomputed 2024 distance-band summary (0-5 km) so totals match
    # the dashboard summary cards and include all 15 AIS gear types.
    rows = load_csv_rows(settings.gear_summary_csv_path)
    if rows:
        totals = defaultdict(float)
        for row in rows:
            if row.get("distance_band") not in NEAR_CABLE_BANDS:
                continue
            gear_name = (row.get("geartype") or "").strip()
            if not gear_name:
                continue
            totals[gear_name] += safe_float(row.get("fishing_hours"))

        return sorted(
            [
                {
                    "gear_key": gear_name,
                    "gear_type": _format_gear_label(gear_name),
                    "fishing_hours": round(hours, 2),
                }
                for gear_name, hours in totals.items()
                if hours > 0
            ],
            key=lambda item: item["fishing_hours"],
            reverse=True,
        )

    # Fallback: aggregate gear columns available on hotspot documents.
    sample = await hotspots.find_one({}, {"_id": 0})
    if not sample:
        return []

    gear_fields = [
        field for field in sample
        if field.endswith("_hours") and field != "fishing_hours"
    ]
    if not gear_fields:
        return []

    totals = {field: {"$sum": f"${field}"} for field in gear_fields}
    cursor = await hotspots.aggregate([
        {"$group": {"_id": None, **totals}}
    ])
    result = await cursor.to_list(length=1)
    if not result:
        return []

    return sorted(
        [
            {
                "gear_key": field.removesuffix("_hours"),
                "gear_type": field.removesuffix("_hours").replace("_", " ").title(),
                "fishing_hours": round(result[0].get(field, 0) or 0, 2),
            }
            for field in gear_fields
            if result[0].get(field, 0)
        ],
        key=lambda item: item["fishing_hours"],
        reverse=True,
    )


def _format_month_label(year_month: str) -> str:
    try:
        return datetime.strptime(year_month, "%Y-%m").strftime("%b")
    except ValueError:
        return year_month


async def get_monthly_activity():
    # hotspot_characteristics_2024.csv has no month column; read monthly
    # 0-5 km totals from the precomputed 2024 summary CSV so totals match
    # the dashboard summary cards (7,500,072.52 hrs).
    rows = load_csv_rows(settings.monthly_summary_csv_path)
    if not rows:
        return []

    monthly_hours = defaultdict(float)
    monthly_records = defaultdict(int)
    within_1km_hours = defaultdict(float)

    for row in rows:
        band = row.get("distance_band")
        if band not in NEAR_CABLE_BANDS:
            continue
        period = (row.get("month") or "").strip()
        if not period:
            continue
        hours = safe_float(row.get("fishing_hours"))
        monthly_hours[period] += hours
        monthly_records[period] += safe_int(row.get("records"))
        if band == "0-1 km":
            within_1km_hours[period] += hours

    return [
        {
            "period": period,
            "month": _format_month_label(period),
            "fishing_hours": round(monthly_hours[period], 2),
            "within_1km_hours": round(within_1km_hours[period], 2),
            "records": monthly_records[period],
        }
        for period in sorted(monthly_hours.keys())
    ]
