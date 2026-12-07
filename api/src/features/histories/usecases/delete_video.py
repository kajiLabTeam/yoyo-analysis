"""DELETE /histories/{id}/videos のハンドラ．履歴の動画を削除する．"""

from fastapi import HTTPException
from sqlalchemy.orm import Session

from features.histories.domain import repository
from features.histories.domain.cleanup import delete_objects_quietly
from lib.s3 import S3Client


async def delete_video(history_id: str, session: Session, storage: S3Client) -> None:
    history = repository.get_history(session, history_id)
    if history is None or history.video_key is None:
        raise HTTPException(404, "動画が見つかりません")
    key = history.video_key
    repository.clear_video(session, history)
    await delete_objects_quietly(storage, [key])
