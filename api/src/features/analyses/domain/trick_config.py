"""トリックごとの検出設定．"""

TRICK_CONFIG: dict[str, dict] = {
    "inside_loop": {
        "axis": "gy",
        "peak_std": 1.0,
        "valley_std": 1.0,
        "max_loop_sec": 1.0,
        "stable_threshold_ratio": 0.30,
    },
    "outside_loop": {
        "axis": "gy",
        "peak_std": 1.0,
        "valley_std": 1.0,
        "max_loop_sec": 1.0,
        "stable_threshold_ratio": 0.30,
    },
}

SUPPORTED_HANDS = ("right", "left", "both")

RADAR_LABELS = {
    "ja": ["自身の類似度", "スナップばらつき", "ループ時間ばらつき", "安定開始ループ", "プロ類似度"],
    "en": ["Self Similarity", "Snap Variation", "Loop Time Variation", "Stable Start Loop", "Pro Similarity"],
}
