"""一覧のページングに使うカーソル．created_at と id の組を，不透明な文字列にする．"""

import base64
import json


class InvalidCursor(ValueError):
    """カーソルの形式が不正．"""


def encode_cursor(created_at: str, history_id: str) -> str:
    raw = json.dumps([created_at, history_id], separators=(",", ":")).encode()
    return base64.urlsafe_b64encode(raw).decode().rstrip("=")


def decode_cursor(cursor: str) -> tuple[str, str]:
    try:
        padded = cursor + "=" * (-len(cursor) % 4)
        created_at, history_id = json.loads(base64.urlsafe_b64decode(padded))
        if not isinstance(created_at, str) or not isinstance(history_id, str):
            raise InvalidCursor(cursor)
        return created_at, history_id
    except (ValueError, TypeError) as error:
        raise InvalidCursor(cursor) from error
