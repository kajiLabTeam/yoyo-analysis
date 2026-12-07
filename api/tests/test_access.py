import base64
import json
from types import SimpleNamespace

import pytest
import rsa

from features.histories.domain.access import AccessDenied, verify_access_jwt

TEAM = "team.cloudflareaccess.com"
AUD = "aud-tag"
NOW = 1_800_000_000.0


def b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def int_b64(value: int) -> str:
    return b64(value.to_bytes((value.bit_length() + 7) // 8, "big"))


@pytest.fixture(scope="module")
def keypair():
    return rsa.newkeys(1024)


def make_token(private_key, *, alg="RS256", kid="k1", **claims):
    payload = {"iss": f"https://{TEAM}", "aud": [AUD], "exp": NOW + 60, **claims}
    header = b64(json.dumps({"alg": alg, "kid": kid}).encode())
    body = b64(json.dumps(payload).encode())
    signature = rsa.sign(f"{header}.{body}".encode(), private_key, "SHA-256")
    return f"{header}.{body}.{b64(signature)}"


def jwks_for(public_key, kid="k1"):
    return {"keys": [{"kid": kid, "kty": "RSA", "alg": "RS256", "e": int_b64(public_key.e), "n": int_b64(public_key.n)}]}


def test_accepts_valid_token(keypair):
    public, private = keypair
    claims = verify_access_jwt(make_token(private), jwks_for(public), TEAM, AUD, NOW)
    assert claims["aud"] == [AUD]


def test_accepts_string_aud(keypair):
    public, private = keypair
    verify_access_jwt(make_token(private, aud=AUD), jwks_for(public), TEAM, AUD, NOW)


@pytest.mark.parametrize(
    "claims",
    [{"aud": ["other"]}, {"iss": "https://evil.example"}, {"exp": NOW - 1}, {"nbf": NOW + 10}],
)
def test_rejects_invalid_claims(keypair, claims):
    public, private = keypair
    with pytest.raises(AccessDenied):
        verify_access_jwt(make_token(private, **claims), jwks_for(public), TEAM, AUD, NOW)


def test_rejects_token_signed_with_other_key(keypair):
    public, _ = keypair
    _, other_private = rsa.newkeys(1024)
    with pytest.raises(AccessDenied):
        verify_access_jwt(make_token(other_private), jwks_for(public), TEAM, AUD, NOW)


def test_rejects_unknown_kid(keypair):
    public, private = keypair
    with pytest.raises(AccessDenied):
        verify_access_jwt(make_token(private, kid="unknown"), jwks_for(public), TEAM, AUD, NOW)


@pytest.mark.parametrize("token", ["", "a.b", "a.b.c", "x.y.z.w"])
def test_rejects_malformed_token(keypair, token):
    public, _ = keypair
    with pytest.raises(AccessDenied):
        verify_access_jwt(token, jwks_for(public), TEAM, AUD, NOW)


def test_rejects_non_rs256_algorithm(keypair):
    public, private = keypair
    with pytest.raises(AccessDenied):
        verify_access_jwt(make_token(private, alg="none"), jwks_for(public), TEAM, AUD, NOW)


def test_api_rejects_request_without_token(make_client):
    client = make_client(SimpleNamespace(ACCESS_TEAM_DOMAIN=TEAM, ACCESS_AUD=AUD))
    assert client.get("/api/histories").status_code == 403


def test_api_rejects_request_when_access_is_not_configured(make_client):
    client = make_client(SimpleNamespace())
    assert client.get("/api/histories", headers={"cf-access-jwt-assertion": "a.b.c"}).status_code == 403


def _signed_client(make_client, monkeypatch, keypair, **env):
    from features.histories.domain import access

    public, _ = keypair

    async def fake_fetch(_team_domain, *, force):
        return jwks_for(public)

    monkeypatch.setattr(access, "_fetch_jwks", fake_fetch)
    monkeypatch.setattr(access.time, "time", lambda: NOW)
    return make_client(SimpleNamespace(ACCESS_TEAM_DOMAIN=TEAM, ACCESS_AUD=AUD, **env))


def test_api_accepts_valid_token(make_client, monkeypatch, keypair):
    _, private = keypair
    client = _signed_client(make_client, monkeypatch, keypair)
    response = client.get("/api/histories", headers={"cf-access-jwt-assertion": make_token(private)})
    assert response.status_code == 200


def test_api_rejects_token_for_other_application(make_client, monkeypatch, keypair):
    _, private = keypair
    client = _signed_client(make_client, monkeypatch, keypair)
    response = client.get("/api/histories", headers={"cf-access-jwt-assertion": make_token(private, aud=["other"])})
    assert response.status_code == 403


def test_bypass_is_ignored_when_access_is_configured(make_client, monkeypatch, keypair):
    client = _signed_client(make_client, monkeypatch, keypair, ACCESS_BYPASS="true")
    assert client.get("/api/histories").status_code == 403


@pytest.mark.parametrize("value", ["True", "1", "yes", ""])
def test_bypass_only_accepts_lowercase_true(make_client, value):
    assert make_client(SimpleNamespace(ACCESS_BYPASS=value)).get("/api/histories").status_code == 403


@pytest.mark.parametrize(
    ("method", "path"),
    [
        ("GET", "/api/histories"),
        ("POST", "/api/histories"),
        ("GET", "/api/histories/x"),
        ("DELETE", "/api/histories/x"),
        ("GET", "/api/histories/x/videos"),
        ("POST", "/api/histories/x/videos"),
        ("DELETE", "/api/histories/x/videos"),
    ],
)
def test_every_endpoint_requires_admin(make_client, method, path):
    client = make_client(SimpleNamespace(ACCESS_TEAM_DOMAIN=TEAM, ACCESS_AUD=AUD))
    assert client.request(method, path).status_code == 403


def test_rejects_signature_with_other_hash(keypair):
    public, private = keypair
    header = b64(json.dumps({"alg": "RS256", "kid": "k1"}).encode())
    body = b64(json.dumps({"iss": f"https://{TEAM}", "aud": [AUD], "exp": NOW + 60}).encode())
    signature = rsa.sign(f"{header}.{body}".encode(), private, "SHA-1")
    with pytest.raises(AccessDenied):
        verify_access_jwt(f"{header}.{body}.{b64(signature)}", jwks_for(public), TEAM, AUD, NOW)


def test_rejects_token_without_kid(keypair):
    public, private = keypair
    header = b64(json.dumps({"alg": "RS256"}).encode())
    body = b64(json.dumps({"iss": f"https://{TEAM}", "aud": [AUD], "exp": NOW + 60}).encode())
    signature = rsa.sign(f"{header}.{body}".encode(), private, "SHA-256")
    jwks = {"keys": [{**jwks_for(public)["keys"][0], "kid": None}]}
    with pytest.raises(AccessDenied):
        verify_access_jwt(f"{header}.{body}.{b64(signature)}", jwks, TEAM, AUD, NOW)
