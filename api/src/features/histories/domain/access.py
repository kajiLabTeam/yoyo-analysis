"""Cloudflare Access の JWT（Cf-Access-Jwt-Assertion）の検証．

検証項目は Cloudflare のドキュメント（https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/）に従う．
"""

import base64
import json
import time
from typing import Any

import httpx
import rsa
from fastapi import Depends, HTTPException, Request

from lib.bindings import get_env

JWKS_TTL_SECONDS = 3600
# 署名不正のトークンで，外部への取得を増やされないための下限
JWKS_REFETCH_MIN_INTERVAL_SECONDS = 60
_jwks_cache: dict[str, tuple[float, dict[str, Any]]] = {}


class AccessDenied(Exception):
    """JWT が検証を通らない．"""


def _b64url_decode(value: str) -> bytes:
    return base64.urlsafe_b64decode(value + "=" * (-len(value) % 4))


def _b64url_json(value: str) -> dict[str, Any]:
    try:
        decoded = json.loads(_b64url_decode(value))
    except ValueError as error:
        raise AccessDenied("JWT の形式が不正です") from error
    if not isinstance(decoded, dict):
        raise AccessDenied("JWT の形式が不正です")
    return decoded


def verify_access_jwt(token: str, jwks: dict[str, Any], team_domain: str, audience: str, now: float) -> dict[str, Any]:
    """署名・iss・aud・exp・nbf を検証し，claims を返す．通らなければ AccessDenied．"""
    parts = token.split(".")
    if len(parts) != 3:
        raise AccessDenied("JWT の形式が不正です")
    header_part, payload_part, signature_part = parts
    header = _b64url_json(header_part)
    if header.get("alg") != "RS256":
        raise AccessDenied("対応しない署名方式です")

    kid = header.get("kid")
    key = next((k for k in jwks.get("keys", []) if isinstance(kid, str) and k.get("kid") == kid), None)
    if key is None:
        raise AccessDenied("kid に対応する公開鍵がありません")
    try:
        public_key = rsa.PublicKey(
            int.from_bytes(_b64url_decode(key["n"]), "big"), int.from_bytes(_b64url_decode(key["e"]), "big")
        )
        hash_method = rsa.verify(
            f"{header_part}.{payload_part}".encode(), _b64url_decode(signature_part), public_key
        )
    except (rsa.VerificationError, KeyError, ValueError) as error:
        raise AccessDenied("署名が一致しません") from error
    # RS256 は SHA-256．rsa.verify は署名から推定したハッシュを返すため，それ以外は拒否する
    if hash_method != "SHA-256":
        raise AccessDenied("対応しないハッシュです")

    claims = _b64url_json(payload_part)
    if claims.get("iss") != f"https://{team_domain}":
        raise AccessDenied("iss が一致しません")
    aud = claims.get("aud")
    if audience not in (aud if isinstance(aud, list) else [aud]):
        raise AccessDenied("aud が一致しません")
    exp, nbf = claims.get("exp"), claims.get("nbf")
    if isinstance(exp, bool) or not isinstance(exp, int | float) or exp <= now:
        raise AccessDenied("JWT の期限が切れています")
    if nbf is not None and (isinstance(nbf, bool) or not isinstance(nbf, int | float) or nbf > now):
        raise AccessDenied("JWT はまだ有効ではありません")
    return claims


async def _fetch_jwks(team_domain: str, *, force: bool) -> dict[str, Any]:
    cached = _jwks_cache.get(team_domain)
    if cached:
        age = time.time() - cached[0]
        if age < (JWKS_REFETCH_MIN_INTERVAL_SECONDS if force else JWKS_TTL_SECONDS):
            return cached[1]
    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.get(f"https://{team_domain}/cdn-cgi/access/certs")
        response.raise_for_status()
    jwks = response.json()
    _jwks_cache[team_domain] = (time.time(), jwks)
    return jwks


async def require_admin(request: Request, env: Any = Depends(get_env)) -> None:
    """履歴のエンドポイントを管理者に限る．Access の JWT を検証できなければ 403．

    ACCESS_BYPASS が "true" で，かつ Access の検証値（ACCESS_TEAM_DOMAIN・ACCESS_AUD）が未設定のときだけ，検証を省く．
    ローカル開発専用．本番に誤って設定されても，検証値があれば無視される．
    """
    team_domain = getattr(env, "ACCESS_TEAM_DOMAIN", None)
    audience = getattr(env, "ACCESS_AUD", None)
    if getattr(env, "ACCESS_BYPASS", None) == "true" and not team_domain and not audience:
        return
    token = request.headers.get("cf-access-jwt-assertion")
    if not team_domain or not audience or not token:
        raise HTTPException(403, "管理者のみ利用できます")
    team_domain, audience = str(team_domain), str(audience)
    try:
        try:
            verify_access_jwt(token, await _fetch_jwks(team_domain, force=False), team_domain, audience, time.time())
        except AccessDenied:
            # 鍵のローテーション直後は，キャッシュにない kid の可能性があるため，取得し直して1回だけ再検証する．
            # 取得の間隔には下限がある
            verify_access_jwt(token, await _fetch_jwks(team_domain, force=True), team_domain, audience, time.time())
    except (AccessDenied, httpx.HTTPError) as error:
        raise HTTPException(403, "管理者のみ利用できます") from error
