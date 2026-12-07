"""ループごとの継続時間と最大加速度，およびその集計を求める．"""

from dataclasses import dataclass

import numpy as np
from numpy.typing import NDArray

Array = NDArray[np.float64]


@dataclass(frozen=True)
class LoopMetrics:
    durations: list[float]
    # ループ区間に加速度のサンプルがない場合は None
    max_norms: list[float | None]
    mean_duration: float | None
    std_duration: float | None
    snap_median: float | None
    snap_std: float | None


def compute_loop_metrics(
    loops: list[tuple[int, int, int]], t_sec: Array, acc_t: Array, acc_xyz: Array
) -> LoopMetrics:
    """loops は (開始の谷，ピーク，終了の谷) のサンプル番号．"""
    acc_t_sec = acc_t / 1000
    acc_norm = np.sqrt((acc_xyz**2).sum(axis=1))
    durations: list[float] = []
    max_norms: list[float | None] = []
    for v1, _, v2 in loops:
        t_start, t_end = t_sec[v1], t_sec[v2]
        durations.append(float(t_end - t_start))
        # 移植元は先頭からの相対時刻を絶対時刻の加速度と比べている．その比較を保っている
        in_loop = (acc_t_sec >= t_start) & (acc_t_sec <= t_end)
        max_norms.append(float(acc_norm[in_loop].max()) if in_loop.any() else None)

    snap_vals = [v for v in max_norms if v is not None]
    return LoopMetrics(
        durations,
        max_norms,
        float(np.mean(durations)) if durations else None,
        float(np.std(durations)) if durations else None,
        float(np.median(snap_vals)) if snap_vals else None,
        float(np.std(snap_vals)) if snap_vals else None,
    )
