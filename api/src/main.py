from urllib.parse import urlparse

from fastapi import APIRouter, FastAPI
from workers import Response, WorkerEntrypoint, asgi

from features.analyses.routes import router as analyses_router
from features.histories.routes import router as histories_router
from lib.basic_auth import is_authorized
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


class Default(WorkerEntrypoint):
    async def fetch(self, request):
        # web の静的ファイルも対象にするため，assets ではなく Worker が先にすべてのリクエストを受け，認証してから振り分ける
        if not is_authorized(request.headers.get("authorization"), self.env):
            return Response("認証が必要です", status=401, headers={"WWW-Authenticate": 'Basic realm="yoyo-analysis"'})
        if urlparse(request.url).path.startswith("/api"):
            return await asgi.fetch(app, request.js_object, self.env)
        return await self.env.ASSETS.fetch(request.js_object)
