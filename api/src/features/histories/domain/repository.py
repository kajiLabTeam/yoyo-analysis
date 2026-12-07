"""histories テーブルへのアクセス．"""

import json
from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Any

from sqlalchemy import and_, func, or_, select
from sqlalchemy.orm import Session

from features.histories.domain.cursor import decode_cursor, encode_cursor
from features.histories.domain.models import History


@dataclass(frozen=True)
class HistoryPage:
    items: list[History]
    next_cursor: str | None


def now_iso() -> str:
    """登録日時．文字列の大小が時刻の順になるよう，UTC・ミリ秒で固定する．"""
    return datetime.now(UTC).isoformat(timespec="milliseconds")


def next_attempt(session: Session, user_name: str, trick: str) -> int:
    """同じユーザ名・技の最大の回数に 1 を足す．履歴を削除しても，残った履歴の回数を振り直さないため，件数は使わない．"""
    current = session.scalar(
        select(func.max(History.attempt)).where(History.user_name == user_name, History.trick == trick)
    )
    return (current or 0) + 1


def insert_history(session: Session, **columns: Any) -> History:
    history = History(**columns)
    session.add(history)
    session.commit()
    return history


def get_history(session: Session, history_id: str) -> History | None:
    return session.get(History, history_id)


def list_history_page(session: Session, limit: int, cursor: str | None) -> HistoryPage:
    """created_at の降順で，cursor の次から limit 件を返す．cursor が不正なら InvalidCursor．"""
    statement = select(History).order_by(History.created_at.desc(), History.id.desc())
    if cursor is not None:
        created_at, history_id = decode_cursor(cursor)
        statement = statement.where(
            or_(History.created_at < created_at, and_(History.created_at == created_at, History.id < history_id))
        )
    rows = list(session.scalars(statement.limit(limit + 1)))
    items = rows[:limit]
    next_cursor = encode_cursor(items[-1].created_at, items[-1].id) if len(rows) > limit else None
    return HistoryPage(items, next_cursor)


def list_user_names(session: Session) -> list[str]:
    """履歴にあるユーザ名を，重複なしで昇順に返す．"""
    return list(session.scalars(select(History.user_name).distinct().order_by(History.user_name)))


def delete_history_row(session: Session, history: History) -> None:
    session.delete(history)
    session.commit()


def set_video(session: Session, history: History, video_key: str, content_type: str) -> None:
    history.video_key = video_key
    history.video_content_type = content_type
    session.commit()


def clear_video(session: Session, history: History) -> None:
    history.video_key = None
    history.video_content_type = None
    session.commit()


def history_to_dict(history: History) -> dict[str, Any]:
    """API のレスポンス用．オブジェクトキーは含めず，動画の有無は video_content_type の null で表す．"""
    return {
        "id": history.id,
        "created_at": history.created_at,
        "user_name": history.user_name,
        "attempt": history.attempt,
        "trick": history.trick,
        "hand": history.hand,
        "player": history.player,
        "total_score": history.total_score,
        "score": history.score,
        "loop_count": history.loop_count,
        "stable_loop": history.stable_loop,
        "pro_distance_mean": history.pro_distance_mean,
        "loop_mean_duration": history.loop_mean_duration,
        "loop_std_duration": history.loop_std_duration,
        "snap_median": history.snap_median,
        "snap_std": history.snap_std,
        "type": history.type,
        "comments": json.loads(history.comments_json),
        "video_content_type": history.video_content_type,
    }
