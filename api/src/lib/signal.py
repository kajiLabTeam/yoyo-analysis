"""scipy.signal の savgol_filter・find_peaks を numpy だけで書き直したもの．

Worker のサイズ上限に収めるため，scipy に依存しない．
対応する引数は，移植元が使う範囲（height・distance・prominence）に限る．
"""

import math

import numpy as np
from numpy.typing import NDArray

Array = NDArray[np.float64]


def savgol_filter(x: Array, window_length: int, polyorder: int) -> Array:
    """scipy.signal.savgol_filter(mode="interp", deriv=0) と同じ結果を返す．"""
    x = np.asarray(x, dtype=np.float64)
    half = window_length // 2
    offsets = np.arange(-half, half + 1, dtype=np.float64)
    vander = np.vander(offsets, polyorder + 1, increasing=True)
    pinv = np.linalg.pinv(vander)
    coeffs = pinv[0]

    y = np.convolve(x, coeffs[::-1], mode="same")
    # 端は，端の window_length 点に多項式を当てはめて評価する
    t = offsets
    head = np.polynomial.polynomial.polyval(t[:half], pinv @ x[:window_length])
    tail = np.polynomial.polynomial.polyval(t[half + 1 :], pinv @ x[-window_length:])
    y[:half] = head
    y[-half:] = tail
    return y


def _local_maxima(x: Array) -> list[int]:
    peaks: list[int] = []
    i = 1
    i_max = len(x) - 1
    while i < i_max:
        if x[i - 1] < x[i]:
            ahead = i + 1
            while ahead < i_max and x[ahead] == x[i]:
                ahead += 1
            if x[ahead] < x[i]:
                peaks.append((i + ahead - 1) // 2)
                i = ahead
        i += 1
    return peaks


def _select_by_distance(peaks: NDArray[np.intp], priority: Array, distance: float) -> NDArray[np.intp]:
    dist = math.ceil(distance)
    keep = np.ones(len(peaks), dtype=bool)
    order = np.argsort(priority, kind="stable")
    for idx in range(len(peaks) - 1, -1, -1):
        j = order[idx]
        if not keep[j]:
            continue
        k = j - 1
        while k >= 0 and peaks[j] - peaks[k] < dist:
            keep[k] = False
            k -= 1
        k = j + 1
        while k < len(peaks) and peaks[k] - peaks[j] < dist:
            keep[k] = False
            k += 1
    return peaks[keep]


def _prominence(x: Array, peak: int) -> float:
    n = len(x)
    left_min = x[peak]
    i = peak
    while i >= 0 and x[i] <= x[peak]:
        left_min = min(left_min, x[i])
        i -= 1
    right_min = x[peak]
    i = peak
    while i < n and x[i] <= x[peak]:
        right_min = min(right_min, x[i])
        i += 1
    return float(x[peak] - max(left_min, right_min))


def find_peaks(
    x: Array,
    height: float | None = None,
    distance: float | None = None,
    prominence: float | None = None,
) -> NDArray[np.intp]:
    """scipy.signal.find_peaks の height・distance・prominence（下限のみ）に対応する．"""
    x = np.asarray(x, dtype=np.float64)
    peaks = np.array(_local_maxima(x), dtype=np.intp)
    if height is not None:
        peaks = peaks[x[peaks] >= height]
    if distance is not None and len(peaks) > 1:
        peaks = _select_by_distance(peaks, x[peaks], distance)
    if prominence is not None:
        peaks = np.array([p for p in peaks if _prominence(x, int(p)) >= prominence], dtype=np.intp)
    return peaks
