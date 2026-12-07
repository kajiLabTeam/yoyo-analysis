"""ahrs.filters.Madgwick.updateIMU（ahrs 0.4.0）を numpy だけで書き直したもの．

ahrs は import 時に現在日付で地磁気モデルを作り，Worker のトップレベルでは
import に失敗するため使わない．
"""

import numpy as np
from numpy.typing import NDArray

Array = NDArray[np.float64]


def _quat_product(p: Array, r: Array) -> Array:
    pw, px, py, pz = p
    rw, rx, ry, rz = r
    return np.array(
        [
            pw * rw - px * rx - py * ry - pz * rz,
            pw * rx + px * rw + py * rz - pz * ry,
            pw * ry - px * rz + py * rw + pz * rx,
            pw * rz + px * ry - py * rx + pz * rw,
        ]
    )


def update_imu(q: Array, gyr: Array, acc: Array, dt: float, gain: float) -> Array:
    """角速度（rad/s）と加速度から，クォータニオンを 1 ステップ更新する．"""
    q = np.asarray(q, dtype=np.float64)
    gyr = np.asarray(gyr, dtype=np.float64)
    acc = np.asarray(acc, dtype=np.float64)
    if np.linalg.norm(gyr) == 0:
        return q
    q_dot = 0.5 * _quat_product(q, np.array([0.0, *gyr]))
    a_norm = np.linalg.norm(acc)
    if a_norm > 0:
        a = acc / a_norm
        qw, qx, qy, qz = q / np.linalg.norm(q)
        f = np.array(
            [
                2.0 * (qx * qz - qw * qy) - a[0],
                2.0 * (qw * qx + qy * qz) - a[1],
                2.0 * (0.5 - qx**2 - qy**2) - a[2],
            ]
        )
        if np.linalg.norm(f) > 0:
            jac = np.array(
                [
                    [-2.0 * qy, 2.0 * qz, -2.0 * qw, 2.0 * qx],
                    [2.0 * qx, 2.0 * qw, 2.0 * qz, 2.0 * qy],
                    [0.0, -4.0 * qx, -4.0 * qy, 0.0],
                ]
            )
            grad = jac.T @ f
            grad /= np.linalg.norm(grad)
            q_dot -= gain * grad
    q_new = q + q_dot * dt
    return q_new / np.linalg.norm(q_new)
