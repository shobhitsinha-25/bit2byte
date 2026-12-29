from fastapi import FastAPI

from apps.api.routes import router
from apps.config import settings

app = FastAPI(
    title=settings.APP_NAME,
    description="AI-powered DSA mentorship booking agent for Bit2Byte",
    version="1.0.0",
)

app.include_router(router, prefix="/api")


@app.get("/")
async def root():
    return {
        "success": True,
        "message": "Welcome to Bit2Byte AI Agent",
    }