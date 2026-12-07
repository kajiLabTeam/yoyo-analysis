"""Basic 認証の検証．Worker の入口で，web・API のすべてのリクエストに適用する．"""

import base64
import binascii
import hmac
from typing import Any


def is_authorized(authorization: str | None, env: Any) -> bool:
    """Authorization ヘッダーが BASIC_AUTH_USER・BASIC_AUTH_PASSWORD と一致するかを返す．

    BASIC_AUTH_BYPASS が "true" で，かつ資格情報が未設定のときだけ，検証を省く．ローカル開発専用．
    資格情報が未設定でバイパスもないときは，すべて拒否する．
    """
    user = getattr(env, "BASIC_AUTH_USER", None)
    password = getattr(env, "BASIC_AUTH_PASSWORD", None)
    if not user and not password:
        return getattr(env, "BASIC_AUTH_BYPASS", None) == "true"
    if not user or not password or not authorization:
        return False

    scheme, _, encoded = authorization.partition(" ")
    if scheme.lower() != "basic":
        return False
    try:
        supplied = base64.b64decode(encoded.strip(), validate=True)
    except (binascii.Error, ValueError):
        return False
    # 長さの差から資格情報が漏れないよう，定数時間で比較する
    return hmac.compare_digest(supplied, f"{user}:{password}".encode())
