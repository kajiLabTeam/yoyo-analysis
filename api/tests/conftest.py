"""履歴の API のテストで使う，偽のストレージと，SQLite の D1 代替．"""

from collections.abc import Iterator
from types import SimpleNamespace

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from features.histories.domain.dependencies import get_session, get_storage
from features.histories.domain.models import Base
from features.histories.routes import router
from lib.bindings import get_env
from lib.errors import register_error_handlers
from lib.s3 import ObjectNotFound, StoredObject


class FakeStorage:
    """S3Client と同じ操作を，メモリ上で行う．"""

    def __init__(self) -> None:
        self.objects: dict[str, tuple[bytes, str]] = {}

    async def put_object(self, key: str, body: bytes, content_type: str) -> None:
        self.objects[key] = (body, content_type)

    async def get_object(self, key: str) -> bytes:
        if key not in self.objects:
            raise ObjectNotFound(key)
        return self.objects[key][0]

    async def stream_object(self, key: str, range_header: str | None = None) -> StoredObject:
        if key not in self.objects:
            raise ObjectNotFound(key)
        body, content_type = self.objects[key]

        async def chunks():
            yield body

        return StoredObject(200, {"content-type": content_type, "content-length": str(len(body))}, chunks())

    async def delete_object(self, key: str) -> None:
        self.objects.pop(key, None)


@pytest.fixture
def storage() -> FakeStorage:
    return FakeStorage()


@pytest.fixture
def make_client(storage: FakeStorage):
    def factory(env: SimpleNamespace) -> TestClient:
        engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
        Base.metadata.create_all(engine)

        def session() -> Iterator[Session]:
            with Session(engine) as s:
                yield s

        app = FastAPI()
        register_error_handlers(app)
        app.include_router(router, prefix="/api")
        app.dependency_overrides[get_env] = lambda: env
        app.dependency_overrides[get_session] = session
        app.dependency_overrides[get_storage] = lambda: storage
        return TestClient(app)

    return factory


@pytest.fixture
def client(make_client) -> TestClient:
    return make_client(SimpleNamespace(ACCESS_BYPASS="true"))
