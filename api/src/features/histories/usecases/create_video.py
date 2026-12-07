"""POST /histories/{id}/videos のハンドラ．履歴に動画を1件だけ追加する．"""

from collections.abc import Awaitable, Callable

from fastapi import HTTPException
from sqlalchemy.orm import Session

from features.histories.domain import keys, repository
from features.histories.domain.cleanup import delete_objects_quietly
from lib.s3 import S3Client

# Workers のメモリに載せるため，例として 32 MiB とする．実際の上限は未確認
MAX_VIDEO_BYTES = 32 * 1024 * 1024


async def create_video(
    history_id: str,
    content_type: str | None,
    content_length: str | None,
    read_body: Callable[[], Awaitable[bytes]],
    session: Session,
    storage: S3Client,
) -> dict[str, str]:
    """Content-Length がない，または上限を超える場合は，本文を読まずに 422 を返す．本文を読む量を，先に確定させるため．"""
    history = repository.get_history(session, history_id)
    if history is None:
        raise HTTPException(404, "履歴が見つかりません")
    if history.video_key is not None:
        raise HTTPException(409, "この履歴にはすでに動画があります．削除してからアップロードしてください")
    media_type = (content_type or "").split(";")[0].strip().lower()
    if not media_type.startswith("video/"):
        raise HTTPException(422, "Content-Type は video/ で始まる値にしてください")
    if content_length is None or not content_length.isdigit():
        raise HTTPException(422, "Content-Length を指定してください")
    if int(content_length) > MAX_VIDEO_BYTES:
        raise HTTPException(422, f"動画のサイズは {MAX_VIDEO_BYTES} バイト以下にしてください")
    body = await read_body()
    if not body or len(body) > MAX_VIDEO_BYTES:
        raise HTTPException(422, f"動画のサイズは 1 以上 {MAX_VIDEO_BYTES} バイト以下にしてください")

    key = keys.video_key(history_id)
    await storage.put_object(key, body, media_type)
    try:
        repository.set_video(session, history, key, media_type)
    except Exception:
        session.rollback()
        await delete_objects_quietly(storage, [key])
        raise
    return {"video_content_type": media_type}
