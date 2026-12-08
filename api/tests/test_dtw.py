import numpy as np
import pytest

from lib.dtw import dtw_matrix, dtw_to_reference, fastdtw


def exact_dtw(x: np.ndarray, y: np.ndarray) -> float:
    """論文 2.1 節の漸化式を，全セルについて素直に計算する．"""
    n, m = len(x), len(y)
    d = np.full((n + 1, m + 1), np.inf)
    d[0, 0] = 0
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            d[i, j] = abs(x[i - 1] - y[j - 1]) + min(d[i - 1, j], d[i, j - 1], d[i - 1, j - 1])
    return float(d[n, m])


def random_walk(rng: np.random.Generator, length: int) -> np.ndarray:
    return np.cumsum(rng.normal(size=length))


class TestFastdtw:
    def test_radius_covering_whole_matrix_gives_exact_distance(self):
        rng = np.random.default_rng(0)
        for _ in range(30):
            x = random_walk(rng, int(rng.integers(100, 140)))
            y = random_walk(rng, int(rng.integers(100, 140)))

            distance, _ = fastdtw(x, y, radius=60)

            assert distance == pytest.approx(exact_dtw(x, y))

    def test_series_no_longer_than_radius_plus_two_gives_exact_distance(self):
        x = np.array([1.0, 5.0, 2.0])
        y = np.array([4.0, 1.0, 1.0, 3.0, 9.0, 2.0])

        distance, _ = fastdtw(x, y, radius=1)

        assert distance == pytest.approx(exact_dtw(x, y))

    def test_distance_is_never_below_exact_distance(self):
        rng = np.random.default_rng(1)
        for _ in range(30):
            x = random_walk(rng, int(rng.integers(1, 80)))
            y = random_walk(rng, int(rng.integers(1, 80)))

            distance, _ = fastdtw(x, y, radius=1)

            assert distance >= exact_dtw(x, y) - 1e-9

    def test_odd_length_series_reach_both_corners(self):
        rng = np.random.default_rng(7)
        x, y = random_walk(rng, 31), random_walk(rng, 45)

        distance, path = fastdtw(x, y, radius=0)

        assert (path[0], path[-1]) == ((0, 0), (30, 44))
        assert distance >= exact_dtw(x, y) - 1e-9

    def test_empty_series_raises_value_error(self):
        with pytest.raises(ValueError):
            fastdtw(np.zeros(0), np.ones(5))

    def test_negative_radius_raises_value_error(self):
        with pytest.raises(ValueError):
            fastdtw(np.ones(20), np.ones(20), radius=-1)

    def test_identical_series_have_zero_distance(self):
        x = random_walk(np.random.default_rng(2), 101)

        distance, _ = fastdtw(x, x)

        assert distance == 0

    def test_path_starts_and_ends_at_corners_and_moves_monotonically(self):
        rng = np.random.default_rng(3)
        x, y = random_walk(rng, 57), random_walk(rng, 40)

        _, path = fastdtw(x, y)

        steps = [(b[0] - a[0], b[1] - a[1]) for a, b in zip(path, path[1:])]
        assert (path[0], path[-1]) == ((0, 0), (56, 39))
        assert all(step in {(1, 0), (0, 1), (1, 1)} for step in steps)

    def test_distance_equals_sum_of_absolute_differences_along_path(self):
        rng = np.random.default_rng(4)
        x, y = random_walk(rng, 63), random_walk(rng, 70)

        distance, path = fastdtw(x, y)

        assert distance == pytest.approx(sum(abs(x[i] - y[j]) for i, j in path))


class TestDtwMatrix:
    def test_diagonal_is_zero_and_sums_channels(self):
        rng = np.random.default_rng(5)
        segments = [rng.normal(size=(int(rng.integers(5, 12)), 3)) for _ in range(4)]

        mat = dtw_matrix(segments)

        # 長さが radius + 2 以下の系列は厳密な DTW になるので，値が一致する
        short = [rng.normal(size=(3, 3)) for _ in range(2)]
        expected = sum(exact_dtw(short[0][:, c], short[1][:, c]) for c in range(3))
        assert mat.shape == (4, 4)
        assert np.all(np.diag(mat) == 0)
        assert np.array_equal(mat, mat.T)
        assert dtw_matrix(short)[0, 1] == pytest.approx(expected)

    def test_empty_input_gives_empty_matrix(self):
        assert dtw_matrix([]).shape == (0, 0)


class TestDtwToReference:
    def test_returns_one_distance_per_segment(self):
        rng = np.random.default_rng(6)
        segments = [rng.normal(size=(8, 2)) for _ in range(3)]

        distances = dtw_to_reference(segments, segments[1])

        assert distances.shape == (3,)
        assert distances[1] == 0

    def test_empty_input_gives_empty_array(self):
        assert dtw_to_reference([], np.zeros((5, 2))).shape == (0,)
