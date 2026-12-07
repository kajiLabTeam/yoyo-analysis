"""ジャイロ波形からループ区間を検出し，クォータニオンを区間ごとに切り出す．"""

from dataclasses import dataclass

import numpy as np
from numpy.typing import NDArray

from lib.signal import find_peaks, savgol_filter

Array = NDArray[np.float64]

SMOOTH_WINDOW = 11
SMOOTH_POLYORDER = 3
# 極値の二重検出を避けるための最小間隔
MIN_EXTREMA_INTERVAL_SEC = 0.25
PROMINENCE_RATIO = 0.35
PRO_MAX_LOOP_SEC = 1.0


@dataclass(frozen=True)
class DetectedLoops:
    smoothed: Array
    peaks: list[int]
    valleys: list[int]
    # (開始の谷，ピーク，終了の谷) のサンプル番号
    loops: list[tuple[int, int, int]]


def _collect_loops(
    smoothed: Array,
    t_sec: Array,
    peaks: list[int],
    valleys: list[int],
    peak_threshold: float,
    valley_threshold: float,
    max_loop_sec: float,
) -> list[tuple[int, int, int]]:
    loops: list[tuple[int, int, int]] = []
    i = 0
    while i < len(valleys) - 1:
        v1 = valleys[i]
        later_peaks = [p for p in peaks if p > v1 and smoothed[p] > peak_threshold]
        if later_peaks:
            p = later_peaks[0]
            later_valleys = [v for v in valleys if v > p and smoothed[v] < valley_threshold]
            if later_valleys and t_sec[later_valleys[0]] - t_sec[v1] <= max_loop_sec:
                loops.append((v1, p, later_valleys[0]))
                i = valleys.index(later_valleys[0])
                continue
        i += 1
    return loops


def detect_user_loops(
    gyro_axis: Array,
    t_sec: Array,
    peak_std: float,
    valley_std: float,
    max_loop_sec: float,
) -> DetectedLoops:
    """利用者のデータからループを検出する．"""
    y = savgol_filter(gyro_axis, SMOOTH_WINDOW, SMOOTH_POLYORDER)
    mean, std = float(y.mean()), float(y.std())
    dt_sec = float(np.median(np.diff(t_sec)))
    min_distance = max(1, int(MIN_EXTREMA_INTERVAL_SEC / dt_sec))
    prominence = PROMINENCE_RATIO * std
    peaks = find_peaks(y, height=mean + peak_std * std, distance=min_distance, prominence=prominence)
    valleys = find_peaks(-y, height=valley_std * std - mean, distance=min_distance, prominence=prominence)
    peak_list, valley_list = peaks.tolist(), valleys.tolist()
    loops = _collect_loops(
        y, t_sec, peak_list, valley_list, mean + peak_std * std, mean - valley_std * std, max_loop_sec
    )
    return DetectedLoops(y, peak_list, valley_list, loops)


def detect_pro_loops(gyro_axis: Array, t_sec: Array) -> DetectedLoops:
    """プロのデータからループを検出する．標準偏差 1 倍の単一閾値で，間隔・突出度の条件は使わない．"""
    y = savgol_filter(gyro_axis, SMOOTH_WINDOW, SMOOTH_POLYORDER)
    mean, std = float(y.mean()), float(y.std())
    peaks = find_peaks(y, height=mean + std).tolist()
    valleys = find_peaks(-y, height=std - mean).tolist()
    loops: list[tuple[int, int, int]] = []
    i = 0
    while i < len(valleys) - 1:
        v1 = valleys[i]
        later_peaks = [p for p in peaks if p > v1 and y[p] > mean + std]
        if not later_peaks:
            i += 1
            continue
        p = later_peaks[0]
        later_valleys = [v for v in valleys if v > p and y[v] < mean - std]
        if not later_valleys:
            i += 1
            continue
        v2 = later_valleys[0]
        if y[p] - y[v1] >= 0 and y[p] - y[v2] >= 0 and t_sec[v2] - t_sec[v1] <= PRO_MAX_LOOP_SEC:
            loops.append((v1, p, v2))
            i = valleys.index(v2)
        else:
            i += 1
    return DetectedLoops(y, peaks, valleys, loops)


def slice_segments(
    quat_times: Array, quats: Array, t_sec: Array, loops: list[tuple[int, int, int]]
) -> list[Array]:
    """各ループの時間範囲に入るクォータニオンを切り出す．

    移植元は，クォータニオンの時刻（絶対値）と区間の時刻（先頭からの相対値）を
    そのまま比較しているため，同じ比較をそのまま移している．
    """
    segments: list[Array] = []
    for v1, _, v2 in loops:
        mask = (quat_times >= t_sec[v1]) & (quat_times <= t_sec[v2])
        segments.append(quats[mask])
    return segments
