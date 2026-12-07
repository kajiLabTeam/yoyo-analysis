"""センサー値からクォータニオンを求める．"""

import numpy as np
from numpy.typing import NDArray

from lib.madgwick import update_imu

Array = NDArray[np.float64]

# 解析用の Madgwick の利得
ANALYSIS_GAIN = 0.33
# Three.js 表示用の利得．移植元は ahrs の既定値（IMU 用）に任せていた
DISPLAY_GAIN = 0.033
# ahrs が既定で使う周波数 100 Hz の周期
DISPLAY_DEFAULT_DT = 0.01


def compute_analysis_quaternions(acc: Array, gyr: Array, dt: float) -> Array:
    """加速度（N×3）と角速度（N×3）から，一定周期 dt でクォータニオン（N×4）を返す．"""
    q = np.array([1.0, 0.0, 0.0, 0.0])
    out = np.empty((len(gyr), 4))
    for i in range(len(gyr)):
        q = update_imu(q, gyr[i], acc[i], dt, ANALYSIS_GAIN)
        out[i] = q
    return out


def compute_display_quaternions(times_ms: Array, acc: Array, gyro: Array) -> list[list[float]]:
    """表示用に，時刻差ごとの周期で更新したクォータニオンを返す．

    gyro は (gx, gy, gz)．座標軸は Three.js に合わせて (-gy, gz, -gx) に入れ替える．
    """
    q = np.array([1.0, 0.0, 0.0, 0.0])
    dt = DISPLAY_DEFAULT_DT
    last_t: float | None = None
    out: list[list[float]] = []
    for t, a, g in zip(times_ms, acc, gyro):
        if last_t is not None:
            step = (t - last_t) / 1000.0
            # 時刻が進まないサンプルは，直前の周期をそのまま使う
            if step > 0:
                dt = step
        last_t = t
        q = update_imu(q, np.array([-g[1], g[2], -g[0]]), a, dt, DISPLAY_GAIN)
        out.append(q.tolist())
    return out
