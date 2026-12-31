from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from database.connection import client, check_database
from dashboard.api import router as dashboard_router
from map.api import router as map_router
from cables.api import router as cables_router
from ml_insights.api import router as ml_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    await check_database()
    yield
    await client.close()


app = FastAPI(title=settings.app_name, version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dashboard_router)
app.include_router(map_router)
app.include_router(cables_router)
app.include_router(ml_router)


@app.get("/")
async def root():
    return {"message": "DeepWatch API is running"}


@app.get("/health")
async def health():
    await check_database()
    return {"status": "healthy", "database": "connected"}
