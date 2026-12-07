"""S3 互換ストレージのオブジェクトキー．"""


def charts_key(history_id: str) -> str:
    return f"histories/{history_id}/charts.json"


def samples_key(history_id: str) -> str:
    return f"histories/{history_id}/samples.json"


def video_key(history_id: str) -> str:
    # 拡張子は付けない．種類は D1 の video_content_type で持つ
    return f"histories/{history_id}/video"
