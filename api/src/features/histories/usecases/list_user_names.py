"""GET /histories/user-names のハンドラ．履歴にあるユーザ名の一覧を，名前の昇順で返す．"""

from typing import Any

from sqlalchemy.orm import Session

from features.histories.domain import repository


def list_user_names(session: Session) -> dict[str, Any]:
    return {"items": repository.list_user_names(session)}
