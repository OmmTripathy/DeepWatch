from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "DeepWatch API"
    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_database: str = "DeepWatch"
    frontend_origin: str = "http://localhost:5173"

    cable_geojson_path: str = "../ml/dw_data/cable-geo.json"
    landing_geojson_path: str = "../ml/dw_data/landing-point-geo.json"
    hotspots_csv_path: str = "../ml/hotspot_characteristics_2024.csv"
    kmeans_csv_path: str = "../ml/kmeans/kmeans_clustered_hotspots_2024.csv"
    dbscan_csv_path: str = "../ml/dbscan/dbscan_clustered_hotspots_2024.csv"
    dredge_csv_path: str = "../ml/dredge_gear/dredge_cluster_analysis_2024.csv"
    monthly_summary_csv_path: str = "../ml/dw_data/monthly_distance_summary_2024.csv"
    gear_summary_csv_path: str = "../ml/dw_data/gear_distance_summary_2024.csv"
    cable_exposure_csv_path: str = "../ml/dw_data/cable_exposure_2024.csv"

    scaler_path: str = "../ml/artifacts/deepwatch_scaler.pkl"
    kmeans_model_path: str = "../ml/artifacts/deepwatch_kmeans.pkl"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
