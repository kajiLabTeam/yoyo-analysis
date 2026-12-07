from fastapi import APIRouter, FastAPI
from workers import asgi

from features.analyses.routes import router as analyses_router
from features.histories.routes import router as histories_router
from lib.errors import register_error_handlers

app = FastAPI()
register_error_handlers(app)
router = APIRouter(prefix="/api")


@router.get("/")
async def read_root() -> dict[str, str]:
    return {"Hello": "World"}


router.include_router(analyses_router)
router.include_router(histories_router)
app.include_router(router)

Default = asgi.entrypoint(app)
