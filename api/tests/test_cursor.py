import pytest

from features.histories.domain.cursor import InvalidCursor, decode_cursor, encode_cursor


def test_encode_then_decode_returns_same_pair():
    cursor = encode_cursor("2026-12-08T01:02:03.004+00:00", "abc-123")
    assert decode_cursor(cursor) == ("2026-12-08T01:02:03.004+00:00", "abc-123")


@pytest.mark.parametrize("cursor", ["", "!!!", "bnVsbA", "WzEsMl0"])
def test_decode_rejects_invalid_cursor(cursor):
    with pytest.raises(InvalidCursor):
        decode_cursor(cursor)
