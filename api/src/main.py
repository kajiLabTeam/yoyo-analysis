from fastapi import APIRouter, FastAPI
from workers import asgi

from features.analyses.routes import router as analyses_router

app = FastAPI()
router = APIRouter(prefix="/api")


@router.get("/")
async def read_root() -> dict[str, str]:
    return {"Hello": "World"}


router.include_router(analyses_router)
app.include_router(router)

Default = asgi.entrypoint(app)
