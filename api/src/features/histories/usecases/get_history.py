"""GET /histories/{id} のハンドラ．履歴の詳細を，チャート JSON を含めて返す．"""

import json
from typing import Any

from fastapi import HTTPException
from sqlalchemy.orm import Session

from features.histories.domain import repository
from lib.s3 import ObjectNotFound, S3Client


async def get_history(history_id: str, session: Session, storage: S3Client) -> dict[str, Any]:
    history = repository.get_history(session, history_id)
    if history is None:
        raise HTTPException(404, "履歴が見つかりません")
    try:
        charts = json.loads(await storage.get_object(history.charts_key))
    except ObjectNotFound as error:
        raise HTTPException(502, "チャート JSON が保存先に見つかりません") from error
    return {**repository.history_to_dict(history), "charts": charts}
