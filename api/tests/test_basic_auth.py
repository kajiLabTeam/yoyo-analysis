import base64
from types import SimpleNamespace

import pytest

from lib.basic_auth import is_authorized

ENV = SimpleNamespace(BASIC_AUTH_USER="alice", BASIC_AUTH_PASSWORD="s3cret:pw")


def basic(value: str) -> str:
    return "Basic " + base64.b64encode(value.encode()).decode()


def test_accepts_matching_credentials():
    assert is_authorized(basic("alice:s3cret:pw"), ENV)


def test_scheme_is_case_insensitive():
    assert is_authorized(basic("alice:s3cret:pw").replace("Basic", "basic"), ENV)


@pytest.mark.parametrize(
    "header",
    [None, "", "Basic", "Basic !!!", "Bearer abc", basic("alice:wrong"), basic("bob:s3cret:pw"), basic("alice")],
)
def test_rejects_other_headers(header):
    assert not is_authorized(header, ENV)


def test_rejects_everything_when_credentials_unset():
    assert not is_authorized(basic("alice:s3cret:pw"), SimpleNamespace())


def test_bypass_applies_only_when_credentials_unset():
    assert is_authorized(None, SimpleNamespace(BASIC_AUTH_BYPASS="true"))
    assert not is_authorized(None, SimpleNamespace(BASIC_AUTH_BYPASS="true", BASIC_AUTH_USER="a", BASIC_AUTH_PASSWORD="b"))
    assert not is_authorized(None, SimpleNamespace(BASIC_AUTH_BYPASS="false"))
