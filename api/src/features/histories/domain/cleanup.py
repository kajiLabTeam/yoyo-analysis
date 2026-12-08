"""失敗時に，保存済みのオブジェクトを削除する．"""

import logging
from collections.abc import Iterable

from lib.s3 import S3Client, StorageError

logger = logging.getLogger(__name__)


async def delete_objects_quietly(storage: S3Client, keys: Iterable[str]) -> None:
    """削除に失敗しても例外を投げず，孤立したオブジェクトのキーをログに残す．"""
    for key in keys:
        try:
            await storage.delete_object(key)
        except StorageError as error:
            logger.error("孤立したオブジェクトを削除できませんでした: %s（原因: %s）", key, error)
