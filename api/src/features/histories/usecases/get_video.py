"""GET /histories/{id}/videos のハンドラ．動画を Worker 経由でストリームする．"""

from fastapi import HTTPException
from sqlalchemy.orm import Session

from features.histories.domain import repository
from lib.s3 import ObjectNotFound, S3Client, StoredObject


async def get_video(history_id: str, range_header: str | None, session: Session, storage: S3Client) -> StoredObject:
    history = repository.get_history(session, history_id)
    if history is None or history.video_key is None:
        raise HTTPException(404, "動画が見つかりません")
    try:
        return await storage.stream_object(history.video_key, range_header)
    except ObjectNotFound as error:
        raise HTTPException(502, "動画が保存先に見つかりません") from error
