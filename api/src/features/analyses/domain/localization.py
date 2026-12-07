"""言語の判定と，言語ごとの表示文字列．"""


def pick_lang(raw: str | None) -> str:
    """en で始まる指定のときだけ en とし，それ以外は ja とする．"""
    return "en" if raw and raw.lower().startswith("en") else "ja"


def loop_line(lang: str, number: int, duration: float, max_norm: float | None) -> str:
    acc_text = "-" if max_norm is None else f"{max_norm:.3f}"
    if lang == "ja":
        return f"ループ {number}: {duration:.3f} 秒　{acc_text} m/s²"
    return f"Loop {number}: {duration:.3f} s  {acc_text} m/s²"
