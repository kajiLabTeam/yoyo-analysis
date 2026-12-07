"""アプリ全体のエラーハンドラ．"""

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from lib.s3 import StorageError


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(StorageError)
    async def handle_storage_error(_request: Request, error: StorageError) -> JSONResponse:
        return JSONResponse({"detail": f"保存先でエラーが発生しました: {error}"}, status_code=502)

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(_request: Request, error: RequestValidationError) -> JSONResponse:
        # 既定の応答は入力値を含む．NaN は JSON にできず 500 になり，巨大な入力はそのまま返ってしまうため，入力値を除く
        errors = [{key: value for key, value in e.items() if key in ("type", "loc", "msg")} for e in error.errors()]
        return JSONResponse({"detail": jsonable_errors(errors)}, status_code=422)


def jsonable_errors(errors: list[dict]) -> list[dict]:
    """loc がタプルのため，JSON にできる形へ直す．"""
    return [{**e, "loc": list(e["loc"])} for e in errors]
