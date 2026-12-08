"""FastDTW（Salvador & Chan, 2004）を，論文の Figure 7 の手順どおりに実装する．

粗視化（reduceByHalf）・射影・radius による窓の拡張・窓内の DTW（精密化）を再帰で行う．
距離は絶対差の和．ループの各チャンネルは 1 次元の系列として別々に計算し，合計する．

radius は射影した後のフル解像度の窓を，上下左右に radius セル広げる（論文 Figure 6）．
論文は長さが奇数のときの粗視化を定めていないため，末尾の 1 点はそのまま残す．
"""

import numpy as np
from numpy.typing import NDArray

Array = NDArray[np.float64]
Path = list[tuple[int, int]]

DEFAULT_RADIUS = 1

# 窓内の DTW で，最小の隣接セルを選ぶ向き
_FROM_ABOVE = 0
_FROM_LEFT = 1
_FROM_DIAGONAL = 2


def fastdtw(x: Array, y: Array, radius: int = DEFAULT_RADIUS) -> tuple[float, Path]:
    """2 本の 1 次元系列の DTW 距離を FastDTW で近似し，距離とワープパス（0 始まりの (i, j) の列）を返す．

    系列が空か radius が負のときは ValueError を送出する．
    """
    if len(x) == 0 or len(y) == 0:
        raise ValueError("系列は 1 点以上の長さが必要です")
    if radius < 0:
        raise ValueError("radius は 0 以上にしてください")
    min_size = radius + 2
    n, m = len(x), len(y)
    if n <= min_size or m <= min_size:
        return _windowed_dtw(x, y, [0] * n, [m - 1] * n)
    _, low_path = fastdtw(_reduce_by_half(x), _reduce_by_half(y), radius)
    lows, highs = _expanded_window(low_path, n, m, radius)
    return _windowed_dtw(x, y, lows, highs)


def _reduce_by_half(x: Array) -> Array:
    """隣り合う 2 点を平均して半分の長さにする．長さが奇数なら，末尾の 1 点はそのまま残す．"""
    pairs = len(x) // 2
    reduced = (x[0 : 2 * pairs : 2] + x[1 : 2 * pairs : 2]) / 2
    return np.append(reduced, x[-1]) if len(x) % 2 else reduced


def _expanded_window(low_path: Path, n: int, m: int, radius: int) -> tuple[list[int], list[int]]:
    """半分の解像度のパスをフル解像度に射影し，radius 分広げた窓を，行ごとの列の範囲 [lows[i], highs[i]] で返す．"""
    low_rows = low_path[-1][0] + 1
    low_min = [m] * low_rows
    low_max = [-1] * low_rows
    for a, b in low_path:
        low_min[a] = min(low_min[a], b)
        low_max[a] = max(low_max[a], b)
    # パスは単調なので，各行の列は連続する．射影した各行の範囲は 2 倍に伸ばした範囲になる
    proj_lows = [2 * low_min[i // 2] for i in range(n)]
    proj_highs = [2 * low_max[i // 2] + 1 for i in range(n)]
    lows = []
    highs = []
    for i in range(n):
        around = slice(max(0, i - radius), i + radius + 1)
        lows.append(max(0, min(proj_lows[around]) - radius))
        highs.append(min(m - 1, max(proj_highs[around]) + radius))
    return lows, highs


def _windowed_dtw(x: Array, y: Array, lows: list[int], highs: list[int]) -> tuple[float, Path]:
    """窓（行 i は列 lows[i] から highs[i] まで）の中だけで DTW を計算し，距離とワープパスを返す．"""
    xs = x.tolist()
    ys = y.tolist()
    inf = float("inf")
    costs: list[list[float]] = []
    moves: list[list[int]] = []
    for i, (low, high) in enumerate(zip(lows, highs)):
        above = costs[i - 1] if i > 0 else []
        above_low = lows[i - 1] if i > 0 else 0
        above_high = highs[i - 1] if i > 0 else -1
        row = [inf] * (high - low + 1)
        row_moves = [_FROM_ABOVE] * (high - low + 1)
        for j in range(low, high + 1):
            if i == 0 and j == 0:
                row[0] = abs(xs[0] - ys[0])
                continue
            up = above[j - above_low] if above_low <= j <= above_high else inf
            left = row[j - low - 1] if j > low else inf
            diagonal = above[j - 1 - above_low] if above_low <= j - 1 <= above_high else inf
            best, move = up, _FROM_ABOVE
            if left < best:
                best, move = left, _FROM_LEFT
            if diagonal < best:
                best, move = diagonal, _FROM_DIAGONAL
            row[j - low] = best + abs(xs[i] - ys[j])
            row_moves[j - low] = move
        costs.append(row)
        moves.append(row_moves)

    i, j = len(xs) - 1, len(ys) - 1
    distance = costs[i][j - lows[i]]
    path = [(i, j)]
    while (i, j) != (0, 0):
        move = moves[i][j - lows[i]]
        if move != _FROM_LEFT:
            i -= 1
        if move != _FROM_ABOVE:
            j -= 1
        path.append((i, j))
    path.reverse()
    return distance, path


def _channel_distance_sum(a: Array, b: Array) -> float:
    """形状 (長さ, チャンネル数) の 2 本の系列について，チャンネルごとの FastDTW 距離の合計を返す．"""
    return sum(fastdtw(a[:, c], b[:, c])[0] for c in range(a.shape[1]))


def dtw_matrix(segments: list[Array]) -> Array:
    """各ループ（形状 (長さ, チャンネル数)）の総当たりで，チャンネルごとの DTW 距離を合計した行列を返す．

    計算量を減らすため，対角は 0 とし，上三角だけを計算して下三角へ写す（対称行列として扱う）．
    """
    count = len(segments)
    mat = np.zeros((count, count))
    for a in range(count):
        for b in range(a + 1, count):
            mat[a, b] = mat[b, a] = _channel_distance_sum(segments[a], segments[b])
    return mat


def dtw_to_reference(segments: list[Array], reference: Array) -> Array:
    """各ループと基準ループの，チャンネルごとの DTW 距離の合計を返す．"""
    return np.array([_channel_distance_sum(s, reference) for s in segments])
