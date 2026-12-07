"""リクエストのセンサー値を，解析に使う配列へ整える．"""

from dataclasses import dataclass

import numpy as np
from numpy.typing import NDArray

from features.analyses.domain.loops import SMOOTH_WINDOW

Array = NDArray[np.float64]


class InvalidSensorInput(ValueError):
    """センサー値が解析できない形のときの例外．"""


@dataclass(frozen=True)
class SensorInput:
    acc_t: Array
    acc_xyz: Array
    gyro_t: Array
    # 左手は x・z を反転済み
    gyro: Array
    # 反転前の値．表示用のクォータニオンに使う
    gyro_raw: Array


def build_sensor_input(
    acc_rows: list[tuple[float, float, float, float]],
    gyro_rows: list[tuple[float, float, float, float | str]],
    hand: str,
) -> SensorInput:
    """acc は (t, ax, ay, az)，gyro は (t, gx, gy, gz)．gz は数値の文字列も受ける．

    Raises:
        InvalidSensorInput: 長さの不一致，平滑化の窓幅に満たない長さ，時刻の非増加，gz の非数値のとき．
    """
    if len(acc_rows) != len(gyro_rows):
        raise InvalidSensorInput("acc と gyro は同じ長さにしてください")
    if len(acc_rows) < SMOOTH_WINDOW:
        raise InvalidSensorInput(f"{SMOOTH_WINDOW} サンプル以上にしてください")

    acc = np.array([[*row] for row in acc_rows], dtype=np.float64)
    try:
        gyro_all = np.array([[*row] for row in gyro_rows], dtype=np.float64)
    except ValueError as error:
        raise InvalidSensorInput("gyro に数値でない値があります") from error
    if not np.isfinite(gyro_all).all() or not np.isfinite(acc).all():
        raise InvalidSensorInput("acc・gyro に有限でない値があります")
    if acc[1, 0] <= acc[0, 0]:
        raise InvalidSensorInput("acc の時刻が増加していません")

    gyro_raw = gyro_all[:, 1:4]
    gyro = gyro_raw.copy()
    if hand == "left":
        # 左手は x・z 軸の向きが右手と逆になる
        gyro[:, 0] = -gyro[:, 0]
        gyro[:, 2] = -gyro[:, 2]
    return SensorInput(acc[:, 0], acc[:, 1:4], gyro_all[:, 0], gyro, gyro_raw)
