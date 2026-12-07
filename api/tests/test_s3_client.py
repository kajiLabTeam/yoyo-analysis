"""ローカルの s3rver（mise run dev:s3）に接続して，S3Client を確認する．起動していなければスキップする．"""

import asyncio
import socket
import uuid

import pytest

from lib.s3 import ObjectNotFound, S3Client, S3Config

ENDPOINT = "http://localhost:4568"


def s3rver_is_running() -> bool:
    try:
        with socket.create_connection(("localhost", 4568), timeout=0.5):
            return True
    except OSError:
        return False


pytestmark = pytest.mark.skipif(not s3rver_is_running(), reason="s3rver が起動していません")


@pytest.fixture
def storage() -> S3Client:
    return S3Client(S3Config(ENDPOINT, "yoyo-histories", "S3RVER", "S3RVER"))


def test_put_get_stream_and_delete(storage):
    key = f"tests/{uuid.uuid4()}/object.bin"

    async def scenario():
        await storage.put_object(key, b"0123456789", "application/octet-stream")
        assert await storage.get_object(key) == b"0123456789"

        stored = await storage.stream_object(key)
        assert b"".join([chunk async for chunk in stored.body]) == b"0123456789"

        ranged = await storage.stream_object(key, "bytes=2-4")
        assert ranged.status_code == 206
        assert b"".join([chunk async for chunk in ranged.body]) == b"234"

        await storage.delete_object(key)
        with pytest.raises(ObjectNotFound):
            await storage.get_object(key)
        with pytest.raises(ObjectNotFound):
            await storage.stream_object(key)
        await storage.delete_object(key)

    asyncio.run(scenario())
