from pydantic import BaseModel


class DashboardSummary(BaseModel):
    fishing_hours: float = 0
    locations: int = 0
    cables: int = 0
    hotspots: int = 0
    within_1km_hours: float = 0
    within_5km_hours: float = 0
    within_25km_hours: float = 0
