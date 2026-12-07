"""DTW 距離行列などから，各指標と 5 段階のスコアを求める．"""

from dataclasses import dataclass

import numpy as np
from numpy.typing import NDArray

Array = NDArray[np.float64]


@dataclass(frozen=True)
class SelfSimilarity:
    score: float
    raw_distance: float | None
    raw_median: float | None


def self_similarity(dtw_mat: Array) -> SelfSimilarity:
    """行列の上三角（自分自身を除く全ペア）から，100 点満点の自己類似度を求める．"""
    n = dtw_mat.shape[0]
    vals = dtw_mat[np.triu_indices(n, 1)]
    if vals.size == 0 or np.isnan(vals).any():
        return SelfSimilarity(0.0, None, None)
    if vals.max() == vals.min():
        norm = np.zeros_like(vals)
    else:
        norm = (vals - vals.min()) / (vals.max() - vals.min())
    return SelfSimilarity(float((100 * (1.0 - norm)).mean()), float(np.mean(vals)), float(np.median(vals)))


def detect_stable_loop(dtw_mat: Array, threshold_ratio: float) -> int | None:
    """距離の合計が最小のループを代表とし，代表との距離が閾値以下になる最初のループ番号（1 始まり）を返す．"""
    n = dtw_mat.shape[0]
    if n < 2:
        return None
    rep_idx = int(np.argmin(dtw_mat.sum(axis=1)))
    rep_distances = dtw_mat[rep_idx, :]
    threshold = rep_distances.max() * threshold_ratio
    stable = [i for i, d in enumerate(rep_distances) if d <= threshold]
    if not stable:
        return None
    return min(stable) + 1


def _clamp01(value: float) -> float:
    return min(max(value, 0.0), 1.0)


def _stable_start_score(stable_loop: int | None, loop_count: int | None) -> float:
    if stable_loop is None or loop_count is None:
        return 0.0
    # 10 ループを基準に，しきい値をループ数に比例させる
    scale = loop_count / 10.0
    full_until = int(round(3 * scale))
    zero_from = int(round(8 * scale))
    if stable_loop <= full_until:
        return 5.0
    if stable_loop >= zero_from:
        return 0.0
    return 5 * (zero_from - stable_loop) / (zero_from - full_until)


@dataclass(frozen=True)
class RadarResult:
    labels_values: dict[str, float]
    total_score: float
    pro_score: float
    debug: dict


def radar_scores(
    score: float | None,
    snap_std: float | None,
    loop_std: float | None,
    stable_loop: int | None,
    pro_distance: float | None,
    loop_count: int | None,
) -> RadarResult:
    """レーダーチャート用の 5 指標（0〜5）と，その平均を 100 点にした総合点を求める．"""
    pre: dict[str, float] = {}
    post: dict[str, float] = {}

    if score is None or score <= 0:
        pre["score"], post["score"] = 0.0, 0.0
    else:
        pre["score"] = _clamp01((score - 40) / (75 - 40))
        post["score"] = 5 * pre["score"] ** 1.1

    if snap_std is None:
        pre["snap_std"], post["snap_std"] = 0.0, 0.0
    else:
        pre["snap_std"] = _clamp01((55 - snap_std) / (55 - 15))
        post["snap_std"] = 5 * pre["snap_std"] ** 1.1

    if loop_std is None:
        pre["loop_std"], post["loop_std"] = 0.0, 0.0
    else:
        pre["loop_std"] = _clamp01((0.18 - loop_std) / (0.18 - 0.08))
        post["loop_std"] = 5 * pre["loop_std"] ** 1.15

    stable = _stable_start_score(stable_loop, loop_count)
    pre["stable_loop"], post["stable_loop"] = stable, stable

    if pro_distance is None:
        pre["pro_distance"], post["pro_distance"] = 0.0, 0.0
    else:
        pre["pro_distance"] = _clamp01((100 - pro_distance) / (100 - 30))
        post["pro_distance"] = 5 * pre["pro_distance"] ** 1.1

    values = {
        "self_similarity": post["score"],
        "snap_variation": post["snap_std"],
        "loop_time_variation": post["loop_std"],
        "stable_start": post["stable_loop"],
        "pro_similarity": post["pro_distance"],
    }
    total = float(np.mean(list(values.values())) * 20)
    debug = {
        "inputs": {
            "score": score,
            "snap_std": snap_std,
            "loop_std": loop_std,
            "stable_loop": stable_loop,
            "pro_distance": pro_distance,
            "loop_count": loop_count,
        },
        "pre_power_values": pre,
        "post_power_values": post,
    }
    return RadarResult(values, total, float(post["pro_distance"]), debug)


def five_point_scores(
    score: float,
    snap_std: float | None,
    loop_std: float | None,
    stable_loop: int | None,
    loop_count: int,
    pro_score: float,
) -> dict[str, float]:
    """タイプ判定とコメント生成に使う 5 段階（0〜5）のスコアを求める．レーダーとは閾値が異なる．"""
    if score <= 0:
        s_self = 0.0
    else:
        s_self = 5 * (min(max(score, 0), 85) / 85) ** 1.2

    s_snap = 0.0 if snap_std is None else 5 * _clamp01((80 - snap_std) / (80 - 20)) ** 1.2
    s_loop = 0.0 if loop_std is None else 5 * _clamp01((0.3 - loop_std) / (0.3 - 0.08)) ** 1.2

    return {
        "self_sim": s_self,
        "snap_var": s_snap,
        "loop_var": s_loop,
        "stable_start": _stable_start_score(stable_loop, loop_count),
        "pro_sim": pro_score,
    }
