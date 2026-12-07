"""プロの基準ループを，選手・トリック・手から引く．

基準ループは scripts/generate_pro_reference.py が pro_csv から生成する．
"""

from dataclasses import dataclass

import numpy as np
from numpy.typing import NDArray

from features.analyses.domain.pro_reference_data import REFERENCE_LOOPS

Array = NDArray[np.float64]

FALLBACK_PLAYERS = ("kato", "takagi", "takami", "okada")
LEGACY_FALLBACK_PLAYERS = ("okada", "kato", "takagi", "takami")


@dataclass(frozen=True)
class ProReference:
    # pro_csv 以下の相対ディレクトリ
    source: str
    # 基準ループ（長さ×4）．プロのループが 3 つ未満で決められなかった場合は None
    loop: Array | None


def _find(player: str, trick: str, hand: str) -> str | None:
    """hand のディレクトリ，both，トリック直下の順に探す．"""
    for sub in (hand, "both", ""):
        source = f"{player}/{trick}/{sub}" if sub else f"{player}/{trick}"
        if source in REFERENCE_LOOPS:
            return source
    return None


def resolve_pro_reference(player: str | None, trick: str, hand: str) -> ProReference:
    """指定の選手を優先し，なければ他の選手，旧来の既定の順に探す．"""
    candidates = [player] if player else []
    candidates += [p for p in FALLBACK_PLAYERS if p not in candidates]
    source = next((s for p in candidates if (s := _find(p, trick, hand))), None)

    if source is None:
        # 旧来の後方互換．インアウトループは同トリックを優先する
        legacy_trick = trick if trick == "inout_loop" else "inside_loop"
        source = next((s for p in LEGACY_FALLBACK_PLAYERS if (s := _find(p, legacy_trick, hand))), None)

    if source is None:
        source = "okada/inside_loop/left" if hand == "left" else "okada/inside_loop/right"

    rows = REFERENCE_LOOPS[source]
    return ProReference(source, np.array(rows, dtype=np.float64) if rows else None)
