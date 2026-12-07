"""S3 互換ストレージのクライアント．署名は httpx-auth の AWS4Auth（SigV4）で付ける．"""

from collections.abc import AsyncIterator
from dataclasses import dataclass
from typing import Any

import httpx
from httpx_auth import AWS4Auth

TIMEOUT_SECONDS = 30.0


class ObjectNotFound(Exception):
    """指定したキーのオブジェクトが存在しない．"""


class BodylessResponse(Exception):
    """本文のない応答（204 など）を，Workers の httpx が読めなかった．応答のステータスは分からない．"""


class StorageError(Exception):
    """S3 互換ストレージが，想定しないステータスを返した，または接続できなかった．"""


@dataclass(frozen=True)
class S3Config:
    endpoint: str
    bucket: str
    access_key_id: str
    secret_access_key: str
    region: str = "us-east-1"

    @staticmethod
    def from_env(env: Any) -> "S3Config":
        """env の S3_ENDPOINT・S3_BUCKET・S3_ACCESS_KEY_ID・S3_SECRET_ACCESS_KEY・S3_REGION から作る．未設定の項目があれば StorageError．"""
        values = {name: getattr(env, name, None) for name in _ENV_NAMES}
        missing = [name for name in _REQUIRED_ENV_NAMES if not values[name]]
        if missing:
            raise StorageError(f"S3 互換ストレージの設定がありません: {', '.join(missing)}")
        return S3Config(
            endpoint=str(values["S3_ENDPOINT"]).rstrip("/"),
            bucket=str(values["S3_BUCKET"]),
            access_key_id=str(values["S3_ACCESS_KEY_ID"]),
            secret_access_key=str(values["S3_SECRET_ACCESS_KEY"]),
            region=str(values["S3_REGION"] or "us-east-1"),
        )


_REQUIRED_ENV_NAMES = ("S3_ENDPOINT", "S3_BUCKET", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY")
_ENV_NAMES = (*_REQUIRED_ENV_NAMES, "S3_REGION")


@dataclass
class StoredObject:
    """ストリームで読むオブジェクト．body を読み切るか閉じると，接続を閉じる．"""

    status_code: int
    headers: dict[str, str]
    body: AsyncIterator[bytes]


class S3Client:
    def __init__(self, config: S3Config) -> None:
        self._config = config

    def _url(self, key: str) -> str:
        return f"{self._config.endpoint}/{self._config.bucket}/{key}"

    def _client(self) -> httpx.AsyncClient:
        auth = AWS4Auth(
            access_id=self._config.access_key_id,
            secret_key=self._config.secret_access_key,
            region=self._config.region,
            service="s3",
        )
        return httpx.AsyncClient(auth=auth, timeout=TIMEOUT_SECONDS)

    async def put_object(self, key: str, body: bytes, content_type: str) -> None:
        async with self._client() as client:
            response = await self._send(client, "PUT", key, content=body, headers={"content-type": content_type})
        _raise_for_status(response, key)

    async def get_object(self, key: str) -> bytes:
        async with self._client() as client:
            response = await self._send(client, "GET", key)
        _raise_for_status(response, key)
        return response.content

    async def stream_object(self, key: str, range_header: str | None = None) -> StoredObject:
        """オブジェクトをストリームで返す．Range ヘッダーがあれば S3 互換ストレージへ渡す．"""
        client = self._client()
        headers = {"range": range_header} if range_header else {}
        try:
            request = client.build_request("GET", self._url(key), headers=headers)
            response = await client.send(request, stream=True)
        except httpx.HTTPError as error:
            await client.aclose()
            raise StorageError(f"S3 互換ストレージに接続できません: {error}") from error

        if response.status_code >= 400:
            await response.aclose()
            await client.aclose()
            _raise_for_status(response, key)

        async def body() -> AsyncIterator[bytes]:
            try:
                async for chunk in response.aiter_raw():
                    yield chunk
            finally:
                await response.aclose()
                await client.aclose()

        return StoredObject(response.status_code, dict(response.headers), body())

    async def delete_object(self, key: str) -> None:
        try:
            async with self._client() as client:
                response = await self._send(client, "DELETE", key)
        except BodylessResponse:
            # 削除の成功（204）は本文がなく，Workers の httpx が読めない．削除できたかは，GET が 404 になるかで確かめる
            try:
                await self.get_object(key)
            except ObjectNotFound:
                return
            raise StorageError(f"DELETE {key} の結果を確認できませんでした") from None
        if response.status_code != 404:
            _raise_for_status(response, key)

    async def _send(self, client: httpx.AsyncClient, method: str, key: str, **kwargs: Any) -> httpx.Response:
        try:
            return await client.request(method, self._url(key), **kwargs)
        except httpx.HTTPError as error:
            raise StorageError(f"S3 互換ストレージに接続できません: {error}") from error
        except AttributeError as error:
            # Workers の httpx（_transports/jsfetch.py）は，本文のない応答で response.body.getReader() を呼んで失敗する
            if "getReader" not in str(error):
                raise
            raise BodylessResponse(key) from error


def _raise_for_status(response: httpx.Response, key: str) -> None:
    if response.status_code == 404:
        raise ObjectNotFound(key)
    if response.status_code >= 400:
        raise StorageError(f"{response.request.method} {key} が {response.status_code} を返しました")
