"""pro_csv から，選手・トリック・手ごとのプロの基準ループを生成する．

使い方: uv run python scripts/generate_pro_reference.py <pro_csv のディレクトリ>

移植元の /analyze と同じ手順で，プロのループを検出して総当たりで DTW を測り，
両端を除いて距離の合計が最小のループを基準ループとして書き出す．
"""

import csv
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "api" / "src"))

from features.analyses.domain.loops import detect_pro_loops, slice_segments  # noqa: E402
from features.analyses.domain.quaternion import compute_analysis_quaternions  # noqa: E402
from lib.dtw import dtw_matrix  # noqa: E402

OUTPUT = ROOT / "api" / "src" / "features" / "analyses" / "domain" / "pro_reference_data.py"


def read_csv(path: Path) -> np.ndarray:
    """time,x,y,z の CSV を読む．数値にできない値は欠損（NaN）にする．"""
    with path.open(newline="") as f:
        rows = list(csv.reader(f))[1:]

    def to_float(text: str) -> float:
        try:
            return float(text)
        except ValueError:
            return float("nan")

    return np.array([[to_float(v) for v in row] for row in rows])


def reference_loop(acc_path: Path, gyro_path: Path) -> list[list[float]] | None:
    acc = read_csv(acc_path)
    gyro = read_csv(gyro_path)
    dt = (acc[1, 0] - acc[0, 0]) / 1000.0
    quats = compute_analysis_quaternions(acc[:, 1:4], gyro[:, 1:4], dt)
    t_sec = (gyro[:, 0] - gyro[0, 0]) / 1000.0
    detected = detect_pro_loops(gyro[:, 2], t_sec)
    segments = slice_segments(gyro[:, 0] / 1000.0, quats, t_sec, detected.loops)
    if len(segments) < 3:
        return None
    row_sums = dtw_matrix(segments).sum(axis=1)
    # 両端のループは除いて選ぶ
    ref_index = 1 + int(np.argmin(row_sums[1:-1]))
    return segments[ref_index].tolist()


def main(pro_csv: Path) -> None:
    result: dict[str, list[list[float]] | None] = {}
    directories = sorted({path.parent for path in pro_csv.rglob("*acc*.csv")})
    for directory in directories:
        acc_files = sorted(directory.glob("*acc*.csv"))
        gyro_files = sorted(directory.glob("*gyro*.csv"))
        if not gyro_files:
            continue
        # 1 ディレクトリに 1 組だけ置く前提．複数あれば，名前順の先頭どうしを組にする
        source = directory.relative_to(pro_csv).as_posix()
        result[source] = reference_loop(acc_files[0], gyro_files[0])
        loop = result[source]
        print(f"{source}: {'None' if loop is None else f'{len(loop)} samples'}")

    lines = [
        '"""scripts/generate_pro_reference.py が生成したファイル．手で編集しない．"""',
        "",
        "REFERENCE_LOOPS: dict[str, list[list[float]] | None] = {",
    ]
    for source, loop in result.items():
        lines.append(f"    {source!r}: {loop!r},")
    lines += ["}", ""]
    OUTPUT.write_text("\n".join(lines))
    print(f"wrote {OUTPUT} ({OUTPUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
