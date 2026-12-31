from pymongo import AsyncMongoClient
from config import settings

client = AsyncMongoClient(settings.mongodb_uri)
database = client[settings.mongodb_database]


async def check_database():
    await client.admin.command("ping")
    return True
