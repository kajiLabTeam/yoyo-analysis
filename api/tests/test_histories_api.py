SAMPLE = {"t": 0.0, "ax": 0.1, "ay": 0.2, "az": 0.3, "gx": 1.0, "gy": 2.0, "gz": 3.0}


def result(trick="inside_loop", **overrides):
    base = {
        "charts": {"radar": {"labels": ["a"], "values": [1.0]}},
        "total_score": 80.5,
        "score": 70.0,
        "loop_count": 10,
        "stable_loop": 3,
        "loop_mean_duration": 0.45,
        "loop_std_duration": 0.08,
        "snap_median": 88.0,
        "snap_std": 27.0,
        "pro_distance_mean": None,
        "type": "バランス型",
        "comments": {"strengths": ["a"], "weaknesses": ["b"], "suggestions": ["c"]},
        "debug_pro_data": {"player": "okada", "trick": trick, "hand": "right"},
        "quaternions": [[1, 0, 0, 0]],
    }
    return {**base, **overrides}


def create(client, user_name="山田", trick="inside_loop", **overrides):
    return client.post(
        "/api/histories", json={"result": result(trick, **overrides), "samples": [SAMPLE], "user_name": user_name}
    )


def test_create_saves_trick_and_objects(client, storage):
    response = create(client)
    assert response.status_code == 201
    created = response.json()
    assert created["attempt"] == 1
    assert created["trick"] == "inside_loop"
    assert set(storage.objects) == {f"histories/{created['id']}/charts.json", f"histories/{created['id']}/samples.json"}

    detail = client.get(f"/api/histories/{created['id']}").json()
    assert detail["trick"] == "inside_loop"
    assert detail["hand"] == "right"
    assert detail["player"] == "okada"
    assert detail["user_name"] == "山田"
    assert detail["comments"]["strengths"] == ["a"]
    assert detail["charts"]["radar"]["values"] == [1.0]
    assert detail["video_content_type"] is None
    assert "charts_key" not in detail


def test_create_rejects_missing_or_empty_trick(client, storage):
    without_trick = result()
    del without_trick["debug_pro_data"]["trick"]
    assert (
        client.post("/api/histories", json={"result": without_trick, "samples": [SAMPLE], "user_name": "a"}).status_code
        == 422
    )
    assert create(client, trick="").status_code == 422
    assert storage.objects == {}
    assert client.get("/api/histories").json()["items"] == []


def test_create_rejects_empty_user_name_and_samples(client):
    assert create(client, user_name="  ").status_code == 422
    assert client.post("/api/histories", json={"result": result(), "samples": [], "user_name": "a"}).status_code == 422


def test_attempt_counts_per_user_and_trick_and_is_not_renumbered_after_delete(client):
    first = create(client).json()
    second = create(client).json()
    assert (first["attempt"], second["attempt"]) == (1, 2)
    assert create(client, user_name="佐藤").json()["attempt"] == 1
    assert create(client, trick="outside_loop").json()["attempt"] == 1

    assert client.delete(f"/api/histories/{first['id']}").status_code == 204
    assert create(client).json()["attempt"] == 3


def test_failed_insert_removes_saved_objects(client, storage, monkeypatch):
    from features.histories.domain import repository

    def fail(*_args, **_kwargs):
        raise RuntimeError("D1 が失敗した")

    monkeypatch.setattr(repository, "insert_history", fail)
    try:
        create(client)
    except RuntimeError:
        pass
    assert storage.objects == {}


def test_list_pages_newest_first(client):
    ids = [create(client, user_name=f"u{i}").json()["id"] for i in range(5)]
    first = client.get("/api/histories", params={"limit": 2}).json()
    assert [item["id"] for item in first["items"]] == ids[::-1][:2]
    assert first["next_cursor"]

    second = client.get("/api/histories", params={"limit": 2, "cursor": first["next_cursor"]}).json()
    assert [item["id"] for item in second["items"]] == ids[::-1][2:4]

    last = client.get("/api/histories", params={"limit": 2, "cursor": second["next_cursor"]}).json()
    assert [item["id"] for item in last["items"]] == ids[::-1][4:]
    assert last["next_cursor"] is None


def test_list_rejects_invalid_cursor_and_limit(client):
    assert client.get("/api/histories", params={"cursor": "###"}).status_code == 422
    assert client.get("/api/histories", params={"limit": 0}).status_code == 422
    assert client.get("/api/histories", params={"limit": 101}).status_code == 422


def test_detail_and_delete_return_404_for_unknown_id(client):
    assert client.get("/api/histories/unknown").status_code == 404
    assert client.delete("/api/histories/unknown").status_code == 404


def test_samples_returns_saved_samples_in_order(client):
    second = {**SAMPLE, "t": 10.0}
    history_id = client.post(
        "/api/histories", json={"result": result(), "samples": [SAMPLE, second], "user_name": "山田"}
    ).json()["id"]

    assert client.get(f"/api/histories/{history_id}/samples").json() == {"items": [SAMPLE, second]}


def test_samples_returns_404_for_unknown_id(client):
    assert client.get("/api/histories/unknown/samples").status_code == 404


def test_delete_removes_row_and_all_objects(client, storage):
    history_id = create(client).json()["id"]
    client.post(f"/api/histories/{history_id}/videos", content=b"video", headers={"content-type": "video/mp4"})
    assert len(storage.objects) == 3

    assert client.delete(f"/api/histories/{history_id}").status_code == 204
    assert storage.objects == {}
    assert client.get(f"/api/histories/{history_id}").status_code == 404


def test_video_lifecycle(client, storage):
    history_id = create(client).json()["id"]
    url = f"/api/histories/{history_id}/videos"
    assert client.get(url).status_code == 404

    assert client.post(url, content=b"x", headers={"content-type": "text/plain"}).status_code == 422
    assert client.post(url, content=b"", headers={"content-type": "video/mp4"}).status_code == 422

    created = client.post(url, content=b"movie-bytes", headers={"content-type": "video/mp4"})
    assert created.status_code == 201
    assert created.json() == {"video_content_type": "video/mp4"}
    assert client.get(f"/api/histories/{history_id}").json()["video_content_type"] == "video/mp4"
    assert client.get("/api/histories").json()["items"][0]["video_content_type"] == "video/mp4"

    assert client.post(url, content=b"again", headers={"content-type": "video/mp4"}).status_code == 409

    fetched = client.get(url)
    assert fetched.status_code == 200
    assert fetched.content == b"movie-bytes"
    assert fetched.headers["content-type"] == "video/mp4"

    assert client.delete(url).status_code == 204
    assert f"histories/{history_id}/video" not in storage.objects
    assert client.get(url).status_code == 404
    assert client.delete(url).status_code == 404


def test_video_rejects_unknown_history_and_oversized_declared_size(client, monkeypatch):
    assert client.post("/api/histories/unknown/videos", content=b"x", headers={"content-type": "video/mp4"}).status_code == 404

    from features.histories.usecases import create_video

    monkeypatch.setattr(create_video, "MAX_VIDEO_BYTES", 4)
    history_id = create(client).json()["id"]
    response = client.post(
        f"/api/histories/{history_id}/videos", content=b"12345", headers={"content-type": "video/mp4"}
    )
    assert response.status_code == 422


def test_create_rejects_nan_and_oversized_values(client):
    import json

    payload = json.dumps({"result": result(total_score=float("nan")), "samples": [SAMPLE], "user_name": "a"})
    assert client.post("/api/histories", content=payload, headers={"content-type": "application/json"}).status_code == 422
    assert create(client, user_name="あ" * 101).status_code == 422
    assert create(client, type="x" * 101).status_code == 422


def test_duplicate_attempt_returns_409_and_removes_objects(client, storage, monkeypatch):
    from features.histories.domain import repository

    create(client)
    before = set(storage.objects)
    monkeypatch.setattr(repository, "next_attempt", lambda *_args: 1)
    assert create(client).status_code == 409
    assert set(storage.objects) == before


def test_video_requires_content_length(client):
    history_id = create(client).json()["id"]

    def chunks():
        yield b"abc"

    response = client.post(
        f"/api/histories/{history_id}/videos", content=chunks(), headers={"content-type": "video/mp4"}
    )
    assert response.status_code == 422


def test_video_content_type_is_normalized(client):
    history_id = create(client).json()["id"]
    response = client.post(
        f"/api/histories/{history_id}/videos", content=b"x", headers={"content-type": "Video/MP4; codecs=avc1"}
    )
    assert response.json() == {"video_content_type": "video/mp4"}


def test_list_user_names_returns_unique_sorted_names(client, storage):
    create(client, user_name="b")
    create(client, user_name="a")
    create(client, user_name="b")
    assert client.get("/api/histories/user-names").json() == {"items": ["a", "b"]}
