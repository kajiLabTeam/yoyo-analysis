"""履歴のハンドラが使う，D1 のセッションと S3 互換ストレージのクライアント．"""

from collections.abc import Iterator
from typing import Any

from fastapi import Depends
from sqlalchemy.orm import Session

from lib.bindings import get_env
from lib.s3 import S3Client, S3Config


def get_session(env: Any = Depends(get_env)) -> Iterator[Session]:
    # ローカルのテストでは D1 を使わないため，ここで読み込む
    from sqlalchemy_cloudflare_d1 import create_engine_from_binding

    with Session(create_engine_from_binding(env.DB)) as session:
        yield session


def get_storage(env: Any = Depends(get_env)) -> S3Client:
    return S3Client(S3Config.from_env(env))
