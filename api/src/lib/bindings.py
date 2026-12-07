"""Workers の環境（バインディング・環境変数）を取り出す FastAPI の依存．"""

from typing import Any

from fastapi import Request


def get_env(request: Request) -> Any:
    """Workers が ASGI のスコープに入れる env を返す．"""
    return request.scope["env"]
