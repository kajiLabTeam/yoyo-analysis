"""厳密な DTW を numpy で一括計算する．

移植元は近似の fastdtw（radius=1）を使っており，ここでの値は完全には一致しない．
経路の歩幅と距離（絶対差の和）は fastdtw と同じ．
"""

import numpy as np
from numpy.typing import NDArray

Array = NDArray[np.float64]


def dtw_distances(xs: Array, x_len: NDArray[np.intp], ys: Array, y_len: NDArray[np.intp]) -> Array:
    """B 組の系列対について，厳密な DTW 距離を一括で返す．

    xs は (B, N)，ys は (B, M)．各組の有効な長さは x_len・y_len で，それより後ろは無視する．
    反対角線ごとに更新するので，Python のループは N + M - 1 回で済む．
    """
    b, n = xs.shape
    m = ys.shape[1]
    # 列 0 は番兵（常に inf）．セル (i, j) は反対角線 d = i + j の配列の列 i + 1 に置く
    prev2 = np.full((b, n + 1), np.inf)
    prev1 = np.full((b, n + 1), np.inf)
    out = np.full(b, np.nan)
    last_d = x_len + y_len - 2
    rows = np.arange(b)
    for d in range(n + m - 1):
        lo, hi = max(0, d - m + 1), min(d, n - 1)
        i = np.arange(lo, hi + 1)
        j = d - i
        cost = np.abs(xs[:, i] - ys[:, j])
        cost[(i[None, :] >= x_len[:, None]) | (j[None, :] >= y_len[:, None])] = np.inf
        if d == 0:
            best = np.zeros((b, 1))
        else:
            best = np.minimum(np.minimum(prev1[:, i + 1], prev1[:, i]), prev2[:, i])
        cur = np.full((b, n + 1), np.inf)
        cur[:, i + 1] = cost + best
        done = last_d == d
        if done.any():
            out[done] = cur[rows[done], x_len[done]]
        prev2, prev1 = prev1, cur
    return out


def dtw_matrix(segments: list[Array]) -> Array:
    """各ループ（形状 (長さ, チャンネル数)）の総当たりで，チャンネルごとの DTW 距離を合計した行列を返す．"""
    count = len(segments)
    mat = np.zeros((count, count))
    if count == 0:
        return mat
    lens = np.array([len(s) for s in segments], dtype=np.intp)
    channels = segments[0].shape[1]
    max_len = int(lens.max())
    padded = np.zeros((count, max_len, channels))
    for k, s in enumerate(segments):
        padded[k, : len(s)] = s
    for a in range(count):
        # 行 a の相手すべて × 全チャンネルを 1 回で計算する
        ys = padded.transpose(0, 2, 1).reshape(count * channels, max_len)
        xs = np.repeat(padded[a].T[None], count, axis=0).reshape(count * channels, max_len)
        # xs は (count*channels, max_len)．a の長さは全組で同じ
        dist = dtw_distances(
            xs,
            np.full(count * channels, lens[a], dtype=np.intp),
            ys,
            np.repeat(lens, channels),
        )
        mat[a] = dist.reshape(count, channels).sum(axis=1)
    return mat


def dtw_to_reference(segments: list[Array], reference: Array) -> Array:
    """各ループと基準ループの，チャンネルごとの DTW 距離の合計を返す．"""
    count = len(segments)
    if count == 0:
        return np.zeros(0)
    channels = reference.shape[1]
    lens = np.array([len(s) for s in segments], dtype=np.intp)
    max_len = int(lens.max())
    padded = np.zeros((count, max_len, channels))
    for k, s in enumerate(segments):
        padded[k, : len(s)] = s
    xs = padded.transpose(0, 2, 1).reshape(count * channels, max_len)
    ys = np.repeat(reference.T[None], count, axis=0).reshape(count * channels, len(reference))
    dist = dtw_distances(
        xs,
        np.repeat(lens, channels),
        ys,
        np.full(count * channels, len(reference), dtype=np.intp),
    )
    return dist.reshape(count, channels).sum(axis=1)
