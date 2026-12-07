"""POST /analyses のハンドラ．センサー値を受け取り，ループ解析の結果を返す．"""

import numpy as np
from fastapi import HTTPException
from pydantic import BaseModel

from features.analyses.domain import comments, scoring
from features.analyses.domain.localization import loop_line, pick_lang
from features.analyses.domain.loop_metrics import compute_loop_metrics
from features.analyses.domain.loops import detect_user_loops, slice_segments
from features.analyses.domain.pro_reference import resolve_pro_reference
from features.analyses.domain.quaternion import compute_analysis_quaternions, compute_display_quaternions
from features.analyses.domain.sensor_input import InvalidSensorInput, build_sensor_input
from features.analyses.domain.trick_config import RADAR_LABELS, SUPPORTED_HANDS, TRICK_CONFIG
from lib.dtw import dtw_matrix, dtw_to_reference


class AccSample(BaseModel):
    t: float
    ax: float
    ay: float
    az: float


class GyroSample(BaseModel):
    t: float
    gx: float
    gy: float
    gz: float | str


class CreateAnalysisRequest(BaseModel):
    acc: list[AccSample]
    gyro: list[GyroSample]
    hand: str = "right"
    trick: str = "inside_loop"
    player: str | None = "okada"
    lang: str | None = None


def create_analysis(body: CreateAnalysisRequest, accept_language: str | None) -> dict:
    if body.hand not in SUPPORTED_HANDS:
        raise HTTPException(400, f"Unsupported hand: {body.hand}")
    config = TRICK_CONFIG.get(body.trick)
    if config is None:
        raise HTTPException(400, f"Unsupported trick: {body.trick}")
    try:
        sensor = build_sensor_input(
            [(s.t, s.ax, s.ay, s.az) for s in body.acc],
            [(s.t, s.gx, s.gy, s.gz) for s in body.gyro],
            body.hand,
        )
    except InvalidSensorInput as error:
        raise HTTPException(422, str(error)) from error

    lang = pick_lang(body.lang or accept_language)
    pro = resolve_pro_reference(body.player, body.trick, body.hand)

    t0 = sensor.acc_t[0]
    dt = (sensor.acc_t[1] - t0) / 1000.0
    quats = compute_analysis_quaternions(sensor.acc_xyz, sensor.gyro, dt)
    quat_times = sensor.gyro_t / 1000.0
    t_sec = (sensor.gyro_t - t0) / 1000.0

    axis_column = {"gx": 0, "gy": 1, "gz": 2}[config["axis"]]
    detected = detect_user_loops(
        sensor.gyro[:, axis_column], t_sec, config["peak_std"], config["valley_std"], config["max_loop_sec"]
    )
    loops = detected.loops
    n = len(loops)

    segments = slice_segments(quat_times, quats, t_sec, loops)
    if any(len(s) == 0 for s in segments):
        raise HTTPException(422, "ループ区間にクォータニオンが含まれません．時刻の先頭が 0 から始まっているか確認してください")

    dtw_mat = dtw_matrix(segments)
    if pro.loop is not None:
        distances = dtw_to_reference(segments, pro.loop).tolist()
    else:
        distances = [0.0] * n

    similarity = scoring.self_similarity(dtw_mat)
    stable_loop = scoring.detect_stable_loop(dtw_mat, config["stable_threshold_ratio"])
    metrics = compute_loop_metrics(loops, t_sec, sensor.acc_t, sensor.acc_xyz)

    pro_mean = float(np.mean(distances[1:])) if len(distances) > 1 else None
    pro_median = float(np.median(distances)) if distances else None

    radar = scoring.radar_scores(similarity.score, metrics.snap_std, metrics.std_duration, stable_loop, pro_mean, n)
    scores_5 = scoring.five_point_scores(
        similarity.score, metrics.snap_std, metrics.std_duration, stable_loop, n, radar.pro_score
    )
    type_label = comments.types_dict.get(comments.classify_type(scores_5), "不明タイプ")
    generated = comments.generate_comments(scores_5)

    return {
        "charts": {
            "self_heatmap": {"matrix": dtw_mat.tolist()},
            "pro_heatmap": {"values": distances},
            "loop_plot": {
                "axis": config["axis"],
                "time": t_sec.tolist(),
                "gyro": detected.smoothed.tolist(),
                "peaks": detected.peaks,
                "valleys": detected.valleys,
                "loops": [[v1, v2] for v1, _, v2 in loops],
            },
            "compare_plot": {"distances": distances},
            "radar": {"labels": RADAR_LABELS[lang], "values": list(radar.labels_values.values())},
        },
        "radar_debug": radar.debug,
        "total_score": radar.total_score,
        "score": similarity.score,
        "raw_self_distance": similarity.raw_distance,
        "raw_self_median": similarity.raw_median,
        "loop_count": n,
        "stable_loop": stable_loop,
        "loop_mean_duration": metrics.mean_duration,
        "loop_std_duration": metrics.std_duration,
        "loop_duration_list": [
            loop_line(lang, i + 1, d, m) for i, (d, m) in enumerate(zip(metrics.durations, metrics.max_norms))
        ],
        "loop_max_acc_list": metrics.max_norms,
        "snap_median": metrics.snap_median,
        "snap_std": metrics.snap_std,
        "pro_score_100": radar.pro_score * 20,
        "pro_distance_mean": pro_mean,
        "pro_distance_median": pro_median,
        "type": type_label,
        "comments": {
            "strengths": [generated["strength"]],
            "weaknesses": [generated["weakness"]],
            "suggestions": [generated["improvement"]],
        },
        "quaternions": compute_display_quaternions(sensor.acc_t, sensor.acc_xyz, sensor.gyro_raw),
        "debug_pro_data": {
            "player": body.player,
            "trick": body.trick,
            "hand": body.hand,
            "pro_source": pro.source,
        },
    }
