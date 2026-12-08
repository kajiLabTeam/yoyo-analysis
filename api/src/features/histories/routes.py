from fastapi import APIRouter, Depends, Header, Query, Request, Response
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from features.histories.domain.dependencies import get_session, get_storage
from features.histories.usecases.create_history import CreateHistoryRequest, create_history
from features.histories.usecases.create_video import create_video
from features.histories.usecases.delete_history import delete_history
from features.histories.usecases.delete_video import delete_video
from features.histories.usecases.get_history import get_history
from features.histories.usecases.get_video import get_video
from features.histories.usecases.list_histories import list_histories
from features.histories.usecases.list_samples import list_samples
from features.histories.usecases.list_user_names import list_user_names
from lib.s3 import S3Client

router = APIRouter(prefix="/histories")

# 動画をそのまま中継するため，S3 互換ストレージの応答のうち，再生に使うヘッダーだけを返す
VIDEO_RESPONSE_HEADERS = ("content-type", "content-length", "content-range", "accept-ranges", "etag")


@router.get("")
async def get_histories(
    limit: int = Query(20, ge=1, le=100), cursor: str | None = None, session: Session = Depends(get_session)
) -> dict:
    return list_histories(session, limit, cursor)


# `/{history_id}` に取り込まれないよう，その前に定義する
@router.get("/user-names")
async def get_user_names(session: Session = Depends(get_session)) -> dict:
    return list_user_names(session)


@router.post("", status_code=201)
async def post_history(
    body: CreateHistoryRequest, session: Session = Depends(get_session), storage: S3Client = Depends(get_storage)
) -> dict:
    return await create_history(body, session, storage)


@router.get("/{history_id}")
async def get_history_detail(
    history_id: str, session: Session = Depends(get_session), storage: S3Client = Depends(get_storage)
) -> dict:
    return await get_history(history_id, session, storage)


@router.get("/{history_id}/samples")
async def get_history_samples(
    history_id: str, session: Session = Depends(get_session), storage: S3Client = Depends(get_storage)
) -> dict:
    return await list_samples(history_id, session, storage)


@router.delete("/{history_id}", status_code=204)
async def remove_history(
    history_id: str, session: Session = Depends(get_session), storage: S3Client = Depends(get_storage)
) -> Response:
    await delete_history(history_id, session, storage)
    return Response(status_code=204)


@router.get("/{history_id}/videos")
async def get_history_video(
    history_id: str,
    range_header: str | None = Header(default=None, alias="range"),
    session: Session = Depends(get_session),
    storage: S3Client = Depends(get_storage),
) -> StreamingResponse:
    stored = await get_video(history_id, range_header, session, storage)
    headers = {name: value for name, value in stored.headers.items() if name.lower() in VIDEO_RESPONSE_HEADERS}
    return StreamingResponse(stored.body, status_code=stored.status_code, headers=headers)


@router.post("/{history_id}/videos", status_code=201)
async def post_history_video(
    history_id: str,
    request: Request,
    session: Session = Depends(get_session),
    storage: S3Client = Depends(get_storage),
) -> dict:
    return await create_video(
        history_id,
        request.headers.get("content-type"),
        request.headers.get("content-length"),
        request.body,
        session,
        storage,
    )


@router.delete("/{history_id}/videos", status_code=204)
async def remove_history_video(
    history_id: str, session: Session = Depends(get_session), storage: S3Client = Depends(get_storage)
) -> Response:
    await delete_video(history_id, session, storage)
    return Response(status_code=204)
