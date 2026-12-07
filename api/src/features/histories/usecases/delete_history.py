"""DELETE /histories/{id} のハンドラ．履歴と，保存したオブジェクトを削除する．"""

from fastapi import HTTPException
from sqlalchemy.orm import Session

from features.histories.domain import repository
from features.histories.domain.cleanup import delete_objects_quietly
from lib.s3 import S3Client


async def delete_history(history_id: str, session: Session, storage: S3Client) -> None:
    history = repository.get_history(session, history_id)
    if history is None:
        raise HTTPException(404, "履歴が見つかりません")
    object_keys = [history.charts_key, history.samples_key]
    if history.video_key:
        object_keys.append(history.video_key)
    # 行を先に削除し，一覧に表示されない状態を確定させる
    repository.delete_history_row(session, history)
    await delete_objects_quietly(storage, object_keys)
