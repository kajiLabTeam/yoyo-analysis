"""GET /histories/{id}/samples のハンドラ．履歴に保存した生サンプルを返す．"""

import json
from typing import Any

from fastapi import HTTPException
from sqlalchemy.orm import Session

from features.histories.domain import repository
from lib.s3 import ObjectNotFound, S3Client


async def list_samples(history_id: str, session: Session, storage: S3Client) -> dict[str, Any]:
    history = repository.get_history(session, history_id)
    if history is None:
        raise HTTPException(404, "履歴が見つかりません")
    try:
        samples = json.loads(await storage.get_object(history.samples_key))
    except ObjectNotFound as error:
        raise HTTPException(502, "サンプル JSON が保存先に見つかりません") from error
    return {"items": samples}
