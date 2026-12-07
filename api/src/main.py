from fastapi import APIRouter, FastAPI
from workers import asgi

app = FastAPI()
router = APIRouter(prefix="/api")


@router.get("/")
async def read_root() -> dict[str, str]:
    return {"Hello": "World"}


app.include_router(router)

Default = asgi.entrypoint(app)
