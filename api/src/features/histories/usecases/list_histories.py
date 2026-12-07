"""GET /histories のハンドラ．履歴の一覧を，新しい順にページングして返す．"""

from typing import Any

from fastapi import HTTPException
from sqlalchemy.orm import Session

from features.histories.domain import repository
from features.histories.domain.cursor import InvalidCursor


def list_histories(session: Session, limit: int, cursor: str | None) -> dict[str, Any]:
    try:
        page = repository.list_history_page(session, limit, cursor)
    except InvalidCursor as error:
        raise HTTPException(422, "cursor の形式が不正です") from error
    return {"items": [repository.history_to_dict(item) for item in page.items], "next_cursor": page.next_cursor}
