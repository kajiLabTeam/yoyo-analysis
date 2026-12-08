"""POST /histories のハンドラ．解析結果と生サンプルを保存する．"""

import json
import logging
from typing import Annotated, Any
from uuid import uuid4

from fastapi import HTTPException
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from features.histories.domain import keys, repository
from features.histories.domain.cleanup import delete_objects_quietly
from lib.s3 import S3Client

logger = logging.getLogger(__name__)


# NaN・Infinity は標準の JSON で表せず，保存後に読み出せなくなるため許さない
Number = Annotated[float, Field(allow_inf_nan=False)]
Text = Annotated[str, Field(max_length=2000)]
MAX_SAMPLES = 200_000


class Comments(BaseModel):
    strengths: list[Text] = Field(max_length=50)
    weaknesses: list[Text] = Field(max_length=50)
    suggestions: list[Text] = Field(max_length=50)


class DebugProData(BaseModel):
    """解析 API が，実際に評価した条件．履歴の技・利き手・プロは，ここから取る．"""

    trick: str = Field(min_length=1, max_length=100)
    hand: str = Field(min_length=1, max_length=100)
    player: str | None = Field(default=None, max_length=100)


class AnalysisResult(BaseModel):
    """POST /analyses のレスポンスのうち，保存する項目．クォータニオンなどそれ以外は無視する．"""

    charts: dict[str, Any]
    total_score: Number
    score: Number
    loop_count: int
    stable_loop: int | None
    loop_mean_duration: Number | None
    loop_std_duration: Number | None
    snap_median: Number | None
    snap_std: Number | None
    pro_distance_mean: Number | None
    type: str = Field(max_length=100)
    comments: Comments
    debug_pro_data: DebugProData


class Sample(BaseModel):
    t: Number
    ax: Number
    ay: Number
    az: Number
    gx: Number
    gy: Number
    gz: Number


class CreateHistoryRequest(BaseModel):
    result: AnalysisResult
    samples: list[Sample] = Field(min_length=1, max_length=MAX_SAMPLES)
    user_name: str = Field(min_length=1, max_length=100)

    @field_validator("user_name")
    @classmethod
    def strip_user_name(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("ユーザ名が空です")
        return stripped


def _json_bytes(value: Any) -> bytes:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).encode()


async def create_history(body: CreateHistoryRequest, session: Session, storage: S3Client) -> dict[str, Any]:
    result = body.result
    history_id = str(uuid4())
    attempt = repository.next_attempt(session, body.user_name, result.debug_pro_data.trick)
    charts_key, samples_key = keys.charts_key(history_id), keys.samples_key(history_id)
    stored: list[str] = []
    try:
        # PUT の途中で失敗しても，保存済みの可能性があるため，PUT の前にキーを記録する
        stored.append(charts_key)
        await storage.put_object(charts_key, _json_bytes(result.charts), "application/json")
        stored.append(samples_key)
        await storage.put_object(
            samples_key, _json_bytes([sample.model_dump() for sample in body.samples]), "application/json"
        )
        # 孤立したオブジェクトを残さないよう，D1 への追加を最後に行う
        repository.insert_history(
            session,
            id=history_id,
            created_at=repository.now_iso(),
            user_name=body.user_name,
            attempt=attempt,
            trick=result.debug_pro_data.trick,
            hand=result.debug_pro_data.hand,
            player=result.debug_pro_data.player,
            total_score=result.total_score,
            score=result.score,
            loop_count=result.loop_count,
            stable_loop=result.stable_loop,
            pro_distance_mean=result.pro_distance_mean,
            loop_mean_duration=result.loop_mean_duration,
            loop_std_duration=result.loop_std_duration,
            snap_median=result.snap_median,
            snap_std=result.snap_std,
            type=result.type,
            comments_json=result.comments.model_dump_json(),
            charts_key=charts_key,
            samples_key=samples_key,
        )
    except IntegrityError as error:
        session.rollback()
        await delete_objects_quietly(storage, stored)
        raise HTTPException(409, "同じユーザ名・技・回数の履歴がすでにあります．もう一度保存してください") from error
    except Exception:
        logger.exception("履歴の保存に失敗しました: %s", history_id)
        session.rollback()
        await delete_objects_quietly(storage, stored)
        raise
    return {"id": history_id, "user_name": body.user_name, "attempt": attempt, "trick": result.debug_pro_data.trick}
